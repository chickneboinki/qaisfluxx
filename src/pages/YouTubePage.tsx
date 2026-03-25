import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FiSearch, FiPlay, FiArrowLeft, FiTrendingUp, FiClock, FiThumbsUp, FiGrid, FiList, FiX, FiMaximize2, FiChevronDown } from 'react-icons/fi';
import Navbar from '@/components/Navbar';

const TMDB_KEY = '0ea74aa80d71c4dc484c0a58f26ea7b8';

// Categories for browsing
const TABS = ['Home', 'Trending', 'Music', 'Gaming', 'News', 'Sports', 'Learning', 'Shorts'] as const;

interface VideoItem {
  id: string;
  title: string;
  thumbnail: string;
  channel: string;
  views: string;
  date: string;
  duration: string;
  isShort?: boolean;
}

// Generate mock videos with real-looking data
const generateMockVideos = (category: string, count: number): VideoItem[] => {
  const channels = ['MrBeast', 'PewDiePie', 'T-Series', 'Cocomelon', 'SET India', 'Like Nastya', 'Kids Diana Show', 'Vlad and Niki', 'Mark Rober', 'Veritasium', 'Kurzgesagt', 'Corridor Crew', 'Linus Tech Tips', 'MKBHD', 'Dude Perfect'];
  const viewCounts = ['1.2M views', '458K views', '3.4M views', '892K views', '12M views', '234K views', '5.6M views', '78K views', '2.1M views', '1.8M views'];
  const dates = ['2 hours ago', '5 hours ago', '1 day ago', '3 days ago', '1 week ago', '2 weeks ago', '1 month ago', '3 months ago'];
  const durations = ['3:42', '12:08', '8:15', '22:33', '15:01', '6:47', '45:20', '1:02:15', '18:30', '10:44'];

  const titles: Record<string, string[]> = {
    Home: ['I Built 100 Houses and Gave Them Away', 'Why This Changes Everything', 'The Most Incredible Thing I\'ve Ever Seen', 'Nobody Expected This to Happen', 'I Tried the World\'s Hardest Challenge', 'This Took 1000 Hours to Make', 'We Need to Talk About This', 'The Truth About Modern Technology', 'How I Made $1M in 30 Days', 'You Won\'t Believe What Happened'],
    Trending: ['Breaking: Major Event Changes Everything', 'Everyone is Talking About This', 'This Just Went Viral', 'The Internet Can\'t Stop Watching This', 'Trending #1 Right Now'],
    Music: ['Official Music Video (4K)', 'Live Performance at Madison Square Garden', 'Acoustic Version - Studio Session', 'Behind The Scenes of the Music Video', 'Concert Vlog - World Tour 2025'],
    Gaming: ['I Speedran This in Under 5 Minutes', 'New Game Just Dropped and It\'s INSANE', 'Pro Player Reacts to Amateur Gameplay', 'This Mod Changes Everything', 'First Look at the New Update'],
    News: ['Breaking News: Latest Updates', 'What You Need to Know Today', 'Analysis: What This Means For You', 'Exclusive Interview with World Leaders', 'Report: New Findings Revealed'],
    Sports: ['INCREDIBLE Last Second Play!', 'Top 10 Plays of the Week', 'Post Game Interview - Championship', 'Training Day with Professional Athletes', 'Breaking Records: Historic Achievement'],
    Learning: ['How Quantum Computers Actually Work', 'The History You Were Never Taught', 'Why This Math Problem Took 400 Years to Solve', 'The Science of Everyday Life', 'What They Don\'t Teach You in School'],
    Shorts: ['Wait for it... 😱', 'POV: When you finally get it', 'This is actually genius 🔥', 'Nobody asked but here you go', 'Life hack you NEED to know'],
  };

  return Array.from({ length: count }, (_, i) => ({
    id: `mock-${category}-${i}-${Date.now()}`,
    title: titles[category]?.[i % titles[category].length] || `Amazing ${category} Video #${i + 1}`,
    thumbnail: `https://image.tmdb.org/t/p/w500/placeholder.jpg`,
    channel: channels[i % channels.length],
    views: viewCounts[i % viewCounts.length],
    date: dates[i % dates.length],
    duration: category === 'Shorts' ? '0:' + (15 + (i * 7) % 45) : durations[i % durations.length],
    isShort: category === 'Shorts',
  }));
};

