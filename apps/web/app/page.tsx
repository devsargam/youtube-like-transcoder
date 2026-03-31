type VideoResponse = {
  videos: string[];
};

export default async function Home() {
  const res = await fetch("http://localhost:4000/videos");
  const data = (await res.json()) as VideoResponse;

  return (
    <div>
      {data.videos.map((video) => {
        return (
          <div>
            <a href={`/videos/${video}`}>{video}</a>
          </div>
        );
      })}
    </div>
  );
}
