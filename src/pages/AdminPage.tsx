import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUsers, FiFilm, FiServer, FiMessageSquare, FiTrash2, FiPlus } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const ADMIN_EMAILS = [
  'qbirch@dcawildcats.org',
  'cweekly@dcawildcats.org',
  ...(import.meta.env.VITE_ADMIN_EMAIL ? [import.meta.env.VITE_ADMIN_EMAIL] : []),
];

const isAdmin = (email?: string) => !!email && ADMIN_EMAILS.some(e => e.toLowerCase() === email.toLowerCase());

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ watchlist: 0, history: 0, reviews: 0, requests: 0 });
  const [announcements, setAnnouncements] = useState<{ id: string; message: string; active: boolean }[]>([]);
  const [newAnnouncement, setNewAnnouncement] = useState('');
  const [reviews, setReviews] = useState<{ id: string; review_text: string; rating: number | null; tmdb_id: number }[]>([]);
  const [staffPick, setStaffPick] = useState({ tmdb_id: '', title: '', note: '' });

  useEffect(() => {
    if (!authLoading && (!user || !isAdmin(user.email))) {
      navigate('/');
      toast.error('Admin access denied');
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user || !isAdmin(user.email)) return;
    Promise.all([
      supabase.from('watchlist').select('id', { count: 'exact', head: true }),
      supabase.from('watch_history').select('id', { count: 'exact', head: true }),
      supabase.from('reviews').select('id', { count: 'exact', head: true }),
      supabase.from('movie_requests').select('id', { count: 'exact', head: true }),
    ]).then(([w, h, r, req]) => {
      setStats({
        watchlist: w.count || 0,
        history: h.count || 0,
        reviews: r.count || 0,
        requests: req.count || 0,
      });
    });

    supabase.from('announcements').select('*').order('created_at', { ascending: false }).then(({ data }) => {
      if (data) setAnnouncements(data);
    });

    supabase.from('reviews').select('*').order('created_at', { ascending: false }).limit(20).then(({ data }) => {
      if (data) setReviews(data as any);
    });
  }, [user]);

  const addAnnouncement = async () => {
    if (!newAnnouncement.trim()) return;
    const { error } = await supabase.from('announcements').insert({ message: newAnnouncement, active: true });
    if (error) toast.error(error.message);
    else {
      toast.success('Announcement posted');
      setNewAnnouncement('');
      const { data } = await supabase.from('announcements').select('*').order('created_at', { ascending: false });
      if (data) setAnnouncements(data);
    }
  };

  const deleteReview = async (id: string) => {
    const { error } = await supabase.from('reviews').delete().eq('id', id);
    if (error) toast.error(error.message);
    else {
      toast.success('Review deleted');
      setReviews(prev => prev.filter(r => r.id !== id));
    }
  };

  const addStaffPick = async () => {
    const tmdbId = parseInt(staffPick.tmdb_id);
    if (!tmdbId) return toast.error('Enter a valid TMDB ID');
    const { error } = await supabase.from('staff_picks').insert({
      tmdb_id: tmdbId,
      title: staffPick.title || null,
      note: staffPick.note || null,
      added_by: user?.email || 'admin',
    });
    if (error) toast.error(error.message);
    else {
      toast.success('Staff pick added');
      setStaffPick({ tmdb_id: '', title: '', note: '' });
    }
  };

  if (authLoading || !user || user.email !== ADMIN_EMAIL) {
    return <div className="min-h-screen bg-background"><Navbar /></div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 max-w-5xl mx-auto px-4 sm:px-6">
        <h1 className="font-display text-4xl text-foreground mb-8">ADMIN DASHBOARD</h1>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { icon: FiFilm, label: 'Watchlist Items', value: stats.watchlist },
            { icon: FiServer, label: 'Watch History', value: stats.history },
            { icon: FiMessageSquare, label: 'Reviews', value: stats.reviews },
            { icon: FiUsers, label: 'Requests', value: stats.requests },
          ].map(({ icon: Icon, label, value }) => (
            <motion.div key={label} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className="glass-card p-4 rounded-xl text-center">
              <Icon className="mx-auto text-primary mb-2" size={24} />
              <p className="font-display text-3xl text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground">{label}</p>
            </motion.div>
          ))}
        </div>

        {/* Announcements */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 rounded-xl mb-8">
          <h2 className="font-display text-xl text-foreground mb-4">📢 Announcements</h2>
          <div className="flex gap-2 mb-4">
            <input value={newAnnouncement} onChange={e => setNewAnnouncement(e.target.value)}
              placeholder="New announcement..."
              className="flex-1 px-3 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none focus:border-primary/60" />
            <button onClick={addAnnouncement} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium flex items-center gap-1">
              <FiPlus size={14} /> Post
            </button>
          </div>
          <div className="space-y-2 max-h-40 overflow-y-auto">
            {announcements.map(a => (
              <div key={a.id} className="flex items-center justify-between p-2 rounded-lg bg-secondary/30">
                <span className="text-sm text-foreground">{a.message}</span>
                <span className={`text-xs px-2 py-0.5 rounded ${a.active ? 'bg-emerald-500/20 text-emerald-400' : 'bg-muted text-muted-foreground'}`}>
                  {a.active ? 'Active' : 'Inactive'}
                </span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Staff Picks */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 rounded-xl mb-8">
          <h2 className="font-display text-xl text-foreground mb-4">⭐ Add Staff Pick</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input value={staffPick.tmdb_id} onChange={e => setStaffPick(p => ({ ...p, tmdb_id: e.target.value }))}
              placeholder="TMDB ID"
              className="px-3 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none" />
            <input value={staffPick.title} onChange={e => setStaffPick(p => ({ ...p, title: e.target.value }))}
              placeholder="Title (optional)"
              className="px-3 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none" />
            <input value={staffPick.note} onChange={e => setStaffPick(p => ({ ...p, note: e.target.value }))}
              placeholder="Note (optional)"
              className="px-3 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground text-sm focus:outline-none" />
          </div>
          <button onClick={addStaffPick} className="mt-3 px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium">
            Add Staff Pick
          </button>
        </motion.div>

        {/* Reviews Moderation */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-card p-6 rounded-xl mb-8">
          <h2 className="font-display text-xl text-foreground mb-4">🗑️ Review Moderation</h2>
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {reviews.map(r => (
              <div key={r.id} className="flex items-start justify-between p-3 rounded-lg bg-secondary/30 gap-3">
                <div className="flex-1">
                  <p className="text-sm text-foreground">{r.review_text || 'No text'}</p>
                  <p className="text-xs text-muted-foreground mt-1">TMDB: {r.tmdb_id} | Rating: {r.rating ?? 'N/A'}</p>
                </div>
                <button onClick={() => deleteReview(r.id)} className="text-destructive hover:text-destructive/80 p-1">
                  <FiTrash2 size={16} />
                </button>
              </div>
            ))}
            {reviews.length === 0 && <p className="text-sm text-muted-foreground">No reviews to moderate.</p>}
          </div>
        </motion.div>
      </div>
      <div className="h-20" />
    </div>
  );
}
