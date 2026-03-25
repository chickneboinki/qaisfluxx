import { useQuery } from '@tanstack/react-query';
import { tmdb, MOCK_MOVIES, type TMDBMovie, type TMDBDetail } from '@/lib/tmdb';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

function useTMDBQuery(key: string[], fn: () => Promise<TMDBMovie[]>) {
  return useQuery({
    queryKey: key,
    queryFn: async () => {
      try {
        const result = await fn();
        const playable = (result || []).filter((item) => {
          const mediaType = item.media_type;
          if (mediaType && mediaType !== 'movie' && mediaType !== 'tv') return false;
          return Boolean(item.id) && Boolean(item.title || item.name || item.poster_path || item.backdrop_path);
        });
        return playable.length > 0 ? playable : MOCK_MOVIES;
      } catch {
        return MOCK_MOVIES;
      }
    },
    enabled: true,
    staleTime: 1000 * 60 * 10,
    retry: 1,
    initialData: API_KEY ? undefined : MOCK_MOVIES,
  });
}

export const useTrending = () =>
  useTMDBQuery(['trending'], () => tmdb.trending());

export const useTopRatedMovies = () =>
  useTMDBQuery(['topRatedMovies'], () => tmdb.topRatedMovies());

export const useTopRatedTV = () =>
  useTMDBQuery(['topRatedTV'], () => tmdb.topRatedTV());

export const useNowPlaying = () =>
  useTMDBQuery(['nowPlaying'], () => tmdb.nowPlaying());

export const usePopular = () =>
  useTMDBQuery(['popular'], () => tmdb.popular());

export const useAnime = () =>
  useTMDBQuery(['anime'], () => tmdb.anime());

export const useBollywood = () =>
  useTMDBQuery(['bollywood'], () => tmdb.bollywood());

export const useKDrama = () =>
  useTMDBQuery(['kDrama'], () => tmdb.kDrama());

export const useHiddenGems = () =>
  useTMDBQuery(['hiddenGems'], () => tmdb.hiddenGems());

export const useByDecade = (decade: number) =>
  useTMDBQuery(['decade', String(decade)], () => tmdb.byDecade(decade));

export const useByGenre = (genreId: string) =>
  useTMDBQuery(['genre', genreId], () => tmdb.byGenre(genreId));

export const useSearch = (query: string) =>
  useQuery({
    queryKey: ['search', query],
    queryFn: async () => {
      try {
        const result = await tmdb.search(query);
        return (result || []).filter((item) => {
          const mediaType = item.media_type;
          if (mediaType && mediaType !== 'movie' && mediaType !== 'tv') return false;
          return Boolean(item.poster_path) && Boolean(item.title || item.name);
        });
      } catch {
        return [];
      }
    },
    enabled: query.length > 1,
    staleTime: 1000 * 60 * 5,
  });

export const useMovieDetail = (id: number) =>
  useQuery({
    queryKey: ['movie', id],
    queryFn: () => tmdb.movieDetail(id),
    enabled: id > 0,
    staleTime: 1000 * 60 * 30,
  });

export const useTVDetail = (id: number) =>
  useQuery({
    queryKey: ['tv', id],
    queryFn: () => tmdb.tvDetail(id),
    enabled: id > 0,
    staleTime: 1000 * 60 * 30,
  });
