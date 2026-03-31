import { VideoPlayer } from "../../video-player-2";

export default async function VideoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const id = (await params).id;

  return (
    <div
      style={{
        height: "100vh",
        widows: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <VideoPlayer
        src={`http://localhost:4000/uploads/${id}/master.m3u8`}
        thumbnailSrc={`http://localhost:4000/uploads/${id}/thumbnails.vtt`}
        style={{
          maxWidth: "60vw",
          marginLeft: "auto",
          marginRight: "auto",
          height: "auto",
        }}
      />
    </div>
  );
}
