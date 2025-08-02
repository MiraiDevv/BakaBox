import { headers } from 'next/headers';
import Link from 'next/link';

interface Torrent {
  id: number;
  hash: string;
  category: string;
  name: string;
  links: {
    magnet: string;
    page: string;
    torrent: string;
  };
  size: string;
  timestamp: number;
  stats: {
    seeders: number;
    leechers: number;
    downloaded: number;
  };
}

interface NyaaResponse {
  torrents: Torrent[];
  // Add other properties from the metadata if needed
}

async function getTorrents(query: string): Promise<NyaaResponse> {
  const host = headers().get('host');
  const protocol = process.env.NODE_ENV === 'development' ? 'http' : 'https';
  const res = await fetch(`${protocol}://${host}/api/anime?q=${query}`);

  if (!res.ok) {
    // This will activate the closest `error.js` Error Boundary
    throw new Error('Failed to fetch data');
  }

  return res.json();
}

export default async function Home({ searchParams }: { searchParams: { q: string } }) {
  const query = searchParams.q || 'one piece';
  const data = await getTorrents(query);

  return (
    <div className="bg-gray-900 text-white min-h-screen">
      <header className="bg-gray-800 p-4">
        <div className="container mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold">AnimeFlix</h1>
          <form action="/" method="GET" className="flex">
            <input
              type="text"
              name="q"
              defaultValue={query}
              className="bg-gray-700 text-white px-4 py-2 rounded-l-md focus:outline-none"
              placeholder="Search for anime..."
            />
            <button
              type="submit"
              className="bg-red-600 px-4 py-2 rounded-r-md hover:bg-red-700"
            >
              Search
            </button>
          </form>
        </div>
      </header>

      <main className="container mx-auto p-4">
        <h2 className="text-xl font-bold mb-4">
          Showing results for: {query}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {data.torrents.map((torrent) => (
            <Link key={torrent.id} href={`/player?magnet=${encodeURIComponent(torrent.links.magnet)}`}>
              <div className="bg-gray-800 rounded-lg p-4 h-full hover:bg-gray-700 transition-colors">
                <h3 className="text-md font-semibold mb-2 truncate">{torrent.name}</h3>
                <div className="text-sm text-gray-400">
                  <p>Size: {torrent.size}</p>
                  <p>Seeders: {torrent.stats.seeders}</p>
                  <p>Leechers: {torrent.stats.leechers}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </main>
    </div>
  );
}
