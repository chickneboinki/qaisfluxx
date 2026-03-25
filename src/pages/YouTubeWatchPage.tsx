import { useParams, Link, useSearchParams } from 'react-router-dom';
import { FiChevronLeft, FiMaximize2 } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import { YOUTUBE_MOVIES, ARCHIVE_MOVIES } from '@/lib/tmdb';
import { useState } from 'react';

export default function YouTubeWatchPage() {
  const { videoId } = useParams<{ videoId: string }>();
  const [searchParams] = useSearchParams();
  const source = searchParams.get('source') || 'youtube';
  const [theaterMode, setTheaterMode] = useState(false);

  const ytMovie = YOUTUBE_MOVIES.find(m => m.videoId === videoId);
  const archiveMovie = ARCHIVE_MOVIES.find(m => m.identifier === videoId);

  const title = ytMovie?.title || archiveMovie?.title || 'Free Movie';
  const year = ytMovie?.year || archiveMovie?.year || '';

  const embedUrl = source === 'archive'
    ? `https://archive.org/embed/${videoId}`
    : `https://www.youtube.com/embed/${videoId}?autoplay=1&cc_load_policy=1`;

  return (
    <div className="min-h-screen bg-background">
      {!theaterMode && <Navbar />}
      <div className={`${theaterMode ? '' : 'pt-16'} max-w-[1400px] mx-auto px-2 sm:px-4`}>
        <div className="flex items-center gap-3 py-3">
          <Link to="/" className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 text-sm">
            <FiChevronLeft /> Back to home
          </Link>
          <span className="text-xs text-muted-foreground ml-auto">
            Source: <span className="text-primary font-semibold">{source === 'archive' ? 'Internet Archive' : 'YouTube'}</span>
          </span>
        </div>

        <h1 className="font-display text-2xl text-foreground mb-3">
          {title} {year && `(${year})`}
        </h1>

        <div className={`relative bg-card rounded-xl overflow-hidden border border-border/30 shadow-2xl ${theaterMode ? 'h-[85vh]' : 'aspect-video'}`}>
          <iframe
            src={embedUrl}
            title={title}
            allow="fullscreen; autoplay; encrypted-media"
            allowFullScreen
            className="w-full h-full border-none"
          />
        </div>

        <div className="flex items-center gap-2 mt-3">
          <button onClick={() => setTheaterMode(!theaterMode)}
            className="server-btn flex items-center gap-1">
            <FiMaximize2 size={14} /> {theaterMode ? 'Exit Theater' : 'Theater'}
          </button>
        </div>

        <p className="text-xs text-muted-foreground mt-4">
          This content is freely available in the public domain or on {source === 'archive' ? 'Internet Archive' : 'YouTube'}.
        </p>
      </div>
      <div className="h-20" />
    </div>
  );
}
