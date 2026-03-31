import queue from "@repo/queue";
import cors from "cors";
import express from "express";
import fs from "fs/promises";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOADS_DIR = path.resolve(__dirname, "../../../uploads");

const app = express();
app.use(express.json());
app.use(cors());

app.use("/uploads", express.static("../../uploads/"));

app.use("/videos", async (req, res) => {
  const result = await fs.readdir(UPLOADS_DIR);

  const filtered = result.filter((file: string) => file.endsWith("_hls"));
  console.log(filtered);

  res.json({
    videos: filtered,
  });
});

const upload = multer({ dest: "../../uploads/" });

app.get("/", (req, res) => {
  res.send("Hello, world!");
});

app.post("/upload", upload.single("video"), (req, res) => {
  const file = req.file;
  if (!file) {
    return res.status(400).send("No file uploaded");
  }

  console.log(file.filename);
  // Attach a queue
  queue.add("video", {
    id: file.filename,
  });

  res.json({
    id: file.filename,
  });
});

app.listen(4000, () => {
  console.log("Server is running on port 3000");
});
