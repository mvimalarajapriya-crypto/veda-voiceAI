import React, { useState, useMemo } from 'react';
import { supabase } from '../services/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { SpinnerIcon } from '../components/icons';

export const AuthPage: React.FC = () => {
  const { signInAsGuest } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const branding = useMemo(() => {
    const hostname = window.location.hostname;
    if (hostname.startsWith('scribe')) {
      return { title: 'VEDA SCRIBE', subtitle: 'CLINICAL INTELLIGENCE' };
    } else if (hostname.startsWith('vedax')) {
      return { title: 'VEDA X', subtitle: 'DIAGNOSTIC REASONING' };
    }
    return { title: 'VEDA Studio', subtitle: 'INTELLIGENT VOICE MODEL' };
  }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: email.split('@')[0],
            },
          },
        });
        if (error) throw error;
        setMessage('Registration successful! Please check your email for a confirmation link.');
      }
    } catch (error: unknown) {
      const err = error as { error_description?: string; message?: string };
      setError(err.error_description || err.message || 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    setError(null);
    setGuestLoading(true);
    signInAsGuest();
    setGuestLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen font-sans text-studio-text-primary bg-studio-base antialiased animate-fade-in relative studio-noise">
      <div className="absolute inset-0 z-0 studio-grid-bg opacity-40" aria-hidden />

      <div className="w-full max-w-sm mx-auto p-8 studio-glass border border-studio-divider rounded-studio-card shadow-studio-card relative z-10 transition-all duration-500">
        <div className="flex items-center space-x-3 mb-8 justify-center">
          <div className="p-2.5 rounded-studio-card bg-studio-elevated border border-studio-divider shadow-studio-card">
            <img src="https://raw.githubusercontent.com/akashmanjunath2505/public/main/favicon.png" alt="VEDA Logo" className="w-7 h-7" />
          </div>
          <div className="text-left">
            <h1 className="text-xl font-bold text-studio-text-primary tracking-tight">{branding.title}</h1>
            <p className="text-[10px] uppercase tracking-widest text-studio-text-secondary font-bold">{branding.subtitle}</p>
          </div>
        </div>

        <h2 className="text-2xl font-bold text-center mb-8 tracking-tight text-studio-text-primary">
          {isLogin ? 'Welcome Back' : 'Get Started'}
        </h2>

        <form onSubmit={handleAuth} className="space-y-4">
          <div className="space-y-1">
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-5 py-3.5 bg-studio-elevated border border-studio-divider rounded-xl focus:outline-none focus:border-studio-saffron/50 focus:ring-1 focus:ring-studio-saffron/20 placeholder-studio-text-secondary/50 text-studio-text-primary"
              required
            />
          </div>
          <div className="space-y-1">
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-5 py-3.5 bg-studio-elevated border border-studio-divider rounded-xl focus:outline-none focus:border-studio-saffron/50 focus:ring-1 focus:ring-studio-saffron/20 placeholder-studio-text-secondary/50 text-studio-text-primary"
              required
            />
          </div>
          <button
            type="submit"
            disabled={loading || guestLoading}
            className="w-full py-4 font-bold text-white bg-studio-saffron rounded-studio-card hover:opacity-90 active:scale-[0.98] disabled:opacity-50 transition-all shadow-studio-glow-saffron"
          >
            {loading ? <SpinnerIcon className="w-5 h-5 mx-auto" /> : isLogin ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={handleGuestLogin}
            disabled={loading || guestLoading}
            className="text-sm font-medium text-studio-text-secondary hover:text-studio-saffron transition-colors disabled:opacity-50"
          >
            {guestLoading ? <SpinnerIcon className="w-4 h-4 inline-block animate-spin mr-1.5 align-middle" /> : null}
            Continue as guest
          </button>
          <p className="text-[10px] text-studio-text-secondary mt-1">Try the app without an account. Data is temporary.</p>
        </div>

        <div className="text-center mt-8">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs font-bold text-studio-saffron hover:opacity-90 transition-opacity uppercase tracking-widest"
          >
            {isLogin ? 'New to Veda? Sign Up' : 'Have an account? Sign In'}
          </button>
        </div>

        {(error || message) && (
          <div
            className={`mt-6 p-4 rounded-studio-card text-xs font-medium text-center animate-slide-up ${
              error
                ? 'bg-studio-red/10 text-studio-red border border-studio-red/20'
                : 'bg-studio-green/10 text-studio-green border border-studio-green/20'
            }`}
          >
            {error || message}
          </div>
        )}
      </div>

      <p className="mt-8 text-[10px] text-studio-text-secondary font-bold uppercase tracking-[0.2em] opacity-40 relative z-10">
        Intelligent Voice Model
      </p>
    </div>
  );
};
