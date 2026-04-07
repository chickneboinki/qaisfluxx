// WatchPage - streaming player
import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiChevronLeft, FiMaximize2, FiMinimize2, FiRefreshCw, FiSkipForward, FiSkipBack, FiSettings, FiVolume2, FiVolumeX } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import { STREAMING_SERVERS } from '@/lib/tmdb';
import { useMovieDetail, useTVDetail } from '@/hooks/useTMDB';
import { useAuth } from '@/hooks/useAuth';
import { useWatchHistory } from '@/hooks/useWatchHistory';

const CAPTION_LANGUAGES = [
  { code: '', label: 'Off' },
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Spanish' },
  { code: 'fr', label: 'French' },
  { code: 'de', label: 'German' },
  { code: 'pt', label: 'Portuguese' },
  { code: 'ar', label: 'Arabic' },
  { code: 'hi', label: 'Hindi' },
  { code: 'ja', label: 'Japanese' },
  { code: 'ko', label: 'Korean' },
  { code: 'zh', label: 'Chinese' },
];

const ANIME_GENRE_IDS = [16];

export default function WatchPage() {
  const { type, id } = useParams<{ type: string; id: string }>();
  const movieId = Number(id) || 0;
  const routeIsTV = type === 'tv';

  const movieQuery = useMovieDetail(movieId);
  const tvQuery = useTVDetail(movieId);
  const preferredDetail = routeIsTV ? tvQuery.data : movieQuery.data;
  const fallbackDetail = routeIsTV ? movieQuery.data : tvQuery.data;
  const detail = preferredDetail || fallbackDetail;
  const resolvedType = preferredDetail
    ? (routeIsTV ? 'tv' : 'movie')
    : fallbackDetail
      ? (routeIsTV ? 'movie' : 'tv')
      : (routeIsTV ? 'tv' : 'movie');
  const isTV = resolvedType === 'tv';

  const { user } = useAuth();
  const { record } = useWatchHistory();

  const playerContainerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeServer, setActiveServer] = useState(() => localStorage.getItem('sv-preferred-server') || STREAMING_SERVERS[0].id);
  const [theaterMode, setTheaterMode] = useState(false);
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const [showControls, setShowControls] = useState(false);
  const [captionLang, setCaptionLang] = useState(() => localStorage.getItem('sv-caption-lang') || '');
  const [isMuted, setIsMuted] = useState(false);
  const [audioPref, setAudioPref] = useState<'sub' | 'dub'>(() => (localStorage.getItem('sv-audio-pref') as 'sub' | 'dub') || 'sub');
  const [playerUnlocked, setPlayerUnlocked] = useState(false);
  const [hasUnlockedOnce, setHasUnlockedOnce] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const clickCountRef = useRef(0);

  // === LAYER 1: Override window.open on parent to block popups from iframe ===
  useEffect(() => {
    const originalOpen = window.open;
    window.open = function (...args: Parameters<typeof window.open>) {
      console.warn('[Qaisflix] Blocked popup:', args[0]);
      return null;
    };

    // Block beforeunload hijacking
    const blockUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };

    // Block click events that bubble up from iframe area trying to navigate
    const blockNavClicks = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === 'A' && target.getAttribute('target') === '_blank') {
        e.preventDefault();
        e.stopPropagation();
        console.warn('[Qaisflix] Blocked navigation link');
      }
    };

    window.addEventListener('beforeunload', blockUnload);
    document.addEventListener('click', blockNavClicks, true);

    return () => {
      window.open = originalOpen;
      window.removeEventListener('beforeunload', blockUnload);
      document.removeEventListener('click', blockNavClicks, true);
    };
  }, []);

  // === LAYER 2: Re-enable guard when iframe steals focus (ad click detected) ===
  useEffect(() => {
    if (!playerUnlocked) return;

    const handleBlur = () => {
      setTimeout(() => {
        if (document.activeElement?.tagName === 'IFRAME') {
          clickCountRef.current += 1;
          if (clickCountRef.current >= 1) {
            setPlayerUnlocked(false);
            clickCountRef.current = 0;
            console.warn('[Qaisflix] Re-enabled player guard after suspicious iframe focus');
          }
        }
      }, 100);
    };

    window.addEventListener('blur', handleBlur);
    return () => window.removeEventListener('blur', handleBlur);
  }, [playerUnlocked]);

  // === LAYER 2b: Re-enable guard when tab loses visibility (new tab opened by ad) ===
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && playerUnlocked) {
        setPlayerUnlocked(false);
        console.warn('[Qaisflix] Re-enabled guard: tab lost visibility');
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [playerUnlocked]);

  // === LAYER 2c: Re-enable guard when window regains focus ===
  useEffect(() => {
    if (!hasUnlockedOnce) return;
    const handleFocus = () => {
      if (playerUnlocked) {
        setPlayerUnlocked(false);
        console.warn('[Qaisflix] Re-enabled guard on window focus');
      }
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [playerUnlocked, hasUnlockedOnce]);

  // Reset guard when server/episode changes
  useEffect(() => {
    setPlayerUnlocked(false);
    setHasUnlockedOnce(false);
    clickCountRef.current = 0;
  }, [activeServer, season, episode]);

  // Detect if this is anime content
  const isAnime = detail?.genres?.some(g => ANIME_GENRE_IDS.includes(g.id)) ||
    detail?.genre_ids?.some(gid => ANIME_GENRE_IDS.includes(gid)) ||
    detail?.original_language === 'ja';

  useEffect(() => { localStorage.setItem('sv-preferred-server', activeServer); }, [activeServer]);
  useEffect(() => { localStorage.setItem('sv-caption-lang', captionLang); }, [captionLang]);
  useEffect(() => { localStorage.setItem('sv-audio-pref', audioPref); }, [audioPref]);

  // Listen for fullscreen changes (cross-browser)
  useEffect(() => {
    const handler = () => {
      const doc = document as any;
      setIsFullscreen(!!(doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement));
    };
    document.addEventListener('fullscreenchange', handler);
    document.addEventListener('webkitfullscreenchange', handler);
    document.addEventListener('mozfullscreenchange', handler);
    return () => {
      document.removeEventListener('fullscreenchange', handler);
      document.removeEventListener('webkitfullscreenchange', handler);
      document.removeEventListener('mozfullscreenchange', handler);
    };
  }, []);

  // Record watch history
  useEffect(() => {
    if (user && detail) {
      record.mutate({
        tmdb_id: movieId,
        media_type: resolvedType,
        title: detail.title || detail.name,
        poster_path: detail.poster_path || undefined,
        season: isTV ? season : undefined,
        episode: isTV ? episode : undefined,
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId, activeServer, resolvedType]);

  const toggleFullscreen = useCallback(async () => {
    const el = playerContainerRef.current;
    if (!el) return;
    try {
      const doc = document as any;
      const isFS = doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement;
      if (!isFS) {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if ((el as any).webkitRequestFullscreen) (el as any).webkitRequestFullscreen();
        else if ((el as any).webkitEnterFullscreen) (el as any).webkitEnterFullscreen();
        else if ((el as any).mozRequestFullScreen) (el as any).mozRequestFullScreen();
        else if ((el as any).msRequestFullscreen) (el as any).msRequestFullscreen();
        else {
          // iOS fallback: try the iframe directly
          const iframe = el.querySelector('iframe');
          if (iframe && (iframe as any).webkitEnterFullscreen) {
            (iframe as any).webkitEnterFullscreen();
          }
        }
      } else {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
        else if (doc.mozCancelFullScreen) doc.mozCancelFullScreen();
        else if (doc.msExitFullscreen) doc.msExitFullscreen();
      }
    } catch (e) {
      console.warn('Fullscreen not supported', e);
    }
  }, []);

  const server = STREAMING_SERVERS.find(s => s.id === activeServer) || STREAMING_SERVERS[0];

  const getEmbedUrl = () => {
    let url = isTV
      ? server.url(movieId, resolvedType, season, episode)
      : server.url(movieId, resolvedType);
    const params = new URLSearchParams();

    if (captionLang) {
      params.set('sub_lang', captionLang);
    }
    if (isAnime && audioPref === 'dub') {
      params.set('audio', 'eng');
    }
    // Always add autoplay so the movie starts immediately
    params.set('autoplay', '1');
    params.set('auto_play', '1');
    const qs = params.toString();
    url += (url.includes('?') ? '&' : '?') + qs;
    return url;
  };


  const tryNextServer = () => {
    const idx = STREAMING_SERVERS.findIndex(s => s.id === activeServer);
    setActiveServer(STREAMING_SERVERS[(idx + 1) % STREAMING_SERVERS.length].id);
  };

  const title = detail?.title || detail?.name || 'Loading...';
  const seasons = detail?.number_of_seasons || 1;

  const btnClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-xs border transition-colors ${active ? 'border-primary bg-primary/10 text-foreground font-semibold' : 'border-border/50 bg-secondary/40 text-muted-foreground hover:bg-secondary/60'}`;

  return (
    <div className="min-h-screen bg-background">
      {!theaterMode && !isFullscreen && <Navbar />}
      <div className={`${theaterMode || isFullscreen ? '' : 'pt-16'} max-w-[1400px] mx-auto px-2 sm:px-4`}>
        {!isFullscreen && (
          <div className="flex items-center gap-3 py-3">
            <Link to={`/${resolvedType}/${movieId}`} className="text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 text-sm">
              <FiChevronLeft /> Back to details
            </Link>
            <span className="text-xs text-muted-foreground ml-auto">
              Now watching on: <span className="text-primary font-semibold">{server.name}</span>
            </span>
          </div>
        )}

        {!isFullscreen && (
          <h1 className="font-display text-2xl text-foreground mb-3">
            {title} {isTV && `S${season}E${episode}`}
          </h1>
        )}

        {/* Player */}
        <div
          ref={playerContainerRef}
          className={`relative bg-card rounded-xl overflow-hidden border border-border/30 shadow-2xl ${
            isFullscreen ? 'w-screen h-screen rounded-none border-none' :
            theaterMode ? 'h-[85vh]' : 'aspect-video'
          }`}
        >
          <iframe
            key={getEmbedUrl()}
            src={getEmbedUrl()}
            ref={iframeRef}
            title="Video Player"
            allow="fullscreen; autoplay; encrypted-media"
            allowFullScreen
            referrerPolicy="no-referrer"
            className="w-full h-full border-none"
          />

          {/* LAYER 3: Click-through guard overlay */}
          {!playerUnlocked && (
            <button
              type="button"
              onClick={() => { setPlayerUnlocked(true); setHasUnlockedOnce(true); }}
              className={`absolute inset-0 z-10 flex items-center justify-center transition-all ${
                hasUnlockedOnce
                  ? 'bg-black/10'
                  : 'bg-black/30 backdrop-blur-[2px]'
              } text-foreground`}
              aria-label="Enable player interaction"
            >
              {hasUnlockedOnce ? (
                <span className="rounded-full bg-card/70 p-3 shadow-md">
                  <span className="text-xl">▶️</span>
                </span>
              ) : (
                <span className="rounded-xl border border-border/60 bg-card/90 px-5 py-3 text-center text-sm font-medium shadow-lg flex flex-col items-center gap-1">
                  <span className="text-base">▶️ Tap to play</span>
                  <span className="text-xs text-muted-foreground">This protects you from popup ads</span>
                </span>
              )}
            </button>
          )}

          {/* Overlay controls bar at bottom of player */}
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-3 flex items-center gap-2 opacity-0 hover:opacity-100 transition-opacity duration-300">
            <button onClick={() => setIsMuted(!isMuted)} className="text-white hover:text-primary transition-colors" title={isMuted ? 'Unmute' : 'Mute'}>
              {isMuted ? <FiVolumeX size={20} /> : <FiVolume2 size={20} />}
            </button>

            {isAnime && (
              <div className="flex items-center gap-1 ml-2">
                <button onClick={() => setAudioPref('sub')} className={`px-2 py-0.5 rounded text-xs font-bold transition-colors ${audioPref === 'sub' ? 'bg-primary text-primary-foreground' : 'bg-white/20 text-white hover:bg-white/30'}`}>
                  SUB
                </button>
                <button onClick={() => setAudioPref('dub')} className={`px-2 py-0.5 rounded text-xs font-bold transition-colors ${audioPref === 'dub' ? 'bg-primary text-primary-foreground' : 'bg-white/20 text-white hover:bg-white/30'}`}>
                  DUB
                </button>
              </div>
            )}

            <div className="ml-auto flex items-center gap-2">
              {isTV && (
                <>
                  <button onClick={() => setEpisode(Math.max(1, episode - 1))} className="text-white hover:text-primary transition-colors" title="Previous episode">
                    <FiSkipBack size={18} />
                  </button>
                  <button onClick={() => setEpisode(episode + 1)} className="text-white hover:text-primary transition-colors" title="Next episode">
                    <FiSkipForward size={18} />
                  </button>
                </>
              )}
              <button onClick={() => setTheaterMode(!theaterMode)} className="text-white hover:text-primary transition-colors" title={theaterMode ? 'Exit Theater' : 'Theater Mode'}>
                <FiMaximize2 size={18} />
              </button>
              <button onClick={toggleFullscreen} className="text-white hover:text-primary transition-colors" title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
                {isFullscreen ? <FiMinimize2 size={20} /> : <FiMaximize2 size={20} />}
              </button>
            </div>
          </div>
        </div>

        {/* Controls below player */}
        {!isFullscreen && (
          <>
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <button onClick={() => setTheaterMode(!theaterMode)} className="server-btn flex items-center gap-1">
                <FiMaximize2 size={14} /> {theaterMode ? 'Exit Theater' : 'Theater'}
              </button>
              <button onClick={toggleFullscreen} className="server-btn flex items-center gap-1">
                <FiMaximize2 size={14} /> Fullscreen
              </button>
              <button onClick={() => setIsMuted(!isMuted)} className="server-btn flex items-center gap-1">
                {isMuted ? <FiVolumeX size={14} /> : <FiVolume2 size={14} />} {isMuted ? 'Unmute' : 'Mute'}
              </button>
              {isTV && (
                <>
                  <button onClick={() => setEpisode(Math.max(1, episode - 1))} className="server-btn flex items-center gap-1"><FiSkipBack size={14} /> Prev</button>
                  <button onClick={() => setEpisode(episode + 1)} className="server-btn flex items-center gap-1"><FiSkipForward size={14} /> Next</button>
                </>
              )}
              <button onClick={() => { setPlayerUnlocked(false); }} className="server-btn flex items-center gap-1 text-primary">
                🛡️ Re-enable Shield
              </button>
              <button onClick={() => setShowControls(!showControls)} className="server-btn flex items-center gap-1 ml-auto">
                <FiSettings size={14} /> Player Settings
              </button>
            </div>

            {/* Player Settings Panel */}
            {showControls && (
              <div className="mt-3 p-4 rounded-xl bg-card border border-border/30 space-y-4">
                <h3 className="font-display text-lg text-foreground">PLAYER SETTINGS</h3>

                {/* Sub / Dub for Anime */}
                {isAnime && (
                  <div>
                    <label className="text-sm text-muted-foreground mb-1 block">Audio Track (Anime)</label>
                    <div className="flex gap-2">
                      <button onClick={() => setAudioPref('sub')} className={btnClass(audioPref === 'sub')}>
                        🇯🇵 SUB (Japanese + Subtitles)
                      </button>
                      <button onClick={() => setAudioPref('dub')} className={btnClass(audioPref === 'dub')}>
                        🇺🇸 DUB (English Dubbed)
                      </button>
                    </div>
                    <p className="text-xs text-muted-foreground/60 mt-1">Audio track availability depends on the streaming server.</p>
                  </div>
                )}

                <div>
                  <label className="text-sm text-muted-foreground mb-1 block">Subtitle / Caption Language</label>
                  <div className="flex flex-wrap gap-1.5">
                    {CAPTION_LANGUAGES.map(lang => (
                      <button key={lang.code} onClick={() => setCaptionLang(lang.code)} className={btnClass(captionLang === lang.code)}>
                        {lang.label}
                      </button>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground/60 mt-1">Caption availability depends on the streaming server.</p>
                </div>
              </div>
            )}

            {/* Season/Episode selector for TV */}
            {isTV && (
              <div className="flex gap-3 mt-4">
                <select value={season} onChange={e => { setSeason(Number(e.target.value)); setEpisode(1); }}
                  className="px-3 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none">
                  {Array.from({ length: seasons }, (_, i) => (
                    <option key={i + 1} value={i + 1}>Season {i + 1}</option>
                  ))}
                </select>
                <select value={episode} onChange={e => setEpisode(Number(e.target.value))}
                  className="px-3 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none">
                  {Array.from({ length: 24 }, (_, i) => (
                    <option key={i + 1} value={i + 1}>Episode {i + 1}</option>
                  ))}
                </select>
              </div>
            )}

            {/* Server Switcher */}
            <div className="mt-4 p-4 rounded-xl bg-card border border-border/30">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-display text-lg text-foreground tracking-wide">SERVER SELECT</h3>
                <button onClick={tryNextServer} className="flex items-center gap-1 text-sm text-primary hover:text-primary/80 transition-colors">
                  <FiRefreshCw size={14} /> Try Next
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {STREAMING_SERVERS.map(s => (
                  <button key={s.id} onClick={() => setActiveServer(s.id)} className={btnClass(activeServer === s.id)}>
                    <span className={`inline-block w-2 h-2 rounded-full mr-1.5 ${activeServer === s.id ? 'bg-emerald-400' : 'bg-muted-foreground/40'}`} />
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
      <div className="h-20" />
    </div>
  );
}
