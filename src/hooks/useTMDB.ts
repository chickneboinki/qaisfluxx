import { useQuery } from '@tanstack/react-query';
import { tmdb, MOCK_MOVIES, type TMDBMovie } from '@/lib/tmdb';

const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

function useTMDBQuery(key: string[], fn: () => Promise<TMDBMovie[]>, fallback: TMDBMovie[]) {
  return useQuery({
    queryKey: key,
    queryFn: fn,
    enabled: !!API_KEY,
    staleTime: 1000 * 60 * 10,
    placeholderData: fallback as TMDBMovie[],
  });
}

export const useTrending = () =>
  useTMDBQuery(['trending'], () => tmdb.trending(), MOCK_MOVIES);

export const useTopRatedMovies = () =>
  useTMDBQuery(['topRatedMovies'], () => tmdb.topRatedMovies(), MOCK_MOVIES);

export const useTopRatedTV = () =>
  useTMDBQuery(['topRatedTV'], () => tmdb.topRatedTV(), MOCK_MOVIES);

export const useNowPlaying = () =>
  useTMDBQuery(['nowPlaying'], () => tmdb.nowPlaying(), MOCK_MOVIES);

export const usePopular = () =>
  useTMDBQuery(['popular'], () => tmdb.popular(), MOCK_MOVIES);

export const useAnime = () =>
  useTMDBQuery(['anime'], () => tmdb.anime(), MOCK_MOVIES);

export const useBollywood = () =>
  useTMDBQuery(['bollywood'], () => tmdb.bollywood(), MOCK_MOVIES);

export const useKDrama = () =>
  useTMDBQuery(['kDrama'], () => tmdb.kDrama(), MOCK_MOVIES);

export const useHiddenGems = () =>
  useTMDBQuery(['hiddenGems'], () => tmdb.hiddenGems(), MOCK_MOVIES);

export const useByDecade = (decade: number) =>
  useTMDBQuery(['decade', String(decade)], () => tmdb.byDecade(decade), MOCK_MOVIES);

export const useByGenre = (genreId: string) =>
  useTMDBQuery(['genre', genreId], () => tmdb.byGenre(genreId), MOCK_MOVIES);

export const useSearch = (query: string) =>
  useQuery({
    queryKey: ['search', query],
    queryFn: () => tmdb.search(query),
    enabled: !!API_KEY && query.length > 1,
    staleTime: 1000 * 60 * 5,
  });

export const useMovieDetail = (id: number) =>
  useQuery({
    queryKey: ['movie', id],
    queryFn: () => tmdb.movieDetail(id),
    enabled: !!API_KEY && id > 0,
    staleTime: 1000 * 60 * 30,
  });

export const useTVDetail = (id: number) =>
  useQuery({
    queryKey: ['tv', id],
    queryFn: () => tmdb.tvDetail(id),
    enabled: !!API_KEY && id > 0,
    staleTime: 1000 * 60 * 30,
  });
