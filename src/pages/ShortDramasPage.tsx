import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlay, FiFilm } from 'react-icons/fi';
import Navbar from '@/components/Navbar';

const YT_API_KEY = 'AIzaSyCerSbtCz-rnqfFe1kp34ZXeDDkWRM93bw';
const YT_API = 'https://www.googleapis.com/youtube/v3';

// Well-known official short-drama YouTube channels
const CHANNELS: { id: string; name: string; tag: string }[] = [
  { id: 'UCV6iL8HDsPjTZk-nMhQ7g8Q', name: 'ReelShort', tag: 'ReelShort' },
  { id: 'UCXHABAe0Vlrz7DfDzbnhryQ', name: 'DramaBox', tag: 'DramaBox' },
  { id: 'UCcE-9DfcVLkQOFdIqEy0DMQ', name: 'GoodShort', tag: 'GoodShort' },
  { id: 'UC0Ize0RLIbGdH5x4wI45G-A', name: 'ShortMax', tag: 'ShortMax' },
  { id: 'UCOmHUn--16B90oW2L6FRR3A', name: 'MoboReels', tag: 'MoboReels' },
];

interface Series {
  playlistId: string;
  title: string;
  thumbnail: string;
  channel: string;
  count: number;
}

interface Episode {
  videoId: string;
  title: string;
  thumbnail: string;
  position: number;
}

const fetchChannelPlaylists = async (channelId: string, channelName: string): Promise<Series[]> => {
  const res = await fetch(
    `${YT_API}/playlists?part=snippet,contentDetails&channelId=${channelId}&maxResults=50&key=${YT_API_KEY}`
  );
  const data = await res.json();
  if (!data.items) return [];
  return data.items
    .filter((it: any) => (it.contentDetails?.itemCount || 0) >= 3)
    .map((it: any) => ({
      playlistId: it.id,
      title: it.snippet.title,
      thumbnail:
        it.snippet.thumbnails?.maxres?.url ||
        it.snippet.thumbnails?.high?.url ||
        it.snippet.thumbnails?.medium?.url ||
        '',
      channel: channelName,
      count: it.contentDetails.itemCount,
    }));
};

export const fetchPlaylistEpisodes = async (playlistId: string): Promise<Episode[]> => {
  const episodes: Episode[] = [];
  let pageToken = '';
  for (let i = 0; i < 5; i++) {
    const res = await fetch(
      `${YT_API}/playlistItems?part=snippet&maxResults=50&playlistId=${playlistId}${pageToken ? `&pageToken=${pageToken}` : ''}&key=${YT_API_KEY}`
    );
    const data = await res.json();
    if (!data.items) break;
    for (const it of data.items) {
      const vid = it.snippet.resourceId?.videoId;
      if (!vid) continue;
      episodes.push({
        videoId: vid,
        title: it.snippet.title,
        thumbnail:
          it.snippet.thumbnails?.high?.url ||
          it.snippet.thumbnails?.medium?.url ||
          it.snippet.thumbnails?.default?.url ||
          '',
        position: it.snippet.position,
      });
    }
    if (!data.nextPageToken) break;
    pageToken = data.nextPageToken;
  }
  return episodes.sort((a, b) => a.position - b.position);
};

export default function ShortDramasPage() {
  const [seriesByChannel, setSeriesByChannel] = useState<Record<string, Series[]>>({});
  const [loading, setLoading] = useState(true);
  const [activeTag, setActiveTag] = useState<string>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const results = await Promise.all(
        CHANNELS.map(async c => [c.tag, await fetchChannelPlaylists(c.id, c.name)] as const)
      );
      if (cancelled) return;
      const map: Record<string, Series[]> = {};
      for (const [tag, list] of results) map[tag] = list;
      setSeriesByChannel(map);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const tags = ['All', ...CHANNELS.map(c => c.tag)];
  const allSeries = Object.entries(seriesByChannel).flatMap(([tag, list]) =>
    activeTag === 'All' || activeTag === tag ? list : []
  );
  const filtered = query
    ? allSeries.filter(s => s.title.toLowerCase().includes(query.toLowerCase()))
    : allSeries;

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="pt-20 px-4 sm:px-6 max-w-[1400px] mx-auto">
        <div className="mb-6">
          <h1 className="font-display text-4xl sm:text-5xl tracking-wider text-gradient flex items-center gap-3">
            <FiFilm /> Short Dramas
          </h1>
          <p className="text-muted-foreground text-sm mt-2">
            Full-episode vertical dramas from ReelShort, DramaBox, GoodShort & more — every episode direct from the official channels.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search e.g. My X-Ray Sees Right Through You…"
            className="flex-1 bg-secondary/70 border border-border/50 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary/60"
          />
          <div className="flex gap-2 overflow-x-auto scrollbar-none">
            {tags.map(t => (
              <button
                key={t}
                onClick={() => setActiveTag(t)}
                className={`px-3 py-1.5 rounded-full text-xs whitespace-nowrap border transition-colors ${
                  activeTag === t
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'border-border/50 text-muted-foreground hover:text-foreground'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] bg-secondary/50 rounded-lg animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-muted-foreground text-center py-20">No series found.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filtered.map(s => (
              <motion.div
                key={s.playlistId}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Link
                  to={`/shortdrama/${s.playlistId}`}
                  className="group block rounded-lg overflow-hidden bg-secondary/40 hover:ring-2 hover:ring-primary transition"
                >
                  <div className="aspect-[2/3] relative bg-black">
                    {s.thumbnail && (
                      <img
                        src={s.thumbnail}
                        alt={s.title}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute top-2 left-2 bg-primary/90 text-primary-foreground text-[10px] font-semibold px-2 py-0.5 rounded">
                      {s.count} EP
                    </div>
                    <div className="absolute bottom-2 right-2 opacity-0 group-hover:opacity-100 transition bg-primary text-primary-foreground rounded-full p-2">
                      <FiPlay size={16} />
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="text-sm font-medium line-clamp-2 leading-tight">{s.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-1">{s.channel}</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
