const API_KEY = import.meta.env.VITE_TMDB_API_KEY || '';
const BASE = 'https://api.themoviedb.org/3';
const IMG = 'https://image.tmdb.org/t/p';

export const img = (path: string | null, size = 'w500') =>
  path ? `${IMG}/${size}${path}` : '/placeholder.svg';

export const backdrop = (path: string | null) =>
  path ? `${IMG}/original${path}` : '/placeholder.svg';

export interface TMDBMovie {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  overview: string;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids: number[];
  media_type?: string;
  popularity: number;
  original_language?: string;
  adult?: boolean;
}

export interface TMDBDetail extends TMDBMovie {
  tagline?: string;
  runtime?: number;
  genres?: { id: number; name: string }[];
  budget?: number;
  revenue?: number;
  status?: string;
  production_companies?: { id: number; name: string; logo_path: string | null }[];
  credits?: {
    cast: { id: number; name: string; character: string; profile_path: string | null }[];
    crew: { id: number; name: string; job: string; profile_path: string | null }[];
  };
  videos?: { results: { key: string; type: string; site: string }[] };
  similar?: { results: TMDBMovie[] };
  recommendations?: { results: TMDBMovie[] };
}

async function fetchTMDB<T>(endpoint: string, params: Record<string, string> = {}): Promise<T> {
  if (!API_KEY) {
    throw new Error('TMDB API key not configured');
  }
  const url = new URL(`${BASE}${endpoint}`);
  url.searchParams.set('api_key', API_KEY);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));
  const res = await fetch(url.toString());
  if (!res.ok) throw new Error(`TMDB error: ${res.status}`);
  return res.json();
}

export const tmdb = {
  trending: (type = 'all', window = 'week') =>
    fetchTMDB<{ results: TMDBMovie[] }>(`/trending/${type}/${window}`).then(r => r.results),

  topRatedMovies: (page = '1') =>
    fetchTMDB<{ results: TMDBMovie[] }>('/movie/top_rated', { page }).then(r => r.results),

  topRatedTV: (page = '1') =>
    fetchTMDB<{ results: TMDBMovie[] }>('/tv/top_rated', { page }).then(r => r.results),

  nowPlaying: () =>
    fetchTMDB<{ results: TMDBMovie[] }>('/movie/now_playing').then(r => r.results),

  popular: () =>
    fetchTMDB<{ results: TMDBMovie[] }>('/movie/popular').then(r => r.results),

  discover: (params: Record<string, string>) =>
    fetchTMDB<{ results: TMDBMovie[] }>('/discover/movie', params).then(r => r.results),

  discoverTV: (params: Record<string, string>) =>
    fetchTMDB<{ results: TMDBMovie[] }>('/discover/tv', params).then(r => r.results),

  movieDetail: (id: number) =>
    fetchTMDB<TMDBDetail>(`/movie/${id}`, { append_to_response: 'credits,videos,similar,recommendations' }),

  tvDetail: (id: number) =>
    fetchTMDB<TMDBDetail>(`/tv/${id}`, { append_to_response: 'credits,videos,similar,recommendations' }),

  search: (query: string, page = '1') =>
    fetchTMDB<{ results: TMDBMovie[] }>('/search/multi', { query, page }).then(r => r.results),

  anime: () =>
    tmdb.discover({ with_genres: '16', with_original_language: 'ja', sort_by: 'popularity.desc' }),

  bollywood: () =>
    tmdb.discover({ region: 'IN', with_original_language: 'hi', sort_by: 'popularity.desc' }),

  kDrama: () =>
    tmdb.discoverTV({ with_origin_country: 'KR', sort_by: 'popularity.desc' }),

  hiddenGems: () =>
    tmdb.discover({ sort_by: 'vote_average.desc', 'vote_count.gte': '100', 'popularity.lte': '50' }),

  byDecade: (start: number) =>
    tmdb.discover({
      'primary_release_date.gte': `${start}-01-01`,
      'primary_release_date.lte': `${start + 9}-12-31`,
      sort_by: 'vote_average.desc',
      'vote_count.gte': '200',
    }),

  byGenre: (genreId: string) =>
    tmdb.discover({ with_genres: genreId, sort_by: 'popularity.desc' }),
};

export const GENRES: Record<number, string> = {
  28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy', 80: 'Crime',
  99: 'Documentary', 18: 'Drama', 10751: 'Family', 14: 'Fantasy', 36: 'History',
  27: 'Horror', 10402: 'Music', 9648: 'Mystery', 10749: 'Romance', 878: 'Sci-Fi',
  10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western',
};

export const STREAMING_SERVERS = [
  { id: 'vidsrc', name: 'VidSrc', url: (id: number) => `https://vidsrc.xyz/embed/movie/${id}` },
  { id: 'vidsrc2', name: 'VidSrc2', url: (id: number) => `https://vidsrc.to/embed/movie/${id}` },
  { id: 'superembed', name: 'SuperEmbed', url: (id: number) => `https://multiembed.mov/?video_id=${id}&tmdb=1` },
  { id: 'smashy', name: 'SmashyStream', url: (id: number) => `https://player.smashy.stream/movie/${id}` },
  { id: 'embedsu', name: 'EmbedSu', url: (id: number) => `https://embed.su/embed/movie/${id}` },
  { id: 'nontongo', name: 'NontonGo', url: (id: number) => `https://www.nontongo.win/embed/movie/${id}` },
  { id: 'autoembed', name: 'AutoEmbed', url: (id: number) => `https://autoembed.co/movie/tmdb/${id}` },
  { id: 'moviesapi', name: 'MoviesAPI', url: (id: number) => `https://moviesapi.club/movie/${id}` },
] as const;

// Mock data for when TMDB key is not available
export const MOCK_MOVIES: TMDBMovie[] = Array.from({ length: 20 }, (_, i) => ({
  id: 100 + i,
  title: ['Inception', 'Interstellar', 'The Dark Knight', 'Pulp Fiction', 'Fight Club',
    'The Matrix', 'Forrest Gump', 'The Shawshank Redemption', 'Parasite', 'Dune',
    'Oppenheimer', 'Barbie', 'Spider-Verse', 'John Wick 4', 'Guardians Vol. 3',
    'Avatar 2', 'Top Gun: Maverick', 'Everything Everywhere', 'The Batman', 'Nope'][i],
  poster_path: null,
  backdrop_path: null,
  overview: 'An incredible cinematic experience that pushes the boundaries of storytelling.',
  vote_average: 7 + Math.random() * 2,
  release_date: `202${Math.floor(Math.random() * 4)}-0${1 + Math.floor(Math.random() * 9)}-15`,
  genre_ids: [28, 878, 53].slice(0, 1 + Math.floor(Math.random() * 2)),
  popularity: 50 + Math.random() * 200,
}));
