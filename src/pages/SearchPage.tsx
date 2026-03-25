import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import MovieCard from '@/components/MovieCard';
import { useSearch } from '@/hooks/useTMDB';
import { FiSearch } from 'react-icons/fi';

export default function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQ = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQ);
  const { data: results, isLoading } = useSearch(query);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ q: query });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 max-w-[1400px] mx-auto px-4 sm:px-6">
        <h1 className="font-display text-4xl text-foreground mb-6">SEARCH</h1>

        <form onSubmit={handleSubmit} className="flex gap-2 max-w-2xl mb-8">
          <div className="relative flex-1">
            <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
            <input
              value={query}
              onChange={e => { setQuery(e.target.value); setSearchParams({ q: e.target.value }); }}
              placeholder="Search movies, TV shows, anime..."
              className="w-full pl-12 pr-4 py-4 rounded-xl bg-secondary/80 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 text-lg"
            />
          </div>
          <button
            type="submit"
            className="px-6 py-4 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors flex items-center gap-2 shrink-0"
          >
            <FiSearch size={18} />
            <span className="hidden sm:inline">Search</span>
          </button>
        </form>

        {isLoading && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-lg bg-secondary/60 animate-pulse" />
            ))}
          </div>
        )}

        {results && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-wrap gap-4"
          >
            {results
              .filter((r) => r.poster_path && (!r.media_type || r.media_type === 'movie' || r.media_type === 'tv'))
              .map((m, i) => (
                <MovieCard key={m.id} movie={m} index={i} />
              ))}
          </motion.div>
        )}

        {results && results.length === 0 && query.length > 1 && (
          <p className="text-muted-foreground text-center mt-12">No results found for "{query}"</p>
        )}
      </div>
    </div>
  );
}
