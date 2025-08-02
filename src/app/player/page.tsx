export default function Player({ searchParams }: { searchParams: { magnet: string } }) {
  const magnet = searchParams.magnet;

  if (!magnet) {
    return (
      <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Error: Magnet link is missing.</h1>
      </div>
    );
  }

  const streamUrl = `/api/stream?magnet=${magnet}`;

  return (
    <div className="bg-gray-900 text-white min-h-screen flex flex-col items-center justify-center">
      <h1 className="text-2xl font-bold mb-4">Playing Torrent</h1>
      <video controls autoPlay className="w-full max-w-4xl" src={streamUrl}>
        Your browser does not support the video tag.
      </video>
    </div>
  );
}
