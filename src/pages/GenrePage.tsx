import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import MovieCard from '@/components/MovieCard';
import { useByGenre } from '@/hooks/useTMDB';
import { GENRE_LIST } from '@/lib/tmdb';

export default function GenrePage() {
  const { id } = useParams<{ id: string }>();

  if (!id) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 max-w-[1400px] mx-auto px-4 sm:px-6">
          <h1 className="font-display text-4xl text-foreground mb-8">GENRES</h1>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {GENRE_LIST.map(g => (
              <Link key={g.id} to={`/genre/${g.id}`}
                className="glass-card-hover p-6 rounded-xl text-center group">
                <span className="font-display text-xl text-foreground group-hover:text-primary transition-colors">{g.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return <GenreContent genreId={id} />;
}

function GenreContent({ genreId }: { genreId: string }) {
  const { data, isLoading } = useByGenre(genreId);
  const genreName = GENRE_LIST.find(g => g.id === genreId)?.name || 'Genre';

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 max-w-[1400px] mx-auto px-4 sm:px-6">
        <h1 className="font-display text-4xl text-foreground mb-8">{genreName.toUpperCase()}</h1>
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
            {Array.from({ length: 18 }).map((_, i) => <div key={i} className="aspect-[2/3] rounded-lg bg-secondary/60 animate-pulse" />)}
          </div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-4">
            {data?.filter((m) => !m.media_type || m.media_type === 'movie' || m.media_type === 'tv').map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
          </motion.div>
        )}
      </div>
      <div className="h-20" />
    </div>
  );
}
