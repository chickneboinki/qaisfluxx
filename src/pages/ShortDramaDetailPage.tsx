import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiPlay } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import { fetchPlaylistEpisodes } from './ShortDramasPage';

interface Episode {
  videoId: string;
  title: string;
  thumbnail: string;
  position: number;
}

export default function ShortDramaDetailPage() {
  const { playlistId } = useParams();
  const [episodes, setEpisodes] = useState<Episode[]>([]);
  const [current, setCurrent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!playlistId) return;
    (async () => {
      setLoading(true);
      const eps = await fetchPlaylistEpisodes(playlistId);
      setEpisodes(eps);
      if (eps[0]) setCurrent(eps[0].videoId);
      setLoading(false);
    })();
  }, [playlistId]);

  const currentEp = episodes.find(e => e.videoId === current);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <div className="pt-20 px-4 sm:px-6 max-w-[1400px] mx-auto">
        <Link to="/shortdramas" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4">
          <FiArrowLeft /> Back to Short Dramas
        </Link>

        <div className="grid lg:grid-cols-[1fr_360px] gap-6">
          <div>
            <div className="aspect-video bg-black rounded-lg overflow-hidden">
              {current && (
                <iframe
                  key={current}
                  src={`https://www.youtube-nocookie.com/embed/${current}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                  className="w-full h-full"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowFullScreen
                  title={currentEp?.title || 'Episode'}
                />
              )}
            </div>
            {currentEp && (
              <h1 className="mt-4 text-xl font-semibold">{currentEp.title}</h1>
            )}
          </div>

          <div className="lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto pr-1">
            <h2 className="font-display text-xl tracking-wider mb-3">
              Episodes {episodes.length ? `(${episodes.length})` : ''}
            </h2>
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-20 rounded-md bg-secondary/40 animate-pulse" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {episodes.map((ep, i) => (
                  <button
                    key={ep.videoId}
                    onClick={() => setCurrent(ep.videoId)}
                    className={`w-full text-left flex gap-3 p-2 rounded-md border transition ${
                      current === ep.videoId
                        ? 'border-primary bg-primary/10'
                        : 'border-border/40 hover:border-primary/60 bg-secondary/30'
                    }`}
                  >
                    <div className="relative w-28 aspect-video rounded overflow-hidden bg-black flex-shrink-0">
                      {ep.thumbnail && (
                        <img src={ep.thumbnail} alt={ep.title} className="w-full h-full object-cover" loading="lazy" />
                      )}
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition">
                        <FiPlay />
                      </div>
                      <div className="absolute bottom-1 left-1 text-[10px] bg-black/70 px-1 rounded">EP {i + 1}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium line-clamp-2">{ep.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
