import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiStar, FiPlay } from 'react-icons/fi';
import { img, type TMDBMovie } from '@/lib/tmdb';

interface Props {
  movie: TMDBMovie;
  index?: number;
  showRank?: boolean;
  compact?: boolean;
}

export default function MovieCard({ movie, index = 0, showRank, compact }: Props) {
  const title = movie.title || movie.name || 'Untitled';
  const year = (movie.release_date || movie.first_air_date || '').slice(0, 4);
  const mediaType = movie.media_type;
  if (mediaType && mediaType !== 'movie' && mediaType !== 'tv') return null;
  const type = mediaType === 'tv' || (!mediaType && (Boolean(movie.first_air_date) || (Boolean(movie.name) && !movie.title)))
    ? 'tv'
    : 'movie';
  const rating = movie.vote_average?.toFixed(1);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`relative group ${compact ? 'w-[120px]' : 'w-[160px] sm:w-[180px]'}`}
    >
      <Link to={`/${type}/${movie.id}`}>
        <div className="relative aspect-[2/3] rounded-lg overflow-hidden glass-card-hover">
          {/* Rank Number */}
          {showRank && (
            <div className="absolute -left-2 -bottom-2 z-10 font-display text-6xl text-foreground/20 select-none">
              {(index ?? 0) + 1}
            </div>
          )}

          {/* Poster */}
          <img
            src={img(movie.poster_path)}
            alt={title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
          />

          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
            <div className="flex items-center gap-1 mb-1">
              <FiStar className="text-gold" size={12} />
              <span className="text-xs font-semibold text-gold">{rating}</span>
            </div>
            <p className="text-sm font-semibold text-foreground line-clamp-2">{title}</p>
            <p className="text-xs text-muted-foreground">{year}</p>
            <div className="mt-2 flex items-center gap-1 text-xs text-primary font-medium">
              <FiPlay size={12} /> Watch Now
            </div>
          </div>

          {/* Badges */}
          <div className="absolute top-2 right-2 flex flex-col gap-1">
            {Number(rating) >= 8 && <span className="badge-top">TOP</span>}
            {year === String(new Date().getFullYear()) && <span className="badge-new">NEW</span>}
          </div>
        </div>

        {/* Title below */}
        <div className="mt-2 px-1">
          <p className="text-sm font-medium text-foreground/90 line-clamp-1">{title}</p>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <span>{year}</span>
            <span className="flex items-center gap-0.5"><FiStar size={10} className="text-gold" />{rating}</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
