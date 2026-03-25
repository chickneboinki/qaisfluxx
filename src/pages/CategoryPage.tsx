import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from '@/components/Navbar';
import MovieCard from '@/components/MovieCard';
import { useAnime, useBollywood, useKDrama, useByDecade, useTrending, useHiddenGems, useNowPlaying, usePopular } from '@/hooks/useTMDB';

const CATEGORY_CONFIG: Record<string, { title: string; hook: () => any }> = {
  anime: { title: '🎌 ANIME', hook: useAnime },
  bollywood: { title: '🇮🇳 BOLLYWOOD', hook: useBollywood },
  kdrama: { title: '🇰🇷 K-DRAMA', hook: useKDrama },
  trending: { title: '🔥 TRENDING', hook: useTrending },
  'hidden-gems': { title: '💎 HIDDEN GEMS', hook: useHiddenGems },
  'now-playing': { title: '🎬 NOW PLAYING', hook: useNowPlaying },
  popular: { title: '🍿 POPULAR', hook: usePopular },
};

export default function CategoryPage() {
  const { slug } = useParams<{ slug: string }>();

  // Decade pages
  const decadeMatch = slug?.match(/^(\d{4})s$/);
  if (decadeMatch) return <DecadePage decade={Number(decadeMatch[1])} />;

  const config = slug ? CATEGORY_CONFIG[slug] : null;
  if (!config) return <GenericCategory title={slug?.toUpperCase() || 'CATEGORY'} />;

  return <CategoryContent config={config} />;
}

function CategoryContent({ config }: { config: { title: string; hook: () => any } }) {
  const { data, isLoading } = config.hook();
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 max-w-[1400px] mx-auto px-4 sm:px-6">
        <h1 className="font-display text-4xl text-foreground mb-8">{config.title}</h1>
        <Grid data={data} isLoading={isLoading} />
      </div>
      <div className="h-20" />
    </div>
  );
}

function DecadePage({ decade }: { decade: number }) {
  const { data, isLoading } = useByDecade(decade);
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 max-w-[1400px] mx-auto px-4 sm:px-6">
        <h1 className="font-display text-4xl text-foreground mb-8">BEST OF THE {decade}S</h1>
        <Grid data={data} isLoading={isLoading} />
      </div>
      <div className="h-20" />
    </div>
  );
}

function GenericCategory({ title }: { title: string }) {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 max-w-[1400px] mx-auto px-4 sm:px-6">
        <h1 className="font-display text-4xl text-foreground mb-8">{title}</h1>
        <p className="text-muted-foreground">Coming soon...</p>
      </div>
    </div>
  );
}

function Grid({ data, isLoading }: { data: any[] | undefined; isLoading: boolean }) {
  if (isLoading) return (
    <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
      {Array.from({ length: 18 }).map((_, i) => <div key={i} className="aspect-[2/3] rounded-lg bg-secondary/60 animate-pulse" />)}
    </div>
  );
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-wrap gap-4">
      {data?.filter((m: any) => !m.media_type || m.media_type === 'movie' || m.media_type === 'tv').map((m: any, i: number) => <MovieCard key={m.id} movie={m} index={i} />)}
    </motion.div>
  );
}
