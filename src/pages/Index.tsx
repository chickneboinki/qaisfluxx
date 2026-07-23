import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FiShuffle } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import HeroBanner from '@/components/HeroBanner';
import ContentRow from '@/components/ContentRow';
import FreeContentRow from '@/components/FreeContentRow';
import ChannelsRow from '@/components/ChannelsRow';
import MobileTabBar from '@/components/MobileTabBar';
import {
  useTrending, useTopRatedMovies, useTopRatedTV,
  useNowPlaying, useAnime, useBollywood, useKDrama,
  useHiddenGems, usePopular, useByDecade, useByGenre,
} from '@/hooks/useTMDB';
import { useAuth } from '@/hooks/useAuth';
import { useWatchlist } from '@/hooks/useWatchlist';
import { useWatchHistory } from '@/hooks/useWatchHistory';
import { MOCK_MOVIES, YOUTUBE_MOVIES, ARCHIVE_MOVIES, type TMDBMovie } from '@/lib/tmdb';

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
  const best80s = useByDecade(1980);
  const best90s = useByDecade(1990);
  const best2000s = useByDecade(2000);
  const best2010s = useByDecade(2010);
  const best2020s = useByDecade(2020);
  const action = useByGenre('28');
  const comedy = useByGenre('35');
  const horror = useByGenre('27');
  const scifi = useByGenre('878');
  const romance = useByGenre('10749');
  const documentary = useByGenre('99');
  const thriller = useByGenre('53');

  const { user } = useAuth();
  const { data: watchlist } = useWatchlist();
  const { data: history } = useWatchHistory();
  const navigate = useNavigate();

  const layout = localStorage.getItem('sv-layout') || 'rows';

  const watchlistMovies: TMDBMovie[] = (watchlist || []).map(w => ({
    id: w.tmdb_id, title: w.title || 'Untitled', poster_path: w.poster_path || null,
    backdrop_path: null, overview: '', vote_average: 0, genre_ids: [], popularity: 0, media_type: w.media_type,
  }));

  const historyMovies: TMDBMovie[] = (history || []).slice(0, 20).map(h => ({
    id: h.tmdb_id, title: h.title || 'Untitled', poster_path: h.poster_path || null,
    backdrop_path: null, overview: '', vote_average: 0, genre_ids: [], popularity: 0, media_type: h.media_type,
  }));

  // Free content mapped for FreeContentRow
  const ytFree = YOUTUBE_MOVIES.map(y => ({
    title: y.title, year: y.year, videoId: y.videoId, poster: y.poster, source: 'youtube' as const,
  }));
  const archiveFree = ARCHIVE_MOVIES.map(a => ({
    title: a.title, year: a.year, videoId: a.identifier, poster: a.poster, source: 'archive' as const,
  }));

  const randomMovie = () => {
    const all = (trending.data || MOCK_MOVIES).filter(m => !m.media_type || m.media_type === 'movie' || m.media_type === 'tv');
    if (!all.length) return;
    const pick = all[Math.floor(Math.random() * all.length)];
    const type = pick.media_type === 'tv' || (!pick.media_type && (Boolean(pick.first_air_date) || (Boolean(pick.name) && !pick.title)))
      ? 'tv'
      : 'movie';
    navigate(`/${type}/${pick.id}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <HeroBanner movies={trending.data} />

      <div className="-mt-20 relative z-10">
        <div className="px-4 sm:px-6 mb-6">
          <button onClick={randomMovie}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary/10 border border-primary/30 text-primary font-semibold hover:bg-primary/20 transition-colors">
            <FiShuffle /> I'm Feeling Lucky — Random Movie
          </button>
        </div>

        <ChannelsRow />

        <ContentRow title="Top 10 TV Shows" movies={topTV.data} isLoading={topTV.isLoading} showRank />
        <ContentRow title="Top 10 Movies" movies={topMovies.data} isLoading={topMovies.isLoading} showRank />
        <ContentRow title="Trending Now" movies={trending.data} isLoading={trending.isLoading} />
        <ContentRow title="Now Playing" movies={nowPlaying.data} isLoading={nowPlaying.isLoading} />
        <ContentRow title="Popular" movies={popular.data} isLoading={popular.isLoading} />

        {user && historyMovies.length > 0 && (
          <ContentRow title="⏱️ Continue Watching" movies={historyMovies} />
        )}
        {user && watchlistMovies.length > 0 && (
          <ContentRow title="📌 My List" movies={watchlistMovies} />
        )}

        {/* Free Movies — YouTube & Archive */}
        <FreeContentRow title="🎥 YouTube Movies (Free)" movies={ytFree} />
        <FreeContentRow title="🎞️ Classic & Free Movies" movies={archiveFree} />

        <ContentRow title="🎌 Anime" movies={anime.data} isLoading={anime.isLoading} />
        <ContentRow title="🇮🇳 Bollywood" movies={bollywood.data} isLoading={bollywood.isLoading} />
        <ContentRow title="🇰🇷 K-Drama" movies={kDrama.data} isLoading={kDrama.isLoading} />
        <ContentRow title="💎 Hidden Gems" movies={hidden.data} isLoading={hidden.isLoading} />

        <ContentRow title="💥 Action" movies={action.data} isLoading={action.isLoading} />
        <ContentRow title="😂 Comedy" movies={comedy.data} isLoading={comedy.isLoading} />
        <ContentRow title="😱 Horror" movies={horror.data} isLoading={horror.isLoading} />
        <ContentRow title="🚀 Sci-Fi" movies={scifi.data} isLoading={scifi.isLoading} />
        <ContentRow title="💕 Romance" movies={romance.data} isLoading={romance.isLoading} />
        <ContentRow title="🎓 Documentary" movies={documentary.data} isLoading={documentary.isLoading} />
        <ContentRow title="🔪 Thriller" movies={thriller.data} isLoading={thriller.isLoading} />

        <ContentRow title="📼 Best of the 80s" movies={best80s.data} isLoading={best80s.isLoading} />
        <ContentRow title="📟 Best of the 90s" movies={best90s.data} isLoading={best90s.isLoading} />
        <ContentRow title="💿 Best of the 2000s" movies={best2000s.data} isLoading={best2000s.isLoading} />
        <ContentRow title="📱 Best of the 2010s" movies={best2010s.data} isLoading={best2010s.isLoading} />
        <ContentRow title="🔥 Best of the 2020s" movies={best2020s.data} isLoading={best2020s.isLoading} />
      </div>

      <footer className="mt-16 border-t border-border/30 py-12 px-4 sm:px-6 pb-28 md:pb-12">
        <div className="max-w-[1400px] mx-auto text-center">
          <span className="font-display text-2xl text-gradient">QAISFLIX</span>
          <p className="text-xs text-muted-foreground mt-2">© 2024 Qaisflix. All rights reserved. For educational purposes only.</p>
          <div className="flex justify-center gap-4 mt-4 text-xs text-muted-foreground">
            <Link to="/about" className="hover:text-foreground">About</Link>
            <Link to="/settings" className="hover:text-foreground">Settings</Link>
            <Link to="/genre" className="hover:text-foreground">Genres</Link>
          </div>
        </div>
      </footer>

      <MobileTabBar />
    </div>
  );
}
