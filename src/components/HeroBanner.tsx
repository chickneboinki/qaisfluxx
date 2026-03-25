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
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />

      {/* Content */}
      <div className="absolute bottom-[15%] left-0 right-0 px-4 sm:px-6 max-w-[1400px] mx-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={movie.id}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl text-foreground mb-3 max-w-2xl tracking-wide">
              {title}
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-xl line-clamp-3 mb-6">
              {movie.overview}
            </p>
            <div className="flex gap-3 flex-wrap">
              <Link
                to={`/watch/${type}/${movie.id}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
              >
                <FiPlay /> Play Now
              </Link>
              <Link
                to={`/${type}/${movie.id}`}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-secondary/80 text-secondary-foreground font-semibold hover:bg-secondary transition-colors backdrop-blur-sm"
              >
                <FiInfo /> More Info
              </Link>
              <button className="inline-flex items-center gap-2 px-4 py-3 rounded-md bg-secondary/40 text-secondary-foreground hover:bg-secondary/60 transition-colors backdrop-blur-sm">
                <FiPlus /> My List
              </button>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Dots */}
        <div className="flex gap-2 mt-6">
          {featured.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`h-1 rounded-full transition-all duration-300 ${i === current ? 'w-8 bg-primary' : 'w-4 bg-muted-foreground/30'}`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
