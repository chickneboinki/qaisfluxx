import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff } from 'react-icons/fi';
import { FaGoogle, FaGithub } from 'react-icons/fa';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export default function LoginPage() {
  const [isSignup, setIsSignup] = useState(false);
  const [isForgot, setIsForgot] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const { signUp, signIn, signInWithGoogle, signInWithGithub, resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isForgot) {
        const { error } = await resetPassword(email);
        if (error) throw error;
        toast.success('Password reset email sent! Check your inbox.');
        setIsForgot(false);
      } else if (isSignup) {
        const { error } = await signUp(email, password, name);
        if (error) throw error;
        toast.success('Account created! Check your email to verify.');
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
        toast.success('Welcome back!');
        navigate('/');
      }
    } catch (err: any) {
      toast.error(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4 relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(0_85%_55%/0.08),transparent_70%)]" />

      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md relative z-10">
        <Link to="/" className="block text-center mb-8">
          <span className="font-display text-4xl text-gradient">STREAMVERSE</span>
        </Link>

        <div className="glass-card p-8 rounded-2xl">
          <h2 className="font-display text-3xl text-foreground text-center mb-6">
            {isForgot ? 'RESET PASSWORD' : isSignup ? 'CREATE ACCOUNT' : 'WELCOME BACK'}
          </h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && !isForgot && (
              <div className="relative">
                <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Display name"
                  className="w-full pl-10 pr-4 py-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60" />
              </div>
            )}

            <div className="relative">
              <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" required
                className="w-full pl-10 pr-4 py-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60" />
            </div>

            {!isForgot && (
              <div className="relative">
                <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Password" required
                  className="w-full pl-10 pr-12 py-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/60" />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPass ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                </button>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-bold text-lg hover:bg-primary/90 transition-colors disabled:opacity-50">
              {loading ? '...' : isForgot ? 'Send Reset Link' : isSignup ? 'Sign Up' : 'Log In'}
            </button>
          </form>

          {!isForgot && (
            <>
              <div className="flex items-center gap-3 my-6">
                <div className="flex-1 h-px bg-border/50" />
                <span className="text-xs text-muted-foreground">OR</span>
                <div className="flex-1 h-px bg-border/50" />
              </div>

              <div className="flex gap-3">
                <button onClick={() => signInWithGoogle()}
                  className="flex-1 py-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground font-medium flex items-center justify-center gap-2 hover:bg-secondary transition-colors">
                  <FaGoogle /> Google
                </button>
                <button onClick={() => signInWithGithub()}
                  className="flex-1 py-3 rounded-lg bg-secondary/60 border border-border/50 text-foreground font-medium flex items-center justify-center gap-2 hover:bg-secondary transition-colors">
                  <FaGithub /> GitHub
                </button>
              </div>
            </>
          )}

          <div className="mt-6 text-center text-sm text-muted-foreground space-y-2">
            {!isForgot && (
              <button onClick={() => setIsForgot(true)} className="text-primary hover:underline block mx-auto">
                Forgot password?
              </button>
            )}
            <div>
              {isForgot ? (
                <button onClick={() => setIsForgot(false)} className="text-primary hover:underline">← Back to login</button>
              ) : (
                <>
                  {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                  <button onClick={() => setIsSignup(!isSignup)} className="text-primary hover:underline font-medium">
                    {isSignup ? 'Log In' : 'Sign Up'}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
