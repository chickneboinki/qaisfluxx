import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiChevronLeft, FiMaximize2, FiRefreshCw, FiMonitor, FiSkipForward, FiSkipBack } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import { STREAMING_SERVERS } from '@/lib/tmdb';
import { useMovieDetail, useTVDetail } from '@/hooks/useTMDB';
import { useAuth } from '@/hooks/useAuth';
import { useWatchHistory } from '@/hooks/useWatchHistory';

export default function WatchPage() {
  const { type, id } = useParams<{ type: string; id: string }>();
  const movieId = Number(id) || 0;
  const isTV = type === 'tv';
  const { data: detail } = isTV ? useTVDetail(movieId) : useMovieDetail(movieId);
  const { user } = useAuth();
  const { record } = useWatchHistory();

  const [activeServer, setActiveServer] = useState(() => localStorage.getItem('sv-preferred-server') || STREAMING_SERVERS[0].id);
  const [proxyUrl] = useState(() => localStorage.getItem('sv-proxy') || '');
  const [theaterMode, setTheaterMode] = useState(false);
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);

  useEffect(() => { localStorage.setItem('sv-preferred-server', activeServer); }, [activeServer]);

  // Record watch history
  useEffect(() => {
    if (user && detail) {
      record.mutate({
        tmdb_id: movieId,
        media_type: type || 'movie',
        title: detail.title || detail.name,
        poster_path: detail.poster_path || undefined,
        season: isTV ? season : undefined,
        episode: isTV ? episode : undefined,
      });
    }
  }, [movieId, activeServer]);

  const server = STREAMING_SERVERS.find(s => s.id === activeServer) || STREAMING_SERVERS[0];

  const getEmbedUrl = () => {
    let url = server.url(movieId, type || 'movie');
    if (isTV && (server.id === 'vidsrc' || server.id === 'vidsrc2' || server.id === 'embedsu')) {
      url += `?s=${season}&e=${episode}`;
    }
    return proxyUrl ? `${proxyUrl}${encodeURIComponent(url)}` : url;
  };

  const tryNextServer = () => {
    const idx = STREAMING_SERVERS.findIndex(s => s.id === activeServer);
    setActiveServer(STREAMING_SERVERS[(idx + 1) % STREAMING_SERVERS.length].id);
  };

  const title = detail?.title || detail?.name || 'Loading...';
  const seasons = detail?.number_of_seasons || 1;

  return (
    <div className="min-h-screen bg-background">
      {!theaterMode && <Navbar />}
      <div className={`${theaterMode ? '' : 'pt-16'} max-w-[1400px] mx-auto px-2 sm:px-4`}>
        <div className="flex items-center gap-3 py-3">
          <Link to={`/${type || 'movie'}/${movieId}`} className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 text-sm">
            <FiChevronLeft /> Back to details
          </Link>
          <span className="text-xs text-muted-foreground ml-auto">
            Now watching on: <span className="text-primary font-semibold">{server.name}</span>
          </span>
        </div>

        {/* Title */}
        <h1 className="font-display text-2xl text-foreground mb-3">
          {title} {isTV && `S${season}E${episode}`}
        </h1>

        {/* Player */}
        <div className={`relative bg-card rounded-xl overflow-hidden border border-border/30 shadow-2xl ${theaterMode ? 'h-[85vh]' : 'aspect-video'}`}>
          <iframe key={getEmbedUrl()} src={getEmbedUrl()} title="Video Player"
            allow="fullscreen; autoplay; encrypted-media" allowFullScreen
            className="w-full h-full border-none" />
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 mt-3">
          <button onClick={() => setTheaterMode(!theaterMode)}
            className="server-btn flex items-center gap-1"><FiMaximize2 size={14} /> {theaterMode ? 'Exit Theater' : 'Theater'}</button>
          {isTV && (
            <>
              <button onClick={() => setEpisode(Math.max(1, episode - 1))} className="server-btn flex items-center gap-1"><FiSkipBack size={14} /> Prev</button>
              <button onClick={() => setEpisode(episode + 1)} className="server-btn flex items-center gap-1"><FiSkipForward size={14} /> Next</button>
            </>
          )}
        </div>

        {/* Season/Episode selector for TV */}
        {isTV && (
          <div className="flex gap-3 mt-4">
            <select value={season} onChange={e => { setSeason(Number(e.target.value)); setEpisode(1); }}
              className="px-3 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none">
              {Array.from({ length: seasons }, (_, i) => (
                <option key={i + 1} value={i + 1}>Season {i + 1}</option>
              ))}
            </select>
            <select value={episode} onChange={e => setEpisode(Number(e.target.value))}
              className="px-3 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none">
              {Array.from({ length: 24 }, (_, i) => (
                <option key={i + 1} value={i + 1}>Episode {i + 1}</option>
              ))}
            </select>
          </div>
        )}

        {/* Server Switcher */}
        <div className="mt-4 glass-card p-4 rounded-xl">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-display text-lg text-foreground tracking-wide">SERVER SELECT</h3>
            <button onClick={tryNextServer} className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors">
              <FiRefreshCw size={14} /> Try Next
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {STREAMING_SERVERS.map(s => (
              <button key={s.id} onClick={() => setActiveServer(s.id)}
                className={activeServer === s.id ? 'server-btn-active' : 'server-btn'}>
                <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${activeServer === s.id ? 'bg-emerald-400' : 'bg-muted-foreground/40'}`} />
                {s.name}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className="h-20" />
    </div>
  );
}
