import { NavLink, useLocation } from 'react-router-dom';
import { FiHome, FiRadio, FiFilm, FiMonitor, FiStar, FiBookmark } from 'react-icons/fi';

const tabs = [
  { to: '/', icon: FiHome, label: 'Home', match: (p: string) => p === '/' },
  { to: '/shortdramas', icon: FiRadio, label: 'Shorts', match: (p: string) => p.startsWith('/shortdrama') },
  { to: '/category/movies', icon: FiFilm, label: 'Movies', match: (p: string) => p.startsWith('/category/movies') },
  { to: '/category/tv', icon: FiMonitor, label: 'TV', match: (p: string) => p.startsWith('/category/tv') },
  { to: '/category/anime', icon: FiStar, label: 'Anime', match: (p: string) => p.startsWith('/category/anime') },
  { to: '/profile', icon: FiBookmark, label: 'Saved', match: (p: string) => p.startsWith('/profile') },
];

export default function MobileTabBar() {
  const { pathname } = useLocation();
  return (
    <div className="md:hidden fixed bottom-0 left-0 right-0 z-40 pointer-events-none">
      <div className="pointer-events-auto mx-3 mb-3 rounded-full glass-strong px-2 py-1.5 flex items-center justify-between">
        {tabs.map(t => {
          const active = t.match(pathname);
          const Icon = t.icon;
          return (
            <NavLink
              key={t.to}
              to={t.to}
              aria-label={t.label}
              className={`flex-1 flex items-center justify-center h-11 rounded-full transition-colors ${
                active ? 'bg-foreground/10 text-foreground' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Icon size={20} />
            </NavLink>
          );
        })}
      </div>
    </div>
  );
}
