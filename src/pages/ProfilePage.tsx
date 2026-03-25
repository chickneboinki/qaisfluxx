import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUser, FiEdit2, FiSave, FiLogOut, FiTrash2, FiFilm, FiHeart, FiClock } from 'react-icons/fi';
import Navbar from '@/components/Navbar';
import { useAuth } from '@/hooks/useAuth';
import { useWatchlist } from '@/hooks/useWatchlist';
import { useWatchHistory } from '@/hooks/useWatchHistory';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export default function ProfilePage() {
  const { user, signOut, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const { data: watchlist } = useWatchlist();
  const { data: history } = useWatchHistory();
  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [bio, setBio] = useState('');

  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (user) {
      supabase.from('profiles').select('*').eq('id', user.id).single().then(({ data }) => {
        if (data) {
          setDisplayName(data.display_name || '');
          setBio(data.bio || '');
        }
      });
    }
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    const { error } = await supabase.from('profiles').update({ display_name: displayName, bio }).eq('id', user.id);
    if (error) toast.error(error.message);
    else { toast.success('Profile updated!'); setEditing(false); }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
    toast.success('Signed out');
  };

  if (authLoading || !user) return <div className="min-h-screen bg-background"><Navbar /><div className="pt-24 flex justify-center"><div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div></div>;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 max-w-4xl mx-auto px-4 sm:px-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="glass-card p-8 rounded-2xl mb-8">
            <div className="flex items-start gap-6">
              <div className="w-24 h-24 rounded-full bg-primary/20 flex items-center justify-center text-primary border-2 border-primary/40">
                <FiUser size={40} />
              </div>
              <div className="flex-1">
                {editing ? (
                  <div className="space-y-3">
                    <input value={displayName} onChange={e => setDisplayName(e.target.value)} placeholder="Display name"
                      className="w-full px-4 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground focus:outline-none focus:border-primary/60" />
                    <textarea value={bio} onChange={e => setBio(e.target.value)} placeholder="Bio" rows={3}
                      className="w-full px-4 py-2 rounded-lg bg-secondary/60 border border-border/50 text-foreground focus:outline-none focus:border-primary/60 resize-none" />
                    <div className="flex gap-2">
                      <button onClick={handleSave} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground font-medium flex items-center gap-2 hover:bg-primary/90"><FiSave /> Save</button>
                      <button onClick={() => setEditing(false)} className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground">Cancel</button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3">
                      <h1 className="font-display text-3xl text-foreground">{displayName || user.email}</h1>
                      <button onClick={() => setEditing(true)} className="text-muted-foreground hover:text-foreground"><FiEdit2 /></button>
                    </div>
                    <p className="text-muted-foreground text-sm mt-1">{user.email}</p>
                    {bio && <p className="text-muted-foreground mt-2">{bio}</p>}
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            {[
              { icon: FiFilm, label: 'Watchlist', value: watchlist?.length || 0 },
              { icon: FiClock, label: 'Watched', value: history?.length || 0 },
              { icon: FiHeart, label: 'Hours', value: Math.round((history?.length || 0) * 1.5) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="glass-card p-4 rounded-xl text-center">
                <Icon className="mx-auto text-primary mb-2" size={24} />
                <p className="font-display text-2xl text-foreground">{value}</p>
                <p className="text-xs text-muted-foreground">{label}</p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="space-y-3">
            <button onClick={handleSignOut} className="w-full py-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground font-medium flex items-center justify-center gap-2 hover:bg-secondary transition-colors">
              <FiLogOut /> Sign Out
            </button>
            <button onClick={async () => { if (confirm('Delete your account? This cannot be undone.')) { toast.error('Contact support to delete account'); } }}
              className="w-full py-3 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive font-medium flex items-center justify-center gap-2 hover:bg-destructive/20 transition-colors">
              <FiTrash2 /> Delete Account
            </button>
          </div>
        </motion.div>
      </div>
      <div className="h-20" />
    </div>
  );
}
