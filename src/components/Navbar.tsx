import { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiUser, FiBell, FiMenu, FiX, FiSettings, FiLogOut, FiMic } from 'react-icons/fi';
import { useAuth } from '@/hooks/useAuth';

export default function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [listening, setListening] = useState(false);
  const recogRef = useRef<any>(null);

  const startVoice = () => {
    const SR: any = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { alert('Voice search is not supported in this browser. Try Chrome.'); return; }
    if (listening) { recogRef.current?.stop(); return; }
    const rec = new SR();
    recogRef.current = rec;
    rec.lang = 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (e: any) => {
      const t = e.results?.[0]?.[0]?.transcript?.trim();
      if (t) { navigate(`/search?q=${encodeURIComponent(t)}`); setQuery(t); setSearchOpen(false); }
    };
    rec.onend = () => setListening(false);
    rec.onerror = () => setListening(false);
    setListening(true);
    rec.start();
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery('');
    }
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/search', label: 'Search' },
    { to: '/category/trending', label: 'Trending' },
    { to: '/category/anime', label: 'Anime' },
    { to: '/genre', label: 'Genres' },
    { to: '/youtube', label: 'YouTube' },
    { to: '/shortdramas', label: 'Short Dramas' },
    { to: '/category/kdrama', label: 'K-Drama' },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-background/40 backdrop-blur-2xl backdrop-saturate-150 border-b border-border/30">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-3xl tracking-wider text-gradient">QAISFLIX</span>
        </Link>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          {navLinks.map(l => (
            <Link key={l.to} to={l.to} className="hover:text-foreground transition-colors">{l.label}</Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <AnimatePresence>
            {searchOpen && (
              <motion.form initial={{ width: 0, opacity: 0 }} animate={{ width: 420, opacity: 1 }} exit={{ width: 0, opacity: 0 }}
                onSubmit={handleSearch} className="overflow-hidden hidden sm:block">
                <div className="relative">
                  <input autoFocus value={query} onChange={e => setQuery(e.target.value)}
                    placeholder="Search movies, shows, anime..."
                    className="w-full glass rounded-full pl-4 pr-10 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60" />
                  <button type="button" onClick={startVoice}
                    className={`absolute right-1.5 top-1/2 -translate-y-1/2 p-1.5 rounded-full transition-colors ${listening ? 'bg-primary text-primary-foreground animate-pulse' : 'text-muted-foreground hover:text-foreground'}`}
                    aria-label="Voice search">
                    <FiMic size={14} />
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>
          <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 text-muted-foreground hover:text-foreground transition-colors">
            {searchOpen ? <FiX size={18} /> : <FiSearch size={18} />}
          </button>

          <Link to="/settings" className="p-2 text-muted-foreground hover:text-foreground transition-colors hidden sm:block">
            <FiSettings size={18} />
          </Link>

          <button className="p-2 text-muted-foreground hover:text-foreground transition-colors relative">
            <FiBell size={18} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
          </button>

          {/* User menu */}
          <div className="relative">
            <button onClick={() => user ? setUserMenuOpen(!userMenuOpen) : navigate('/login')}
              className="p-2 text-muted-foreground hover:text-foreground transition-colors">
              <FiUser size={18} />
            </button>
            <AnimatePresence>
              {userMenuOpen && user && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="absolute right-0 top-12 w-48 glass-card rounded-xl p-2 shadow-xl">
                  <p className="px-3 py-2 text-xs text-muted-foreground truncate">{user.email}</p>
                  <Link to="/profile" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-foreground hover:bg-secondary/60 rounded-lg">Profile</Link>
                  <Link to="/settings" onClick={() => setUserMenuOpen(false)} className="block px-3 py-2 text-sm text-foreground hover:bg-secondary/60 rounded-lg">Settings</Link>
                  <button onClick={() => { signOut(); setUserMenuOpen(false); }}
                    className="w-full text-left px-3 py-2 text-sm text-destructive hover:bg-destructive/10 rounded-lg flex items-center gap-2">
                    <FiLogOut size={14} /> Sign Out
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-muted-foreground">
            {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-card/95 backdrop-blur-xl border-b border-border/30">
            <div className="flex flex-col p-4 gap-3 text-sm">
              {navLinks.map(l => (
                <Link key={l.to} to={l.to} onClick={() => setMenuOpen(false)} className="text-muted-foreground hover:text-foreground">{l.label}</Link>
              ))}
              <Link to="/settings" onClick={() => setMenuOpen(false)} className="text-muted-foreground hover:text-foreground">Settings</Link>
              {user ? (
                <Link to="/profile" onClick={() => setMenuOpen(false)} className="text-muted-foreground hover:text-foreground">Profile</Link>
              ) : (
                <Link to="/login" onClick={() => setMenuOpen(false)} className="text-primary font-medium">Sign In</Link>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