// Fetch real movie data from TMDB to use as video thumbnails
const useTMDBAsVideos = (category: string) => {
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchVideos = async () => {
      setLoading(true);
      try {
        const endpoints: Record<string, string> = {
          Home: `/trending/all/day`,
          Trending: `/trending/all/week`,
          Music: `/discover/movie?with_genres=10402`,
          Gaming: `/discover/movie?with_keywords=4565`,
          News: `/discover/movie?with_genres=99`,
          Sports: `/discover/movie?with_keywords=6075`,
          Learning: `/discover/movie?with_genres=99&sort_by=vote_average.desc&vote_count.gte=100`,
          Shorts: `/trending/movie/day`,
        };
        const endpoint = endpoints[category] || endpoints.Home;
        const sep = endpoint.includes('?') ? '&' : '?';
        const res = await fetch(`https://api.themoviedb.org/3${endpoint}${sep}api_key=${TMDB_KEY}&language=en-US&page=1`);
        const data = await res.json();
        const results = data.results || [];

        const channels = ['MrBeast', 'PewDiePie', 'Veritasium', 'Kurzgesagt', 'Mark Rober', 'MKBHD', 'Linus Tech Tips', 'Corridor Crew', 'Dude Perfect', 'T-Series'];
        const viewCounts = ['1.2M views', '458K views', '3.4M views', '892K views', '12M views', '5.6M views', '2.1M views', '1.8M views', '78K views', '234K views'];
        const dates = ['2 hours ago', '5 hours ago', '1 day ago', '3 days ago', '1 week ago', '2 weeks ago'];
        const durations = ['3:42', '12:08', '8:15', '22:33', '15:01', '6:47', '45:20', '18:30', '10:44', '25:11'];

        const mapped: VideoItem[] = results.map((item: any, i: number) => ({
          id: `tmdb-${item.id}`,
          title: item.title || item.name || 'Untitled Video',
          thumbnail: item.backdrop_path
            ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}`
            : item.poster_path
              ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
              : '',
          channel: channels[i % channels.length],
          views: viewCounts[i % viewCounts.length],
          date: dates[i % dates.length],
          duration: category === 'Shorts' ? '0:' + (15 + (i * 7) % 45) : durations[i % durations.length],
          isShort: category === 'Shorts',
        }));
        setVideos(mapped.length > 0 ? mapped : generateMockVideos(category, 20));
      } catch {
        setVideos(generateMockVideos(category, 20));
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
  const searchInputRef = useRef<HTMLInputElement>(null);

  const { videos, loading } = useTMDBAsVideos(activeTab);

  const handleSearch = useCallback(async () => {
    if (!search.trim()) return;
    setIsSearching(true);
    try {
      const res = await fetch(`https://api.themoviedb.org/3/search/multi?api_key=${TMDB_KEY}&query=${encodeURIComponent(search)}&language=en-US&page=1`);
      const data = await res.json();
      const results = data.results || [];
      const channels = ['MrBeast', 'Veritasium', 'MKBHD', 'Kurzgesagt', 'Mark Rober', 'Corridor Crew'];
      const mapped: VideoItem[] = results.map((item: any, i: number) => ({
        id: `search-${item.id}`,
        title: item.title || item.name || 'Untitled',
        thumbnail: item.backdrop_path
          ? `https://image.tmdb.org/t/p/w780${item.backdrop_path}`
          : item.poster_path
            ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
            : '',
        channel: channels[i % channels.length],
        views: `${Math.floor(Math.random() * 10) + 1}.${Math.floor(Math.random() * 9)}M views`,
        date: `${Math.floor(Math.random() * 30) + 1} days ago`,
        duration: `${Math.floor(Math.random() * 30) + 3}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
      }));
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
        {/* Player overlay */}
        <AnimatePresence>
          {playingVideo && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/95 flex flex-col"
            >
              <div className="flex items-center gap-3 px-4 py-3 bg-card/80 backdrop-blur">
                <button onClick={() => setPlayingVideo(null)} className="text-muted-foreground hover:text-foreground transition-colors">
                  <FiArrowLeft size={20} />
                </button>
                <h2 className="text-foreground font-medium text-sm line-clamp-1 flex-1">{playingVideo.title}</h2>
                <span className="text-xs text-muted-foreground">{playingVideo.channel}</span>
              </div>
              <div className="flex-1 flex items-center justify-center p-4">
                <div className="w-full max-w-5xl aspect-video bg-card rounded-xl overflow-hidden border border-border/30 flex items-center justify-center">
                  <div className="text-center p-8">
                    <FiPlay size={64} className="text-primary mx-auto mb-4" />
                    <h3 className="text-xl font-display text-foreground mb-2">{playingVideo.title}</h3>
                    <p className="text-muted-foreground text-sm mb-4">by {playingVideo.channel} · {playingVideo.views}</p>
                    <p className="text-xs text-muted-foreground max-w-md mx-auto">
                      To play real YouTube videos, add a YouTube Data API v3 key. Videos will play directly in the embedded player.
                    </p>
                  </div>
                </div>
              </div>
              <div className="px-4 py-3 bg-card/80 backdrop-blur">
                <div className="flex items-center gap-4">
                  <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
                    <FiThumbsUp size={16} /> Like
                  </button>
                  <span className="text-xs text-muted-foreground">{playingVideo.views} · {playingVideo.date}</span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          {/* Header */}
          <div className="flex items-center gap-4 mb-6">
            <h1 className="font-display text-3xl sm:text-4xl text-foreground flex items-center gap-2">
              <span className="text-primary">▶</span> YOUTUBE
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
                placeholder="Search videos..."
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

          {/* Search results label */}
          {searchResults.length > 0 && (
            <div className="flex items-center gap-2 mb-4">
              <p className="text-sm text-muted-foreground">Search results for "{search}"</p>
              <button onClick={() => { setSearchResults([]); setSearch(''); }} className="text-xs text-primary hover:underline">Clear</button>
            </div>
          )}

          {/* Loading skeleton */}
          {(loading || isSearching) && (
            <div className={activeTab === 'Shorts'
              ? 'grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4'
              : viewMode === 'list'
                ? 'space-y-3'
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

          {/* Video Grid */}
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
              <p className="text-muted-foreground">No videos found.</p>
            </div>
          )}

          {/* YouTube API notice */}
          <div className="mt-12 mb-8 p-4 rounded-xl bg-secondary/30 border border-border/30 text-center">
            <p className="text-xs text-muted-foreground">
              Currently showing content powered by TMDB. Add a <span className="text-primary font-medium">YouTube Data API v3</span> key to enable real YouTube video search, playback, and Shorts.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
