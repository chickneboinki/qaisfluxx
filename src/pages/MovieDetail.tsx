import { useState } from 'react';
import { useParams, useLocation } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiPlay, FiPlus, FiStar, FiClock, FiCalendar, FiShare2, FiCheck, FiFlag, FiDownload } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import ContentRow from '@/components/ContentRow';
import { useMovieDetail, useTVDetail } from '@/hooks/useTMDB';
import { backdrop, img, GENRES, MOCK_MOVIES, DOWNLOAD_PROVIDERS } from '@/lib/tmdb';
import { useAuth } from '@/hooks/useAuth';
import { useWatchlist } from '@/hooks/useWatchlist';
import { toast } from 'sonner';

export default function MovieDetail() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const movieId = Number(id) || 0;
  const routeIsTV = location.pathname.startsWith('/tv/');
  const [showDLProviders, setShowDLProviders] = useState(false);

  // Always fetch both detail types so we can recover from wrong route inference
  const movieQuery = useMovieDetail(movieId);
  const tvQuery = useTVDetail(movieId);
  const preferredDetail = routeIsTV ? tvQuery.data : movieQuery.data;
  const fallbackDetail = routeIsTV ? movieQuery.data : tvQuery.data;
  const detail = preferredDetail || fallbackDetail;
  const isLoading = (movieQuery.isLoading || tvQuery.isLoading) && !detail;
  const resolvedType = preferredDetail
    ? (routeIsTV ? 'tv' : 'movie')
    : fallbackDetail
      ? (routeIsTV ? 'movie' : 'tv')
      : (routeIsTV ? 'tv' : 'movie');

  const { user } = useAuth();
  const { add, remove, isInWatchlist } = useWatchlist();

  // Fallback to synthetic data if API returns nothing
  const mockFallback = MOCK_MOVIES.find(m => m.id === movieId);

  const movie = detail || ({
    id: movieId,
    title: mockFallback?.title || `Title #${movieId}`,
    name: mockFallback?.name,
    poster_path: mockFallback?.poster_path || null,
    backdrop_path: mockFallback?.backdrop_path || null,
    overview: mockFallback?.overview || 'Movie information is temporarily unavailable. You can still try playback servers below.',
    vote_average: mockFallback?.vote_average || 0,
    release_date: mockFallback?.release_date,
    first_air_date: mockFallback?.first_air_date,
    genre_ids: mockFallback?.genre_ids || [],
    media_type: resolvedType,
    popularity: mockFallback?.popularity || 0,
    tagline: '',
    runtime: 120,
    genres: (mockFallback?.genre_ids || []).map(gid => ({ id: gid, name: GENRES[gid] || 'Unknown' })),
    credits: { cast: [], crew: [] },
    videos: { results: [] },
    similar: { results: MOCK_MOVIES.filter(m => m.id !== movieId).slice(0, 8) },
    recommendations: { results: MOCK_MOVIES.filter(m => m.id !== movieId).slice(0, 8) },
  } as any);

  if (isLoading && !detail && !mockFallback) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-16 flex items-center justify-center h-[80vh]">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  const title = movie.title || movie.name || 'Untitled';
  const year = (movie.release_date || movie.first_air_date || '').slice(0, 4);
  const director = movie.credits?.crew?.find((c: any) => c.job === 'Director');
  const trailer = movie.videos?.results?.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube');
  const cast = movie.credits?.cast?.slice(0, 12) || [];
  const type = resolvedType;
  const inList = user ? isInWatchlist(movieId, type) : false;

  const toggleWatchlist = () => {
    if (!user) { toast.error('Sign in to add to watchlist'); return; }
    if (inList) remove.mutate({ tmdb_id: movieId, media_type: type });
    else add.mutate({ tmdb_id: movieId, media_type: type, title, poster_path: movie.poster_path || undefined });
    toast.success(inList ? 'Removed from list' : 'Added to list');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="relative h-[60vh] sm:h-[70vh]">
        <img src={backdrop(movie.backdrop_path)} alt={title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-background/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />
      </div>

      <div className="relative z-10 -mt-[30vh] max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row gap-8">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="flex-shrink-0">
            <img src={img(movie.poster_path, 'w500')} alt={title}
              className="w-48 sm:w-64 rounded-xl shadow-2xl border border-border/30" />
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="flex-1">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl text-foreground tracking-wide">{title}</h1>
            {movie.tagline && <p className="text-muted-foreground italic mt-1">"{movie.tagline}"</p>}

            <div className="flex flex-wrap items-center gap-3 mt-4 text-sm text-muted-foreground">
              {movie.vote_average > 0 && (
                <span className="flex items-center gap-1 text-yellow-500 font-semibold"><FiStar /> {movie.vote_average?.toFixed(1)}</span>
              )}
              {year && <span className="flex items-center gap-1"><FiCalendar size={14} /> {year}</span>}
              {movie.runtime && <span className="flex items-center gap-1"><FiClock size={14} /> {movie.runtime} min</span>}
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-primary/20 text-primary">HD</span>
              {Number(movie.vote_average) >= 8 && <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-yellow-500/20 text-yellow-500">TOP</span>}
            </div>

            <div className="flex flex-wrap gap-2 mt-4">
              {movie.genres?.map((g: any) => (
                <Link key={g.id} to={`/genre/${g.id}`}
                  className="px-3 py-1 rounded-full text-xs bg-secondary/80 text-secondary-foreground border border-border/30 hover:border-primary/40 transition-colors">
                  {g.name}
                </Link>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 mt-6">
              <Link to={`/watch/${type}/${movie.id}`}
                className="inline-flex items-center gap-2 px-8 py-3 rounded-md bg-primary text-primary-foreground font-bold text-lg hover:bg-primary/90 transition-colors">
                <FiPlay /> Play
              </Link>
              <button onClick={toggleWatchlist}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-secondary/80 text-secondary-foreground font-semibold hover:bg-secondary transition-colors">
                {inList ? <FiCheck /> : <FiPlus />} {inList ? 'In List' : 'My List'}
              </button>
              <div className="relative">
                <button onClick={() => setShowDLProviders(!showDLProviders)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-secondary/80 text-secondary-foreground font-semibold hover:bg-secondary transition-colors">
                  <FiDownload /> Download ▾
                </button>
                {showDLProviders && (
                  <div className="absolute top-full left-0 mt-1 z-50 bg-card border border-border/50 rounded-lg shadow-xl p-2 min-w-[180px]">
                    {DOWNLOAD_PROVIDERS.map(p => (
                      <a key={p.id} href={p.url(movie.id, type)}
                        target="_blank" rel="noopener noreferrer"
                        className="block px-3 py-2 text-sm text-foreground hover:bg-secondary/60 rounded transition-colors">
                        {p.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!'); }}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-md bg-secondary/40 text-secondary-foreground hover:bg-secondary/60 transition-colors">
                <FiShare2 />
              </button>
              <button onClick={() => toast.success('Reported! We\'ll look into it.')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-md bg-secondary/40 text-secondary-foreground hover:bg-secondary/60 transition-colors">
                <FiFlag />
              </button>
            </div>

            <p className="mt-6 text-sm text-muted-foreground leading-relaxed max-w-2xl">{movie.overview}</p>

            <div className="mt-4 text-sm text-muted-foreground space-y-1">
              {director && <p><span className="text-foreground/70">Director:</span> {director.name}</p>}
              {movie.budget ? <p><span className="text-foreground/70">Budget:</span> ${(movie.budget / 1e6).toFixed(0)}M</p> : null}
              {movie.revenue ? <p><span className="text-foreground/70">Revenue:</span> ${(movie.revenue / 1e6).toFixed(0)}M</p> : null}
            </div>
          </motion.div>
        </div>

        {trailer && (
          <div className="mt-12">
            <h2 className="font-display text-2xl text-foreground mb-4">TRAILER</h2>
            <div className="aspect-video max-w-3xl rounded-xl overflow-hidden border border-border/30">
              <iframe src={`https://www.youtube.com/embed/${trailer.key}?autoplay=0&mute=1`} title="Trailer"
                allow="fullscreen; autoplay; encrypted-media" allowFullScreen className="w-full h-full border-none" />
            </div>
          </div>
        )}

        {cast.length > 0 && (
          <div className="mt-12">
            <h2 className="font-display text-2xl text-foreground mb-4">CAST</h2>
            <div className="carousel-scroll">
              {cast.map((c: any) => (
                <div key={c.id} className="w-28 flex-shrink-0 text-center">
                  <img src={img(c.profile_path, 'w185')} alt={c.name}
                    className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-border/30"
                    onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }} />
                  <p className="text-xs font-medium text-foreground mt-2 line-clamp-1">{c.name}</p>
                  <p className="text-xs text-muted-foreground line-clamp-1">{c.character}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {movie.similar?.results && movie.similar.results.length > 0 && (
          <div className="mt-8"><ContentRow title="Similar" movies={movie.similar.results} /></div>
        )}
        {movie.recommendations?.results && movie.recommendations.results.length > 0 && (
          <div className="mt-4"><ContentRow title="Recommended" movies={movie.recommendations.results} /></div>
        )}
      </div>
      <div className="h-20" />
    </div>
  );
}