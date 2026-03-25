import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiPlay, FiArrowLeft } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { YOUTUBE_MOVIES } from '@/lib/tmdb';

const CATEGORIES = ['All', 'Horror', 'Classic', 'Comedy', 'Drama', 'Sci-Fi'] as const;

const CATEGORY_MAP: Record<string, string[]> = {
  Horror: ['Night of the Living Dead', 'Nosferatu', 'House on Haunted Hill', 'Dementia 13', 'The Terror', 'Carnival of Souls', 'The Last Man on Earth', 'The Brain That Wouldn\'t Die', 'Phantom of the Opera'],
  Classic: ['Metropolis', 'His Girl Friday', 'Charade', 'The General', 'My Man Godfrey', 'The Stranger', 'The Cabinet of Dr. Caligari', 'The Iron Mask'],
  Comedy: ['A Bucket of Blood', 'Reefer Madness', 'Caught in the Draft', 'Anger Management', 'McLintock!'],
  Drama: ['Detour', 'Scarlet Street', 'Kansas City Confidential', 'The Strange Love of Martha Ivers', 'Suddenly', 'The Hitch-Hiker'],
  'Sci-Fi': ['Cyborg 2087', 'Attack of the 50 Foot Woman', 'Voyage to the Planet of Prehistoric Women'],
};

export default function YouTubePage() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [playing, setPlaying] = useState<string | null>(null);

  const filtered = YOUTUBE_MOVIES.filter(m => {
    const matchSearch = !search || m.title.toLowerCase().includes(search.toLowerCase());
    const matchCat = category === 'All' || (CATEGORY_MAP[category]?.some(t => m.title.includes(t)));
    return matchSearch && matchCat;
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20">
        {/* Player */}
        {playing && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="w-full bg-black">
            <div className="max-w-5xl mx-auto">
              <div className="aspect-video">
                <iframe
                  src={`https://www.youtube.com/embed/${playing}?autoplay=1`}
                  allow="fullscreen; autoplay; encrypted-media"
                  allowFullScreen
                  className="w-full h-full border-0"
                />
              </div>
              <div className="px-4 py-3 flex items-center gap-3">
                <button onClick={() => setPlaying(null)}
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
                  <FiArrowLeft /> Back to browse
                </button>
                <span className="text-sm text-foreground font-medium">
                  {YOUTUBE_MOVIES.find(m => m.videoId === playing)?.title}
                </span>
              </div>
            </div>
          </motion.div>
        )}

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6">
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-display text-4xl text-foreground">YOUTUBE</h1>
          </div>

          {/* Search */}
          <div className="relative mb-6">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search YouTube movies..."
              className="w-full pl-10 pr-4 py-3 rounded-xl bg-secondary/60 border border-border/50 text-foreground focus:outline-none focus:border-primary/60"
            />
          </div>

          {/* Categories */}
          <div className="flex gap-2 mb-8 overflow-x-auto scrollbar-hide">
            {CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  category === cat
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}>
                {cat}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {filtered.map(movie => (
              <motion.div
                key={movie.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="group cursor-pointer"
                onClick={() => setPlaying(movie.videoId)}
              >
                <div className="relative aspect-video rounded-xl overflow-hidden bg-secondary/40">
                  <img
                    src={movie.poster}
                    alt={movie.title}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center">
                    <FiPlay className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={40} />
                  </div>
                  <div className="absolute bottom-0 left-0 right-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
                    <span className="badge-free">FREE</span>
                  </div>
                </div>
                <h3 className="mt-2 text-sm font-medium text-foreground line-clamp-2">{movie.title}</h3>
                <p className="text-xs text-muted-foreground">{movie.year}</p>
              </motion.div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-20">
              <p className="text-muted-foreground">No movies found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
