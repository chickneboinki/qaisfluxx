import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiChevronLeft, FiMaximize, FiRefreshCw } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import { STREAMING_SERVERS } from '@/lib/tmdb';

export default function WatchPage() {
  const { type, id } = useParams<{ type: string; id: string }>();
  const movieId = Number(id) || 0;

  const [activeServer, setActiveServer] = useState(() => {
    return localStorage.getItem('sv-preferred-server') || STREAMING_SERVERS[0].id;
  });
  const [proxyUrl, setProxyUrl] = useState(() => localStorage.getItem('sv-proxy') || '');

  useEffect(() => {
    localStorage.setItem('sv-preferred-server', activeServer);
  }, [activeServer]);

  const server = STREAMING_SERVERS.find(s => s.id === activeServer) || STREAMING_SERVERS[0];
  const rawUrl = server.url(movieId);
  const embedUrl = proxyUrl ? `${proxyUrl}${encodeURIComponent(rawUrl)}` : rawUrl;

  const tryNextServer = () => {
    const idx = STREAMING_SERVERS.findIndex(s => s.id === activeServer);
    const next = STREAMING_SERVERS[(idx + 1) % STREAMING_SERVERS.length];
    setActiveServer(next.id);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="pt-16 max-w-[1400px] mx-auto px-2 sm:px-4">
        {/* Back */}
        <div className="flex items-center gap-3 py-3">
          <Link to={`/${type || 'movie'}/${movieId}`} className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 text-sm">
            <FiChevronLeft /> Back to details
          </Link>
          <span className="text-xs text-muted-foreground ml-auto">
            Now watching on: <span className="text-primary font-semibold">{server.name}</span>
          </span>
        </div>

        {/* Player */}
        <div className="relative aspect-video bg-card rounded-xl overflow-hidden border border-border/30 shadow-2xl">
          <iframe
            key={embedUrl}
            src={embedUrl}
            title="Video Player"
            allow="fullscreen; autoplay; encrypted-media"
            allowFullScreen
            className="w-full h-full border-none"
          />
        </div>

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
              <button
                key={s.id}
                onClick={() => setActiveServer(s.id)}
                className={activeServer === s.id ? 'server-btn-active' : 'server-btn'}
              >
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
