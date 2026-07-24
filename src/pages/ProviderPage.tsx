import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import MovieCard from '@/components/MovieCard';
import { tmdb, type TMDBMovie } from '@/lib/tmdb';

const PROVIDERS: Record<string, { name: string; id: number; label: string; bg: string; text: string; font: string }> = {
  netflix:    { name: 'Netflix',     id: 8,    label: 'NETFLIX',     bg: 'bg-[#0b0b0b]', text: 'text-[#e50914]', font: 'font-black tracking-tighter' },
  prime:      { name: 'Prime Video', id: 9,    label: 'prime video', bg: 'bg-[#0f1a2b]', text: 'text-white',      font: 'italic font-semibold' },
  disney:     { name: 'Disney+',     id: 337,  label: 'Disney+',     bg: 'bg-[#01143b]', text: 'text-white',      font: 'font-semibold tracking-tight' },
  max:        { name: 'HBO Max',     id: 1899, label: 'MAX',         bg: 'bg-[#0a0a12]', text: 'text-white',      font: 'font-black tracking-tight' },
  appletv:    { name: 'Apple TV+',   id: 350,  label: 'tv+',         bg: 'bg-black',      text: 'text-white',     font: 'font-semibold' },
  hulu:       { name: 'Hulu',        id: 15,   label: 'hulu',        bg: 'bg-[#0a0f0a]', text: 'text-[#1ce783]',  font: 'font-black tracking-tight' },
  paramount:  { name: 'Paramount+',  id: 531,  label: 'Paramount+',  bg: 'bg-[#0033a0]', text: 'text-white',      font: 'font-semibold' },
  peacock:    { name: 'Peacock',     id: 386,  label: 'peacock',     bg: 'bg-[#0b0b0b]', text: 'text-white',      font: 'font-semibold italic' },
};

export const PROVIDER_LIST = Object.entries(PROVIDERS).map(([slug, p]) => ({ slug, ...p }));

export default function ProviderPage() {
  const { slug } = useParams<{ slug: string }>();
  const provider = slug ? PROVIDERS[slug] : null;
  const [mode, setMode] = useState<'movie' | 'tv'>('movie');

  const query = useQuery({
    queryKey: ['provider', provider?.id, mode],
    queryFn: async () => {
      if (!provider) return [] as TMDBMovie[];
      const params = {
        with_watch_providers: String(provider.id),
        watch_region: 'US',
        sort_by: 'popularity.desc',
      };
      const results = mode === 'movie' ? await tmdb.discover(params) : await tmdb.discoverTV(params);
      return results.map(r => ({ ...r, media_type: mode }));
    },
    enabled: !!provider,
    staleTime: 1000 * 60 * 10,
  });

  if (!provider) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-24 max-w-[1400px] mx-auto px-4 sm:px-6">
          <h1 className="font-display text-3xl">Provider not found</h1>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20 max-w-[1400px] mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <div className={`${provider.bg} w-[110px] h-[64px] rounded-2xl border border-white/5 flex items-center justify-center shadow-lg shrink-0`}>
            <span className={`${provider.text} ${provider.font} text-lg`}>{provider.label}</span>
          </div>
          <div>
            <h1 className="font-display text-3xl sm:text-4xl text-foreground tracking-wide">{provider.name}</h1>
            <p className="text-sm text-muted-foreground">Everything streaming on {provider.name}</p>
          </div>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-6">
          <button onClick={() => setMode('movie')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${mode === 'movie' ? 'bg-primary text-primary-foreground' : 'bg-secondary/60 text-muted-foreground hover:bg-secondary'}`}>
            Movies
          </button>
          <button onClick={() => setMode('tv')}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${mode === 'tv' ? 'bg-primary text-primary-foreground' : 'bg-secondary/60 text-muted-foreground hover:bg-secondary'}`}>
            TV Shows
          </button>
        </div>

        {/* Grid */}
        {query.isLoading ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {Array.from({ length: 18 }).map((_, i) => (
              <div key={i} className="aspect-[2/3] rounded-lg bg-secondary/60 animate-pulse" />
            ))}
          </div>
        ) : query.data && query.data.length > 0 ? (
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {query.data.map((m, i) => <MovieCard key={m.id} movie={m} index={i} />)}
          </div>
        ) : (
          <p className="text-muted-foreground">No titles found for this provider.</p>
        )}
      </div>
      <div className="h-24" />
    </div>
  );
}
