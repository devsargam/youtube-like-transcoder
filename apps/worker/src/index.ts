import { updateVideoStatus } from "@repo/db";
import queue from "@repo/queue";
import { exec } from "child_process";
import { writeFileSync } from "fs";
import path from "path";
import { fileURLToPath } from "url";
import {
  generateThumbnailVtt,
  getFfmpegCommand,
  getMasterPlaylist,
  getThumbnailCommand,
} from "./utils.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, "../../../uploads");

function runCommand(command: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const cmd = exec(command);
    if (!cmd.stdout || !cmd.stderr) return reject(new Error("No stdio"));

    cmd.stdout.on("data", (data) => console.log(`stdout: ${data}`));
    cmd.stderr.on("data", (data) => console.error(`stderr: ${data}`));
    cmd.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Process exited with code ${code}`));
    });
  });
}

function getVideoDuration(videoId: string): Promise<number> {
  const input = path.join(UPLOADS_DIR, videoId);
  return new Promise((resolve, reject) => {
    exec(
      `ffprobe -v error -show_entries format=duration -of csv=p=0 ${input}`,
      (err, stdout) => {
        if (err) reject(err);
        else resolve(parseFloat(stdout.trim()));
      },
    );
  });
}

queue.work("video", async (job) => {
  const videoId = job.data.id;
  if (!videoId) return;

  const outDir = path.join(UPLOADS_DIR, videoId + "_hls");

  await updateVideoStatus(videoId, "thumbnail-generating");

  try {
    const duration = await getVideoDuration(videoId);
    await runCommand(getThumbnailCommand(videoId, duration));
    const vtt = generateThumbnailVtt(duration);
    writeFileSync(path.join(outDir, "thumbnails.vtt"), vtt);
    console.log(`Thumbnails generated at ${outDir}/thumbnails.jpg`);
  } catch (err) {
    console.error(`Thumbnail generation failed: ${err}`);
    await updateVideoStatus(videoId, "error");
    return;
  }

  await updateVideoStatus(videoId, "transcoding");

  await runCommand(getFfmpegCommand(videoId));
  writeFileSync(path.join(outDir, "master.m3u8"), getMasterPlaylist(videoId));
  console.log(`HLS output ready at ${outDir}/master.m3u8`);

  await updateVideoStatus(videoId, "processed");
});

console.log("Worker started");
