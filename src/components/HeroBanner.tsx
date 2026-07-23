import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiPlay, FiPlus, FiInfo } from 'react-icons/fi';
import { backdrop, type TMDBMovie } from '@/lib/tmdb';

interface Props {
  movies: TMDBMovie[] | undefined;
}

export default function HeroBanner({ movies }: Props) {
  const [current, setCurrent] = useState(0);
  const featured = (movies || [])
    .filter((item) => !item.media_type || item.media_type === 'movie' || item.media_type === 'tv')
    .slice(0, 5);

  useEffect(() => {
    if (featured.length === 0) return;
    const timer = setInterval(() => setCurrent(c => (c + 1) % featured.length), 8000);
    return () => clearInterval(timer);
  }, [featured.length]);

  const movie = featured[current];
  if (!movie) {
    return (
      <div className="relative h-[70vh] sm:h-[80vh] bg-secondary/30 animate-pulse" />
    );
  }

  const title = movie.title || movie.name || 'Untitled';
  const type = movie.media_type === 'tv' || (!movie.media_type && (Boolean(movie.first_air_date) || (Boolean(movie.name) && !movie.title)))
    ? 'tv'
    : 'movie';

  return (
    <div className="relative h-[70vh] sm:h-[80vh] overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={movie.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1 }}
          className="absolute inset-0"
        >
          <img
            src={backdrop(movie.backdrop_path)}
            alt={title}
            className="w-full h-full object-cover"
            onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Gradient overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/30 to-transparent" />

      {/* Content */}
      <div className="absolute bottom-[18%] left-0 right-0 px-5 sm:px-8 max-w-[1400px] mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={movie.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl text-foreground mb-4 max-w-2xl tracking-[0.08em] leading-none">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-foreground/80 max-w-xl line-clamp-2 mb-6">
              {movie.overview}
            </p>
            <div className="flex gap-2.5 flex-wrap">
              <Link
                to={`/watch/${type}/${movie.id}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-black font-semibold hover:bg-white/90 transition-colors shadow-lg"
              >
                <FiPlay fill="currentColor" size={16} /> Watch now
              </Link>
              <Link
                to={`/${type}/${movie.id}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/10 backdrop-blur-xl border border-white/15 text-white font-semibold hover:bg-white/15 transition-colors"
              >
                <FiInfo size={16} /> More info
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Dots */}
        <div className="flex gap-1.5 mt-8">
          {featured.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-1 rounded-full transition-all duration-300 ${i === current ? 'w-6 bg-white' : 'w-1 bg-white/30'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
