import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiChevronLeft, FiMaximize2, FiMinimize2, FiRefreshCw, FiSkipForward, FiSkipBack, FiSettings, FiVolume2, FiVolumeX, FiDownload } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import { STREAMING_SERVERS, DOWNLOAD_PROVIDERS, SERVER_CATEGORIES, type ServerCategory } from '@/lib/tmdb';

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

type PlayerServer = {
  id: string;
  name: string;
  url: (id: number, type?: string, s?: number, e?: number, lang?: string) => string;
};

const ANIME_DUB_SERVERS: readonly PlayerServer[] = [
  {
    id: 'miruro-dub',
    name: '🥇 Miruro (Dub)',
    url: (id, type = 'movie', s, e) => type === 'tv' && s && e
      ? `https://www.miruro.tv/watch?id=${id}&ep=${e}&type=tv&dub=true`
      : `https://www.miruro.tv/watch?id=${id}&type=movie&dub=true`,
  },
  {
    id: 'vidsrccc-dub',
    name: 'VidSrc.cc (Dub)',
    url: (id, type = 'movie', s, e) => type === 'tv' && s && e
      ? `https://vidsrc.cc/v2/embed/tv/${id}/${s}/${e}?autoPlay=true&dub=true`
      : `https://vidsrc.cc/v2/embed/movie/${id}?autoPlay=true&dub=true`,
  },
  {
    id: 'vidlink-dub',
    name: 'VidLink (Dub)',
    url: (id, type = 'movie', s, e) => type === 'tv' && s && e
      ? `https://vidlink.pro/tv/${id}/${s}/${e}?dub=true&autoplay=true&lang=en`
      : `https://vidlink.pro/movie/${id}?dub=true&autoplay=true&lang=en`,
  },
  {
    id: 'anicrush-dub',
    name: 'AniCrush (Dub)',
    url: (id, type = 'movie', s, e) => type === 'tv' && s && e
      ? `https://anicrush.to/embed/tv/${id}/${s}/${e}?audio=dub`
      : `https://anicrush.to/embed/movie/${id}?audio=dub`,
  },
  {
    id: 'aniwatch-dub',
    name: 'AniWatch (Dub)',
    url: (id, type = 'movie', s, e) => type === 'tv' && s && e
      ? `https://aniwatchtv.to/embed/tv/${id}/${s}/${e}?category=dub&autoPlay=1`
      : `https://aniwatchtv.to/embed/movie/${id}?category=dub&autoPlay=1`,
  },
  {
    id: 'autoembed-dub',
    name: 'AutoEmbed (Dub)',
    url: (id, type = 'movie', s, e) => type === 'tv' && s && e
      ? `https://player.autoembed.cc/embed/tv/${id}/${s}/${e}?dub=true&autoplay=true`
      : `https://player.autoembed.cc/embed/movie/${id}?dub=true&autoplay=true`,
  },
  {
    id: 'moviesapi-dub',
    name: 'MoviesAPI (Dub)',
    url: (id, type = 'movie', s, e) => type === 'tv' && s && e
      ? `https://moviesapi.club/tv/${id}-${s}-${e}?dub=1`
      : `https://moviesapi.club/movie/${id}?dub=1`,
  },
  {
    id: 'dropfile-dub',
    name: 'Dropfile (Dub)',
    url: (id, type = 'movie', s, e, lang = 'en') => {
      const caption = encodeURIComponent(lang || 'en');
      return type === 'tv' && s && e
        ? `https://dropfile.cc/player/tv/${id}/${s}/${e}?audio=dub&lang=${caption}`
        : `https://dropfile.cc/player/movie/${id}?audio=dub&lang=${caption}`;
    },
  },
];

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
  const [fakeFullscreen, setFakeFullscreen] = useState(false);
  const [activeServer, setActiveServer] = useState(() => { const v = localStorage.getItem('sv-player-v2') ? localStorage.getItem('sv-preferred-server') : null; localStorage.setItem('sv-player-v2', '1'); return v || STREAMING_SERVERS[0].id; });
  const [theaterMode, setTheaterMode] = useState(false);
  const [season, setSeason] = useState(1);
  const [episode, setEpisode] = useState(1);
  const [showControls, setShowControls] = useState(false);
  const [captionLang, setCaptionLang] = useState(() => localStorage.getItem('sv-caption-lang') || '');
  const [isMuted, setIsMuted] = useState(false);
  const [audioPref, setAudioPref] = useState<'sub' | 'dub'>(() => (localStorage.getItem('sv-audio-pref') as 'sub' | 'dub') || 'sub');
  const [showDownloadProviders, setShowDownloadProviders] = useState(false);
  const [serverCategory, setServerCategory] = useState<ServerCategory | 'all'>(() => (localStorage.getItem('sv-server-category') as ServerCategory | 'all') || 'new');


  // Detect if this is anime content
  const isAnime = detail?.genres?.some(g => ANIME_GENRE_IDS.includes(g.id)) ||
    detail?.genre_ids?.some(gid => ANIME_GENRE_IDS.includes(gid)) ||
    detail?.original_language === 'ja';
  useEffect(() => { localStorage.setItem('sv-preferred-server', activeServer); }, [activeServer]);
  useEffect(() => { localStorage.setItem('sv-server-category', serverCategory); }, [serverCategory]);

  useEffect(() => { localStorage.setItem('sv-preferred-server', activeServer); }, [activeServer]);
  useEffect(() => { localStorage.setItem('sv-caption-lang', captionLang); }, [captionLang]);
  useEffect(() => { localStorage.setItem('sv-audio-pref', audioPref); }, [audioPref]);

  useEffect(() => {
    if (isAnime && audioPref === 'dub' && !ANIME_DUB_SERVERS.some(s => s.id === activeServer)) {
      setActiveServer(ANIME_DUB_SERVERS[0].id);
    }
    if (audioPref === 'sub' && !STREAMING_SERVERS.some(s => s.id === activeServer)) {
      setActiveServer(STREAMING_SERVERS[0].id);
    }
  }, [activeServer, audioPref, isAnime]);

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
    const doc = document as any;
    const isFS = doc.fullscreenElement || doc.webkitFullscreenElement || doc.mozFullScreenElement || doc.msFullscreenElement;

    // Detect iOS — Fullscreen API on arbitrary elements is not supported on iPhone
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;

    if (fakeFullscreen) {
      setFakeFullscreen(false);
      return;
    }

    if (isIOS) {
      // iPhone: use CSS-based fullscreen (fills viewport). User can also rotate device.
      setFakeFullscreen(true);
      return;
    }

    try {
      if (!isFS) {
        if (el.requestFullscreen) await el.requestFullscreen();
        else if ((el as any).webkitRequestFullscreen) (el as any).webkitRequestFullscreen();
        else if ((el as any).mozRequestFullScreen) (el as any).mozRequestFullScreen();
        else if ((el as any).msRequestFullscreen) (el as any).msRequestFullscreen();
        else {
          // Last-ditch: CSS fullscreen
          setFakeFullscreen(true);
        }
      } else {
        if (doc.exitFullscreen) await doc.exitFullscreen();
        else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
        else if (doc.mozCancelFullScreen) doc.mozCancelFullScreen();
        else if (doc.msExitFullscreen) doc.msExitFullscreen();
      }
    } catch (e) {
      console.warn('Fullscreen API failed, using CSS fallback', e);
      setFakeFullscreen(true);
    }
  }, [fakeFullscreen]);

  // Lock body scroll & hide overflow during fake fullscreen
  useEffect(() => {
    if (fakeFullscreen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = prev; };
    }
  }, [fakeFullscreen]);

  // Allow ESC to exit fake fullscreen
  useEffect(() => {
    if (!fakeFullscreen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setFakeFullscreen(false); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fakeFullscreen]);

  const baseServer = STREAMING_SERVERS.find(s => s.id === activeServer) || STREAMING_SERVERS[0];
  const dubServer = isAnime && audioPref === 'dub'
    ? ANIME_DUB_SERVERS.find(s => s.id === activeServer) || ANIME_DUB_SERVERS[0]
    : null;
  const server = dubServer || baseServer;

  const getEmbedUrl = () => {
    if (dubServer) return isTV
      ? dubServer.url(movieId, resolvedType, season, episode, captionLang)
      : dubServer.url(movieId, resolvedType, undefined, undefined, captionLang);

    let url = isTV
      ? baseServer.url(movieId, resolvedType, season, episode)
      : baseServer.url(movieId, resolvedType);
    if (baseServer.id === 'superembed') return url;
    const params = new URLSearchParams();
    if (captionLang) params.set('sub_lang', captionLang);
    params.set('autoplay', '1');
    params.set('auto_play', '1');
    const qs = params.toString();
    url += (url.includes('?') ? '&' : '?') + qs;
    return url;
  };

  const tryNextServer = () => {
    const availableServers = isAnime && audioPref === 'dub' ? ANIME_DUB_SERVERS : STREAMING_SERVERS;
    const idx = availableServers.findIndex(s => s.id === activeServer);
    setActiveServer(availableServers[(idx + 1) % availableServers.length].id);
  };

  const title = detail?.title || detail?.name || 'Loading...';
  const seasons = detail?.number_of_seasons || 1;

  const btnClass = (active: boolean) =>
    `px-3 py-1.5 rounded-lg text-xs border transition-colors ${active ? 'border-primary bg-primary/10 text-foreground font-semibold' : 'border-border/50 bg-secondary/40 text-muted-foreground hover:bg-secondary/60'}`;

  return (
    <div className="min-h-screen bg-background">
      {!theaterMode && !isFullscreen && !fakeFullscreen && <Navbar />}
      <div className={`${theaterMode || isFullscreen || fakeFullscreen ? '' : 'pt-16'} max-w-[1400px] mx-auto px-2 sm:px-4`}>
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

        {!isFullscreen && !fakeFullscreen && (
          <h1 className="font-display text-2xl text-foreground mb-3">
            {title} {isTV && `S${season}E${episode}`}
          </h1>
        )}

        {/* Player */}
        <div
          ref={playerContainerRef}
          className={`relative bg-card overflow-hidden border-border/30 shadow-2xl ${
            fakeFullscreen ? 'fixed inset-0 z-[9999] w-screen h-[100dvh] rounded-none border-none bg-black' :
            isFullscreen ? 'w-screen h-screen rounded-none border-none' :
            theaterMode ? 'h-[85vh] rounded-xl border' : 'aspect-video rounded-xl border'
          }`}
        >
          <iframe
            key={getEmbedUrl()}
            src={getEmbedUrl()}
            title="Video Player"
            allow="fullscreen; autoplay; encrypted-media"
            allowFullScreen
            className="w-full h-full border-none"
          />

          {/* Always-visible exit button for fake fullscreen (iOS) */}
          {fakeFullscreen && (
            <button
              onClick={() => setFakeFullscreen(false)}
              className="absolute top-3 right-3 z-[10000] bg-black/70 text-white rounded-full p-2 backdrop-blur-sm border border-white/20 active:scale-95 transition"
              title="Exit fullscreen"
              aria-label="Exit fullscreen"
            >
              <FiMinimize2 size={20} />
            </button>
          )}
        </div>

        {/* Controls below player */}
        {!isFullscreen && !fakeFullscreen && (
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
              <div className="relative">
                <button onClick={() => setShowDownloadProviders(!showDownloadProviders)} className="server-btn flex items-center gap-1">
                  <FiDownload size={14} /> Download ▾
                </button>
                {showDownloadProviders && (
                  <div className="absolute top-full left-0 mt-1 z-50 bg-card border border-border/50 rounded-lg shadow-xl p-2 min-w-[180px]">
                    {DOWNLOAD_PROVIDERS.map(p => (
                      <a key={p.id} href={p.url(movieId, resolvedType, isTV ? season : undefined, isTV ? episode : undefined)}
                        target="_blank" rel="noopener noreferrer"
                        className="block px-3 py-2 text-sm text-foreground hover:bg-secondary/60 rounded transition-colors">
                        {p.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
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
                    <p className="text-xs text-muted-foreground/60 mt-1">Dub uses anime-specific sources; if one does not load, use Try Next.</p>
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

            {/* Server Switcher — sleek dropdown */}
            <div className="mt-4 p-4 rounded-xl bg-card border border-border/30">
              <div className="flex items-center justify-between gap-3 mb-3 flex-wrap">
                <div className="min-w-0">
                  <h3 className="font-display text-lg text-foreground tracking-wide">SERVER</h3>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">Playing on <span className="text-primary font-semibold">{server.name}</span></p>
                </div>
                <button onClick={tryNextServer} className="flex items-center gap-1.5 text-sm px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/30 text-primary hover:bg-primary/20 transition-colors shrink-0">
                  <FiRefreshCw size={14} /> Try Next
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                {isAnime && audioPref === 'dub' ? (
                  <select
                    value={activeServer}
                    onChange={e => setActiveServer(e.target.value)}
                    className="flex-1 px-3 py-2.5 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary transition-colors"
                  >
                    {ANIME_DUB_SERVERS.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                ) : (
                  <>
                    <select
                      value={serverCategory}
                      onChange={e => setServerCategory(e.target.value as ServerCategory | 'all')}
                      className="sm:w-56 px-3 py-2.5 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary transition-colors"
                    >
                      <option value="all">All categories</option>
                      {SERVER_CATEGORIES.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                    <select
                      value={activeServer}
                      onChange={e => setActiveServer(e.target.value)}
                      className="flex-1 px-3 py-2.5 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary transition-colors"
                    >
                      {(serverCategory === 'all'
                        ? STREAMING_SERVERS
                        : STREAMING_SERVERS.filter(s => s.category === serverCategory)
                      ).map(s => (
                        <option key={s.id} value={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </div>
      <div className="h-20" />
    </div>
  );
}
