import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiMoon, FiSun, FiMonitor, FiDownload, FiTrash2, FiShield, FiGrid, FiList, FiColumns } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { useWatchHistory } from '@/hooks/useWatchHistory';
import { toast } from 'sonner';

const THEMES = [
  { id: 'dark', name: 'Dark', icon: FiMoon },
  { id: 'light', name: 'Light', icon: FiSun },
  { id: 'amoled', name: 'AMOLED Black', icon: FiMonitor },
];

const ACCENTS = [
  { name: 'Red', value: '0 85% 55%' },
  { name: 'Blue', value: '217 91% 60%' },
  { name: 'Purple', value: '270 70% 60%' },
  { name: 'Green', value: '142 71% 45%' },
  { name: 'Orange', value: '25 95% 53%' },
  { name: 'Pink', value: '330 80% 60%' },
];

const LAYOUTS = [
  { id: 'rows', name: 'Rows', icon: FiList, desc: 'Horizontal scrolling rows (Netflix style)' },
  { id: 'grid', name: 'Grid', icon: FiGrid, desc: 'Grid view with cards' },
  { id: 'compact', name: 'Compact', icon: FiColumns, desc: 'Compact cards with smaller posters' },
];

const PROXY_PRESETS = [
  { id: 'none', name: 'No Proxy', url: '' },
  { id: 'corsproxy', name: 'corsproxy.io', url: 'https://corsproxy.io/?' },
  { id: 'allorigins', name: 'AllOrigins', url: 'https://api.allorigins.win/raw?url=' },
  { id: 'custom', name: 'Custom', url: '' },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const { clear: clearHistory } = useWatchHistory();
  const [theme, setTheme] = useState(() => localStorage.getItem('sv-theme') || 'dark');
  const [accent, setAccent] = useState(() => localStorage.getItem('sv-accent') || '0 85% 55%');
  const [layout, setLayout] = useState(() => localStorage.getItem('sv-layout') || 'rows');
  const [autoplayTrailer, setAutoplayTrailer] = useState(() => localStorage.getItem('sv-autoplay-trailer') !== 'false');
  const [autoplayNext, setAutoplayNext] = useState(() => localStorage.getItem('sv-autoplay-next') !== 'false');
  const [defaultServer, setDefaultServer] = useState(() => localStorage.getItem('sv-preferred-server') || 'vidsrc');
  const [defaultCaptions, setDefaultCaptions] = useState(() => localStorage.getItem('sv-caption-lang') || '');
  const [defaultSpeed, setDefaultSpeed] = useState(() => localStorage.getItem('sv-playback-speed') || '1');
  const [proxyPreset, setProxyPreset] = useState(() => localStorage.getItem('sv-proxy-preset') || 'none');
  const [customProxy, setCustomProxy] = useState(() => localStorage.getItem('sv-proxy') || '');

  useEffect(() => {
    localStorage.setItem('sv-theme', theme);
    localStorage.setItem('sv-accent', accent);
    localStorage.setItem('sv-layout', layout);
    localStorage.setItem('sv-autoplay-trailer', String(autoplayTrailer));
    localStorage.setItem('sv-autoplay-next', String(autoplayNext));
    localStorage.setItem('sv-preferred-server', defaultServer);
    localStorage.setItem('sv-caption-lang', defaultCaptions);
    localStorage.setItem('sv-playback-speed', defaultSpeed);
    localStorage.setItem('sv-proxy-preset', proxyPreset);
    document.documentElement.style.setProperty('--primary', accent);
    document.documentElement.style.setProperty('--ring', accent);
  }, [theme, accent, layout, autoplayTrailer, autoplayNext, defaultServer, defaultCaptions, defaultSpeed, proxyPreset]);

  const handleProxyChange = (preset: string) => {
    setProxyPreset(preset);
    const found = PROXY_PRESETS.find(p => p.id === preset);
    if (found && found.id !== 'custom') {
      setCustomProxy(found.url);
      localStorage.setItem('sv-proxy', found.url);
    }
  };

  const saveCustomProxy = () => {
    localStorage.setItem('sv-proxy', customProxy);
    toast.success('Proxy URL saved');
  };

  const testProxy = async () => {
    if (!customProxy && proxyPreset === 'none') {
      toast.info('No proxy configured');
      return;
    }
    const proxyUrl = customProxy || PROXY_PRESETS.find(p => p.id === proxyPreset)?.url || '';
    try {
      const testUrl = `${proxyUrl}${encodeURIComponent('https://httpbin.org/get')}`;
      const res = await fetch(testUrl, { method: 'HEAD', signal: AbortSignal.timeout(5000) });
      if (res.ok) toast.success('Proxy is working!');
      else toast.error(`Proxy returned ${res.status}`);
    } catch {
      toast.error('Proxy connection failed. Try a different one.');
    }
  };

  const exportData = () => {
    const data = {
      theme, accent, layout, autoplayTrailer, autoplayNext, defaultServer, proxyPreset,
      captions: defaultCaptions, speed: defaultSpeed,
      watchlist: JSON.parse(localStorage.getItem('sv-watchlist') || '[]'),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'streamverse-data.json'; a.click();
    URL.revokeObjectURL(url);
    toast.success('Data exported');
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 max-w-3xl mx-auto px-4 sm:px-6">
        <h1 className="font-display text-4xl text-foreground mb-8">SETTINGS</h1>

        <div className="space-y-8">
          {/* Theme */}
          <Section title="Appearance">
            <label className="text-sm text-muted-foreground mb-2 block">Theme</label>
            <div className="flex gap-2">
              {THEMES.map(t => (
                <button key={t.id} onClick={() => setTheme(t.id)}
                  className={`flex-1 py-3 rounded-lg border flex items-center justify-center gap-2 text-sm font-medium transition-colors ${theme === t.id ? 'border-primary bg-primary/10 text-foreground' : 'border-border/50 bg-secondary/40 text-muted-foreground hover:bg-secondary'}`}>
                  <t.icon size={16} /> {t.name}
                </button>
              ))}
            </div>

            <label className="text-sm text-muted-foreground mt-4 mb-2 block">Accent Color</label>
            <div className="flex gap-2">
              {ACCENTS.map(a => (
                <button key={a.name} onClick={() => setAccent(a.value)} title={a.name}
                  className={`w-10 h-10 rounded-full border-2 transition-transform ${accent === a.value ? 'border-foreground scale-110' : 'border-transparent'}`}
                  style={{ background: `hsl(${a.value})` }} />
              ))}
            </div>
          </Section>

          {/* Layout */}
          <Section title="Layout">
            <label className="text-sm text-muted-foreground mb-2 block">Homepage Layout</label>
            <div className="grid grid-cols-3 gap-2">
              {LAYOUTS.map(l => (
                <button key={l.id} onClick={() => setLayout(l.id)}
                  className={`py-4 px-3 rounded-lg border flex flex-col items-center gap-2 text-sm font-medium transition-colors ${layout === l.id ? 'border-primary bg-primary/10 text-foreground' : 'border-border/50 bg-secondary/40 text-muted-foreground hover:bg-secondary'}`}>
                  <l.icon size={20} />
                  <span>{l.name}</span>
                  <span className="text-xs text-muted-foreground text-center">{l.desc}</span>
                </button>
              ))}
            </div>
          </Section>

          {/* Playback */}
          <Section title="Playback">
            <Toggle label="Autoplay trailers" value={autoplayTrailer} onChange={setAutoplayTrailer} />
            <Toggle label="Autoplay next episode" value={autoplayNext} onChange={setAutoplayNext} />

            <label className="text-sm text-muted-foreground mt-4 mb-1 block">Default Server</label>
            <select value={defaultServer} onChange={e => setDefaultServer(e.target.value)}
              className="w-full py-2 px-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground focus:outline-none">
              <option value="vidsrc">VidSrc</option>
              <option value="vidsrc2">VidSrc2</option>
              <option value="superembed">SuperEmbed</option>
              <option value="smashy">SmashyStream</option>
              <option value="embedsu">EmbedSu</option>
              <option value="nontongo">NontonGo</option>
              <option value="autoembed">AutoEmbed</option>
              <option value="moviesapi">MoviesAPI</option>
            </select>

            <label className="text-sm text-muted-foreground mt-4 mb-1 block">Default Caption Language</label>
            <select value={defaultCaptions} onChange={e => setDefaultCaptions(e.target.value)}
              className="w-full py-2 px-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground focus:outline-none">
              <option value="">Off</option>
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="pt">Portuguese</option>
              <option value="ar">Arabic</option>
              <option value="hi">Hindi</option>
              <option value="ja">Japanese</option>
              <option value="ko">Korean</option>
              <option value="zh">Chinese</option>
            </select>

            <label className="text-sm text-muted-foreground mt-4 mb-1 block">Default Playback Speed</label>
            <select value={defaultSpeed} onChange={e => setDefaultSpeed(e.target.value)}
              className="w-full py-2 px-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground focus:outline-none">
              <option value="0.25">0.25x</option>
              <option value="0.5">0.5x</option>
              <option value="0.75">0.75x</option>
              <option value="1">1x (Normal)</option>
              <option value="1.25">1.25x</option>
              <option value="1.5">1.5x</option>
              <option value="1.75">1.75x</option>
              <option value="2">2x</option>
            </select>
          </Section>

          {/* Proxy */}
          <Section title="Proxy & Network">
            <div className="p-3 rounded-lg bg-primary/5 border border-primary/20 mb-4">
              <div className="flex items-center gap-2 text-sm text-primary"><FiShield /> <span className="font-medium">VPN Tip</span></div>
              <p className="text-xs text-muted-foreground mt-1">For best results on restricted networks, use a VPN. The proxy wraps embed URLs to bypass CORS restrictions.</p>
            </div>
            <label className="text-sm text-muted-foreground mb-2 block">Proxy Preset</label>
            <div className="flex gap-2 flex-wrap">
              {PROXY_PRESETS.map(p => (
                <button key={p.id} onClick={() => handleProxyChange(p.id)}
                  className={`px-4 py-2 rounded-lg text-sm border transition-colors ${proxyPreset === p.id ? 'border-primary bg-primary/10 text-foreground' : 'border-border/50 bg-secondary/40 text-muted-foreground'}`}>
                  {p.name}
                </button>
              ))}
            </div>
            {proxyPreset === 'custom' && (
              <div className="flex gap-2 mt-3">
                <input value={customProxy} onChange={e => setCustomProxy(e.target.value)} placeholder="https://your-proxy.com/?"
                  className="flex-1 px-3 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary/60" />
                <button onClick={saveCustomProxy} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">Save</button>
              </div>
            )}
            <button onClick={testProxy} className="mt-3 px-4 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm font-medium hover:bg-secondary transition-colors">
              🔌 Test Proxy Connection
            </button>
            {(proxyPreset !== 'none' || customProxy) && (
              <p className="text-xs text-muted-foreground/60 mt-2">
                Active proxy: <code className="text-primary/80">{customProxy || PROXY_PRESETS.find(p => p.id === proxyPreset)?.url || 'none'}</code>
              </p>
            )}
          </Section>

          {/* Data */}
          <Section title="Data & Privacy">
            <div className="space-y-3">
              <button onClick={() => { clearHistory.mutate(); toast.success('History cleared'); }}
                className="w-full py-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm font-medium flex items-center justify-center gap-2 hover:bg-secondary">
                <FiTrash2 /> Clear Watch History
              </button>
              <button onClick={() => { localStorage.removeItem('sv-search-history'); toast.success('Search history cleared'); }}
                className="w-full py-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm font-medium flex items-center justify-center gap-2 hover:bg-secondary">
                <FiTrash2 /> Clear Search History
              </button>
              <button onClick={exportData}
                className="w-full py-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm font-medium flex items-center justify-center gap-2 hover:bg-secondary">
                <FiDownload /> Export My Data
              </button>
            </div>
          </Section>
        </div>

        <div className="h-20" />
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 rounded-xl">
      <h2 className="font-display text-xl text-foreground mb-4">{title}</h2>
      {children}
    </motion.div>
  );
}

function Toggle({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-foreground">{label}</span>
      <button onClick={() => onChange(!value)}
        className={`w-11 h-6 rounded-full transition-colors relative ${value ? 'bg-primary' : 'bg-secondary'}`}>
        <span className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${value ? 'left-[22px]' : 'left-0.5'}`} />
      </button>
    </div>
  );
}
