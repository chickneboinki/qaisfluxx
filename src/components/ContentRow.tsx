import { useRef } from 'react';
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import MovieCard from './MovieCard';
import { type TMDBMovie } from '@/lib/tmdb';

interface Props {
  title: string;
  movies: TMDBMovie[] | undefined;
  isLoading?: boolean;
  showRank?: boolean;
}

function SkeletonCard() {
  return (
    <div className="w-[160px] sm:w-[180px] flex-shrink-0">
      <div className="aspect-[2/3] rounded-lg bg-secondary/60 animate-pulse" />
      <div className="mt-2 h-4 w-3/4 rounded bg-secondary/40 animate-pulse" />
      <div className="mt-1 h-3 w-1/2 rounded bg-secondary/30 animate-pulse" />
    </div>
  );
}

export default function ContentRow({ title, movies, isLoading, showRank }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -400 : 400, behavior: 'smooth' });
  };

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
          : movies
              ?.filter((m) => !m.media_type || m.media_type === 'movie' || m.media_type === 'tv')
              .map((m, i) => <MovieCard key={m.id} movie={m} index={i} showRank={showRank} />)
        }
      </div>
    </section>
  );
}
