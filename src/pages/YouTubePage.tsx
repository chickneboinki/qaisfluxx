import { useState, useEffect, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { FiSearch, FiPlay, FiArrowLeft, FiGrid, FiList, FiX, FiEye } from 'react-icons/fi';
import Navbar from '@/components/Navbar';

const YT_API_KEY = 'AIzaSyCerSbtCz-rnqfFe1kp34ZXeDDkWRM93bw';
const YT_API = 'https://www.googleapis.com/youtube/v3';

const TABS = ['Home', 'Trending', 'Music', 'Gaming', 'News', 'Sports', 'Learning', 'Shorts'] as const;

const CATEGORY_IDS: Record<string, string> = {
  Music: '10',
  Gaming: '20',
  News: '25',
  Sports: '17',
  Learning: '27',
};

const YT_PLAYER_HOSTS = ['www.youtube.com', 'www.youtube-nocookie.com'] as const;

const isYouTubePlayerOrigin = (origin: string): boolean =>
  origin.includes('youtube.com') || origin.includes('youtube-nocookie.com');

const getYouTubePlayerEvent = (payload: unknown): string | null => {
  if (!payload) return null;

  if (typeof payload === 'object' && 'event' in payload) {
    return String((payload as { event?: string }).event || '');
  }

  if (typeof payload === 'string') {
    try {
      const parsed = JSON.parse(payload) as { event?: string };
      return parsed?.event || null;
    } catch {
      return null;
    }
  }

  return null;
};

interface VideoItem {
  id: string;
  title: string;
  thumbnail: string;
  channel: string;
  views: string;
  date: string;
  duration: string;
  isShort?: boolean;
  channelThumb?: string;
}

const formatViews = (count: string | number): string => {
  const n = typeof count === 'string' ? parseInt(count, 10) : count;
  if (isNaN(n)) return '';
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B views`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M views`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K views`;
  return `${n} views`;
};

const formatDuration = (iso: string): string => {
  const m = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!m) return '0:00';
  const h = parseInt(m[1] || '0');
  const min = parseInt(m[2] || '0');
  const sec = parseInt(m[3] || '0');
  if (h > 0) return `${h}:${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${min}:${String(sec).padStart(2, '0')}`;
};

const timeAgo = (dateStr: string): string => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins} minutes ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hours ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} weeks ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return `${months} months ago`;
  return `${Math.floor(months / 12)} years ago`;
};

const fetchVideoDetails = async (videoIds: string[]): Promise<Record<string, { views: string; duration: string }>> => {
  if (!videoIds.length) return {};
  const res = await fetch(`${YT_API}/videos?part=statistics,contentDetails&id=${videoIds.join(',')}&key=${YT_API_KEY}`);
  const data = await res.json();
  const map: Record<string, { views: string; duration: string }> = {};
  for (const item of data.items || []) {
    map[item.id] = {
      views: formatViews(item.statistics?.viewCount || '0'),
      duration: formatDuration(item.contentDetails?.duration || ''),
    };
  }
  return map;
};

const useYouTubeVideos = (category: string) => {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      try {
        let url = '';
        if (category === 'Home' || category === 'Trending') {
          url = `${YT_API}/videos?part=snippet&chart=mostPopular&regionCode=US&maxResults=24&key=${YT_API_KEY}`;
          if (category !== 'Home' && CATEGORY_IDS[category]) {
            url += `&videoCategoryId=${CATEGORY_IDS[category]}`;
          }
        } else if (category === 'Shorts') {
          url = `${YT_API}/search?part=snippet&q=%23shorts&type=video&maxResults=24&videoDuration=short&key=${YT_API_KEY}`;
        } else if (CATEGORY_IDS[category]) {
          url = `${YT_API}/videos?part=snippet&chart=mostPopular&regionCode=US&maxResults=24&videoCategoryId=${CATEGORY_IDS[category]}&key=${YT_API_KEY}`;
        } else {
          url = `${YT_API}/search?part=snippet&q=${encodeURIComponent(category)}&type=video&maxResults=24&key=${YT_API_KEY}`;
        }

        const res = await fetch(url);
        const data = await res.json();
        const items = data.items || [];

        const videoIds = items.map((item: any) => typeof item.id === 'string' ? item.id : item.id?.videoId).filter(Boolean);
        const details = await fetchVideoDetails(videoIds);

        const mapped: VideoItem[] = items.map((item: any) => {
          const videoId = typeof item.id === 'string' ? item.id : item.id?.videoId;
          const snippet = item.snippet || {};
          const det = details[videoId] || { views: '', duration: '' };
          return {
            id: videoId || '',
            title: snippet.title || 'Untitled',
            thumbnail: snippet.thumbnails?.maxres?.url || snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || '',
            channel: snippet.channelTitle || '',
            views: det.views,
            date: snippet.publishedAt ? timeAgo(snippet.publishedAt) : '',
            duration: det.duration,
            isShort: category === 'Shorts',
            channelThumb: snippet.thumbnails?.default?.url,
          };
        }).filter((v: VideoItem) => v.id);

        setVideos(mapped);
      } catch (err) {
        console.error('YouTube API error:', err);
        setVideos([]);
      }
      setLoading(false);
    };
    fetchVideos();
  }, [category]);

  return { videos, loading };
};

export default function YouTubePage() {
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState<string>('Home');
  const [playingVideo, setPlayingVideo] = useState<VideoItem | null>(null);
  const [searchResults, setSearchResults] = useState<VideoItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [playerHostIndex, setPlayerHostIndex] = useState(0);
  const [playerState, setPlayerState] = useState<'loading' | 'ready' | 'blocked'>('loading');
  const searchInputRef = useRef<HTMLInputElement>(null);
  const playerReadyRef = useRef(false);

  useEffect(() => {
    if (playingVideo) {
      setPlayerHostIndex(0);
      setPlayerState('loading');
      playerReadyRef.current = false;
    }
  }, [playingVideo?.id]);

  useEffect(() => {
    if (!playingVideo) return;

    setPlayerState('loading');
    playerReadyRef.current = false;

    const onMessage = (event: MessageEvent) => {
      if (!isYouTubePlayerOrigin(event.origin)) return;
      const evt = getYouTubePlayerEvent(event.data);
      if (evt === 'onReady') {
        playerReadyRef.current = true;
        setPlayerState('ready');
      }
    };

    window.addEventListener('message', onMessage);

    const failoverTimer = window.setTimeout(() => {
      if (playerReadyRef.current) return;

      if (playerHostIndex < YT_PLAYER_HOSTS.length - 1) {
        setPlayerHostIndex((prev) => prev + 1);
        return;
      }

      setPlayerState('blocked');
    }, 4500);

    return () => {
      window.removeEventListener('message', onMessage);
      window.clearTimeout(failoverTimer);
    };
  }, [playingVideo?.id, playerHostIndex]);

  const { videos, loading } = useYouTubeVideos(activeTab);

  const handleSearch = useCallback(async () => {
    if (!search.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`${YT_API}/search?part=snippet&q=${encodeURIComponent(search)}&type=video&maxResults=24&key=${YT_API_KEY}`);
      const data = await res.json();
      const items = data.items || [];
      const videoIds = items.map((item: any) => item.id?.videoId).filter(Boolean);
      const details = await fetchVideoDetails(videoIds);

      const mapped: VideoItem[] = items.map((item: any) => {
        const videoId = item.id?.videoId;
        const snippet = item.snippet || {};
        const det = details[videoId] || { views: '', duration: '' };
        return {
          id: videoId || '',
          title: snippet.title || 'Untitled',
          thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.medium?.url || '',
          channel: snippet.channelTitle || '',
          views: det.views,
          date: snippet.publishedAt ? timeAgo(snippet.publishedAt) : '',
          duration: det.duration,
        };
      }).filter((v: VideoItem) => v.id);

      setSearchResults(mapped);
    } catch {
      setSearchResults([]);
    }
    setIsSearching(false);
  }, [search]);

  const displayedVideos = searchResults.length > 0 ? searchResults : videos;

  const VideoCard = ({ video }: { video: VideoItem }) => {
    if (video.isShort) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="group cursor-pointer"
          onClick={() => setPlayingVideo(video)}
        >
          <div className="relative aspect-[9/16] rounded-xl overflow-hidden bg-secondary/40">
            {video.thumbnail ? (
              <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
            ) : (
              <div className="w-full h-full bg-secondary/60 flex items-center justify-center">
                <FiPlay className="text-muted-foreground" size={32} />
              </div>
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
              <FiPlay className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={36} />
            </div>
            <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/90 to-transparent">
              <p className="text-white text-sm font-medium line-clamp-2">{video.title}</p>
              <p className="text-white/60 text-xs mt-1">{video.views}</p>
            </div>
          </div>
        </motion.div>
      );
    }

    if (viewMode === 'list') {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex gap-4 cursor-pointer group p-2 rounded-xl hover:bg-secondary/30 transition-colors"
          onClick={() => setPlayingVideo(video)}
        >
          <div className="relative w-64 flex-shrink-0 aspect-video rounded-xl overflow-hidden bg-secondary/40">
            {video.thumbnail ? (
              <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" loading="lazy" />
            ) : (
              <div className="w-full h-full bg-secondary/60 flex items-center justify-center">
                <FiPlay className="text-muted-foreground" size={24} />
              </div>
            )}
            <span className="absolute bottom-1 right-1 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded">{video.duration}</span>
          </div>
          <div className="flex-1 min-w-0 py-1">
            <h3 className="text-foreground font-medium line-clamp-2 group-hover:text-primary transition-colors">{video.title}</h3>
            <p className="text-sm text-muted-foreground mt-1">{video.channel}</p>
            <p className="text-xs text-muted-foreground">{video.views} · {video.date}</p>
          </div>
        </motion.div>
      );
    }

    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        className="group cursor-pointer"
        onClick={() => setPlayingVideo(video)}
      >
        <div className="relative aspect-video rounded-xl overflow-hidden bg-secondary/40">
          {video.thumbnail ? (
            <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105" loading="lazy" />
          ) : (
            <div className="w-full h-full bg-secondary/60 flex items-center justify-center">
              <FiPlay className="text-muted-foreground" size={28} />
            </div>
          )}
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
            <FiPlay className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" size={40} />
          </div>
          <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-1.5 py-0.5 rounded font-medium">{video.duration}</span>
        </div>
        <div className="flex gap-3 mt-3">
          <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center flex-shrink-0">
            <span className="text-primary font-bold text-sm">{video.channel.charAt(0)}</span>
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-medium text-foreground line-clamp-2 group-hover:text-primary transition-colors">{video.title}</h3>
            <p className="text-xs text-muted-foreground mt-1">{video.channel}</p>
            <p className="text-xs text-muted-foreground">{video.views} · {video.date}</p>
          </div>
        </div>
      </motion.div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-20">
        {/* YouTube Player overlay */}
        {playingVideo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-black flex flex-col"
          >
            <div className="flex items-center gap-3 px-4 py-3 bg-card/90 backdrop-blur border-b border-border/30">
              <button onClick={() => setPlayingVideo(null)} className="text-muted-foreground hover:text-foreground transition-colors">
                <FiArrowLeft size={20} />
              </button>
              <h2 className="text-foreground font-medium text-sm line-clamp-1 flex-1">{playingVideo.title}</h2>
              <span className="text-xs text-muted-foreground">{playingVideo.channel}</span>
            </div>
            <div className="flex-1 flex items-center justify-center bg-black">
              <div className="w-full max-w-6xl aspect-video relative">
                {playerState === 'blocked' ? (
                  <div className="w-full h-full rounded-lg bg-card border border-border flex items-center justify-center p-6 text-center">
                    <div className="space-y-3 max-w-md">
                      <h4 className="text-foreground font-semibold">Embedded playback is blocked on this network</h4>
                      <p className="text-sm text-muted-foreground">Open this video directly in YouTube to watch and sign in there if needed.</p>
                      <a
                        href={`https://m.youtube.com/watch?v=${playingVideo.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
                      >
                        Open in YouTube ↗
                      </a>
                    </div>
                  </div>
                ) : (
                  <>
                    <iframe
                      src={`https://${YT_PLAYER_HOSTS[playerHostIndex]}/embed/${playingVideo.id}?autoplay=1&playsinline=1&rel=0&modestbranding=1&enablejsapi=1&cc_load_policy=1${typeof window !== 'undefined' ? `&origin=${encodeURIComponent(window.location.origin)}` : ''}`}
                      title={playingVideo.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                      allowFullScreen
                      className="w-full h-full border-none rounded-lg"
                    />
                    {playerState === 'loading' && (
                      <div className="absolute inset-0 rounded-lg bg-background/60 backdrop-blur-sm flex items-center justify-center">
                        <p className="text-sm text-foreground">Loading player…</p>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
            <div className="px-4 py-3 bg-card/90 backdrop-blur border-t border-border/30">
              <h3 className="text-foreground font-medium text-base mb-1">{playingVideo.title}</h3>
              <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                <span>{playingVideo.channel}</span>
                <span className="flex items-center gap-1"><FiEye size={14} /> {playingVideo.views}</span>
                <span>{playingVideo.date}</span>
                <button
                  onClick={() => {
                    setPlayerState('loading');
                    playerReadyRef.current = false;
                    setPlayerHostIndex((prev) => (prev + 1) % YT_PLAYER_HOSTS.length);
                  }}
                  className="ml-auto px-3 py-1.5 rounded-full bg-secondary text-foreground text-xs font-medium hover:bg-secondary/80 transition-colors"
                >
                  Try alternate player
                </button>
                <a
                  href={`https://m.youtube.com/watch?v=${playingVideo.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  Open in YouTube ↗
                </a>
              </div>
            </div>
          </motion.div>
        )}

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <h1 className="font-display text-3xl sm:text-4xl text-foreground flex items-center gap-2">
              <span className="text-destructive">▶</span> YouTube
            </h1>
            <div className="ml-auto flex items-center gap-2">
              <button onClick={() => setViewMode('grid')} className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                <FiGrid size={18} />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-primary/20 text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                <FiList size={18} />
              </button>
            </div>
          </div>

          {/* Search */}
          <div className="relative mb-6 flex gap-2">
            <div className="relative flex-1">
              <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                ref={searchInputRef}
                value={search}
                onChange={e => { setSearch(e.target.value); if (!e.target.value) setSearchResults([]); }}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                placeholder="Search YouTube..."
                className="w-full pl-11 pr-10 py-3 rounded-full bg-secondary/60 border border-border/50 text-foreground focus:outline-none focus:border-primary/60 text-sm"
              />
              {search && (
                <button onClick={() => { setSearch(''); setSearchResults([]); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <FiX size={16} />
                </button>
              )}
            </div>
            <button
              onClick={handleSearch}
              className="px-6 py-3 rounded-full bg-secondary/80 border border-border/50 text-foreground hover:bg-secondary transition-colors text-sm font-medium"
            >
              Search
            </button>
          </div>

          {/* Category Tabs */}
          <div className="flex gap-2 mb-6 overflow-x-auto scrollbar-hide pb-1">
            {TABS.map(tab => (
              <button
                key={tab}
                onClick={() => { setActiveTab(tab); setSearchResults([]); setSearch(''); }}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab
                    ? 'bg-foreground text-background'
                    : 'bg-secondary/60 text-muted-foreground hover:bg-secondary hover:text-foreground'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {searchResults.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <p className="text-sm text-muted-foreground">Results for "{search}"</p>
              <button onClick={() => { setSearchResults([]); setSearch(''); }} className="text-xs text-primary hover:underline">Clear</button>
            </div>
          )}

          {/* Loading */}
          {(loading || isSearching) && (
            <div className={activeTab === 'Shorts'
              ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4'
              : viewMode === 'list' ? 'space-y-3'
              : 'grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6'
            }>
              {Array.from({ length: 12 }).map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className={`bg-secondary/40 rounded-xl ${activeTab === 'Shorts' ? 'aspect-[9/16]' : 'aspect-video'}`} />
                  <div className="mt-3 space-y-2">
                    <div className="h-3 bg-secondary/40 rounded w-3/4" />
                    <div className="h-2.5 bg-secondary/40 rounded w-1/2" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Videos */}
          {!loading && !isSearching && (
            <>
              {activeTab === 'Shorts' ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3">
                  {displayedVideos.map(v => <VideoCard key={v.id} video={{ ...v, isShort: true }} />)}
                </div>
              ) : viewMode === 'list' ? (
                <div className="space-y-2">
                  {displayedVideos.map(v => <VideoCard key={v.id} video={v} />)}
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
                  {displayedVideos.map(v => <VideoCard key={v.id} video={v} />)}
                </div>
              )}
            </>
          )}

          {!loading && !isSearching && displayedVideos.length === 0 && (
            <div className="text-center py-20">
              <FiSearch size={48} className="mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No videos found. Try a different search or category.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
