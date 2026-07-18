import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiX, FiCommand } from 'react-icons/fi';

const SHORTCUTS: { keys: string; label: string }[] = [
  { keys: '?', label: 'Toggle this shortcuts panel' },
  { keys: '/', label: 'Focus search' },
  { keys: 'g h', label: 'Go home' },
  { keys: 'g s', label: 'Go to search' },
  { keys: 'g t', label: 'Trending' },
  { keys: 'g a', label: 'Anime' },
  { keys: 'g y', label: 'YouTube hub' },
  { keys: 'g d', label: 'Short dramas' },
  { keys: 'g ,', label: 'Settings' },
  { keys: 'Esc', label: 'Close overlays' },
];

export default function KeyboardShortcuts() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    let seq: string[] = [];
    let seqTimer: ReturnType<typeof setTimeout>;

    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping = target && (['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) || target.isContentEditable);

      if (e.key === 'Escape') { setOpen(false); return; }
      if (!isTyping && e.key === '?') { e.preventDefault(); setOpen(o => !o); return; }
      if (!isTyping && e.key === '/') { e.preventDefault(); navigate('/search'); return; }
      if (isTyping) return;

      seq.push(e.key.toLowerCase());
      clearTimeout(seqTimer);
      seqTimer = setTimeout(() => { seq = []; }, 900);

      if (seq.length >= 2 && seq[seq.length - 2] === 'g') {
        const k = seq[seq.length - 1];
        const map: Record<string, string> = {
          h: '/', s: '/search', t: '/category/trending', a: '/category/anime',
          y: '/youtube', d: '/shortdramas', ',': '/settings',
        };
        if (map[k]) { navigate(map[k]); seq = []; }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navigate]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setOpen(false)}>
      <div className="glass-strong rounded-3xl p-6 max-w-lg w-full" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <FiCommand className="text-primary" />
            <h2 className="font-display text-2xl text-foreground tracking-wider">KEYBOARD SHORTCUTS</h2>
          </div>
          <button onClick={() => setOpen(false)} className="p-2 text-muted-foreground hover:text-foreground"><FiX /></button>
        </div>
        <ul className="space-y-2 max-h-[60vh] overflow-y-auto scrollbar-hide">
          {SHORTCUTS.map(s => (
            <li key={s.keys} className="flex items-center justify-between px-3 py-2 rounded-xl bg-secondary/40 border border-border/30">
              <span className="text-sm text-foreground">{s.label}</span>
              <kbd className="font-mono text-xs px-2 py-1 rounded-md bg-background/60 border border-border/50 text-primary">{s.keys}</kbd>
            </li>
          ))}
        </ul>
        <p className="text-xs text-muted-foreground mt-4 text-center">Press <kbd className="font-mono">?</kbd> anytime to reopen</p>
      </div>
    </div>
  );
}
