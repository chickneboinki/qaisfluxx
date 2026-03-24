import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiUser, FiBell, FiMenu, FiX } from 'react-icons/fi';

export default function Navbar() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
      setSearchOpen(false);
      setQuery('');
    }
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 transition-all duration-300 bg-background/80 backdrop-blur-xl border-b border-border/30">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-3xl tracking-wider text-gradient">STREAMVERSE</span>
        </Link>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
          <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
          <Link to="/movies" className="hover:text-foreground transition-colors">Movies</Link>
          <Link to="/tv" className="hover:text-foreground transition-colors">TV Shows</Link>
          <Link to="/anime" className="hover:text-foreground transition-colors">Anime</Link>
          <Link to="/genre" className="hover:text-foreground transition-colors">Genres</Link>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <AnimatePresence>
            {searchOpen ? (
              <motion.form
                initial={{ width: 0, opacity: 0 }}
                animate={{ width: 250, opacity: 1 }}
                exit={{ width: 0, opacity: 0 }}
                onSubmit={handleSearch}
                className="overflow-hidden"
              >
                <input
                  autoFocus
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search movies, shows..."
                  className="w-full bg-secondary/80 border border-border/50 rounded-md px-3 py-1.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60"
                />
              </motion.form>
            ) : null}
          </AnimatePresence>
          <button onClick={() => setSearchOpen(!searchOpen)} className="p-2 text-muted-foreground hover:text-foreground transition-colors">
            {searchOpen ? <FiX size={18} /> : <FiSearch size={18} />}
          </button>

          <button className="p-2 text-muted-foreground hover:text-foreground transition-colors relative">
            <FiBell size={18} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-primary rounded-full" />
          </button>

          <Link to="/login" className="p-2 text-muted-foreground hover:text-foreground transition-colors">
            <FiUser size={18} />
          </Link>

          {/* Mobile Menu */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 text-muted-foreground">
            {menuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden bg-card/95 backdrop-blur-xl border-b border-border/30"
          >
            <div className="flex flex-col p-4 gap-3 text-sm">
              <Link to="/" onClick={() => setMenuOpen(false)} className="text-muted-foreground hover:text-foreground">Home</Link>
              <Link to="/movies" onClick={() => setMenuOpen(false)} className="text-muted-foreground hover:text-foreground">Movies</Link>
              <Link to="/tv" onClick={() => setMenuOpen(false)} className="text-muted-foreground hover:text-foreground">TV Shows</Link>
              <Link to="/anime" onClick={() => setMenuOpen(false)} className="text-muted-foreground hover:text-foreground">Anime</Link>
              <Link to="/genre" onClick={() => setMenuOpen(false)} className="text-muted-foreground hover:text-foreground">Genres</Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
