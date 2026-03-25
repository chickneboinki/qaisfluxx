import { useRef } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import MovieCard from './MovieCard';
import { type TMDBMovie } from '@/lib/tmdb';

interface Props {
  title: string;
  movies: TMDBMovie[] | undefined;
  isLoading?: boolean;
  showRank?: boolean;
  layout?: string;
}

function SkeletonCard({ compact }: { compact?: boolean }) {
  return (
    <div className={compact ? 'w-[120px] flex-shrink-0' : 'w-[160px] sm:w-[180px] flex-shrink-0'}>
      <div className={`${compact ? 'aspect-[2/3]' : 'aspect-[2/3]'} rounded-lg bg-secondary/60 animate-pulse`} />
      <div className="mt-2 h-4 w-3/4 rounded bg-secondary/40 animate-pulse" />
      <div className="mt-1 h-3 w-1/2 rounded bg-secondary/30 animate-pulse" />
    </div>
  );
}

export default function ContentRow({ title, movies, isLoading, showRank, layout: overrideLayout }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const layout = overrideLayout || localStorage.getItem('sv-layout') || 'rows';

  const scroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -400 : 400, behavior: 'smooth' });
  };

  const filtered = movies?.filter((m) => !m.media_type || m.media_type === 'movie' || m.media_type === 'tv');

  if (layout === 'grid') {
    return (
      <section className="mb-8">
        <div className="flex items-center justify-between mb-3 px-4 sm:px-6">
          <h2 className="font-display text-xl sm:text-2xl text-foreground tracking-wide">{title}</h2>
        </div>
        <div className="px-4 sm:px-6 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8 gap-3">
          {isLoading
            ? Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)
            : filtered?.slice(0, 16).map((m, i) => <MovieCard key={m.id} movie={m} index={i} showRank={showRank} />)
          }
        </div>
      </section>
    );
  }

  if (layout === 'compact') {
    return (
      <section className="mb-6">
        <div className="flex items-center justify-between mb-2 px-4 sm:px-6">
          <h2 className="font-display text-lg sm:text-xl text-foreground tracking-wide">{title}</h2>
          <div className="flex gap-1">
            <button onClick={() => scroll('left')} className="p-1 rounded-full bg-secondary/60 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
              <FiChevronLeft size={14} />
            </button>
            <button onClick={() => scroll('right')} className="p-1 rounded-full bg-secondary/60 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
              <FiChevronRight size={14} />
            </button>
          </div>
        </div>
        <div ref={scrollRef} className="carousel-scroll px-4 sm:px-6">
          {isLoading
            ? Array.from({ length: 10 }).map((_, i) => <SkeletonCard key={i} compact />)
            : filtered?.map((m, i) => (
                <div key={m.id} className="w-[120px] flex-shrink-0">
                  <MovieCard movie={m} index={i} showRank={showRank} compact />
                </div>
              ))
          }
        </div>
      </section>
    );
  }

  // Default: rows
  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-3 px-4 sm:px-6">
        <h2 className="font-display text-xl sm:text-2xl text-foreground tracking-wide">{title}</h2>
        <div className="flex gap-1">
          <button onClick={() => scroll('left')} className="p-1.5 rounded-full bg-secondary/60 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
            <FiChevronLeft size={18} />
          </button>
          <button onClick={() => scroll('right')} className="p-1.5 rounded-full bg-secondary/60 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors">
            <FiChevronRight size={18} />
          </button>
        </div>
      </div>
      <div ref={scrollRef} className="carousel-scroll px-4 sm:px-6">
        {isLoading
          ? Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
          : filtered?.map((m, i) => <MovieCard key={m.id} movie={m} index={i} showRank={showRank} />)
        }
      </div>
    </section>
  );
}
