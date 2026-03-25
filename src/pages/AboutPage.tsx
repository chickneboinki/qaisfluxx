import Navbar from '@/components/Navbar';
import { FiCode, FiFilm, FiGlobe } from 'react-icons/fi';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 max-w-3xl mx-auto px-4 sm:px-6">
        <h1 className="font-display text-5xl text-gradient mb-6">ABOUT STREAMVERSE</h1>
        <p className="text-muted-foreground leading-relaxed mb-8">
          StreamVerse is a premium streaming discovery platform built for movie lovers. 
          Browse trending movies, TV shows, anime, Bollywood, K-Dramas, and more — all in one beautiful interface.
        </p>

        <div className="grid gap-4">
          {[
            { icon: FiCode, title: 'Tech Stack', desc: 'React + Vite + TailwindCSS + Framer Motion + Lovable Cloud' },
            { icon: FiFilm, title: 'Data Source', desc: 'TMDB (The Movie Database) for metadata, posters, and ratings' },
            { icon: FiGlobe, title: 'Streaming', desc: '8+ embed sources with server switching and proxy support' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card p-6 rounded-xl flex gap-4">
              <Icon className="text-primary flex-shrink-0 mt-1" size={24} />
              <div>
                <h3 className="font-display text-xl text-foreground">{title}</h3>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 glass-card p-6 rounded-xl">
          <h2 className="font-display text-2xl text-foreground mb-3">DISCLAIMER</h2>
          <p className="text-sm text-muted-foreground">This project is for educational purposes only. We do not host any content.</p>
        </div>
      </div>
      <div className="h-20" />
    </div>
  );
}
