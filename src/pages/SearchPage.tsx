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
        <h1 className="font-display text-5xl text-gradient mb-6 tracking-wider">SEARCH</h1>

        <form onSubmit={handleSubmit} className="flex gap-2 max-w-4xl mb-10">
          <div className="relative flex-1">
            <FiSearch className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground" size={24} />
            <input
              value={query}
              onChange={e => { setQuery(e.target.value); setSearchParams({ q: e.target.value }); }}
              placeholder="Search movies, TV shows, anime, K-drama…"
              className="w-full pl-14 pr-6 py-6 rounded-2xl glass text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60 text-xl"
            />
          </div>
          <button
            type="submit"
            className="liquid-btn liquid-btn-active px-8 py-6 rounded-2xl text-lg shrink-0"
          >
            <FiSearch size={20} />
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
