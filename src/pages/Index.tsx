import Navbar from '@/components/Navbar';
import HeroBanner from '@/components/HeroBanner';
import ContentRow from '@/components/ContentRow';
import {
  useTrending, useTopRatedMovies, useTopRatedTV,
  useNowPlaying, useAnime, useBollywood, useKDrama,
  useHiddenGems, usePopular,
} from '@/hooks/useTMDB';

export default function Index() {
  const trending = useTrending();
  const topMovies = useTopRatedMovies();
  const topTV = useTopRatedTV();
  const nowPlaying = useNowPlaying();
  const popular = usePopular();
  const anime = useAnime();
  const bollywood = useBollywood();
  const kDrama = useKDrama();
  const hidden = useHiddenGems();

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroBanner movies={trending.data} />

      <div className="-mt-20 relative z-10">
        <ContentRow title="🔥 Trending Now" movies={trending.data} isLoading={trending.isLoading} showRank />
        <ContentRow title="🎬 Now Playing" movies={nowPlaying.data} isLoading={nowPlaying.isLoading} />
        <ContentRow title="⭐ Top Rated Movies" movies={topMovies.data} isLoading={topMovies.isLoading} />
        <ContentRow title="📺 Top Rated TV Shows" movies={topTV.data} isLoading={topTV.isLoading} />
        <ContentRow title="🍿 Popular" movies={popular.data} isLoading={popular.isLoading} />
        <ContentRow title="🎌 Anime" movies={anime.data} isLoading={anime.isLoading} />
        <ContentRow title="🇮🇳 Bollywood" movies={bollywood.data} isLoading={bollywood.isLoading} />
        <ContentRow title="🇰🇷 K-Drama" movies={kDrama.data} isLoading={kDrama.isLoading} />
        <ContentRow title="💎 Hidden Gems" movies={hidden.data} isLoading={hidden.isLoading} />
      </div>

      {/* Footer */}
      <footer className="mt-16 border-t border-border/30 py-12 px-4 sm:px-6">
        <div className="max-w-[1400px] mx-auto text-center">
          <span className="font-display text-2xl text-gradient">STREAMVERSE</span>
          <p className="text-xs text-muted-foreground mt-2">© 2024 StreamVerse. All rights reserved. For educational purposes only.</p>
        </div>
      </footer>
    </div>
  );
}
