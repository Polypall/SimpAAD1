
import React, { useState } from 'react';
import { AuthMode, User } from '../types';
import { LogIn, UserPlus, KeyRound, ArrowLeft, Eye, EyeOff } from 'lucide-react';
import { supabase } from '../services/supabase';

interface AuthFormProps {
  onAuthSuccess: (user: User) => void;
}

export const AuthForm: React.FC<AuthFormProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === 'forgot-password') {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setMessage('Password reset link sent! Check your email inbox.');
        setLoading(false);
        return;
      }

      if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
        if (data.user && !data.session) {
          setMessage('Account created! Check your email to confirm your address.');
        } else if (data.user) {
          onAuthSuccess({ id: data.user.id, email: data.user.email! });
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        onAuthSuccess({ id: data.user.id, email: data.user.email! });
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchMode = (next: AuthMode) => {
    setMode(next);
    setError(null);
    setMessage(null);
  };

  return (
    <div className="w-full max-w-md p-8 rounded-2xl bg-glass border border-white/20 shadow-2xl backdrop-blur-xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-indigo-500 bg-clip-text text-transparent mb-2">
          SimpAAD
        </h1>
        <p className="text-slate-400 text-sm">
          {mode === 'login' ? 'Welcome back, designer' :
           mode === 'signup' ? 'Start your CAD journey' :
           'Recover your account'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-900/50 border border-slate-700 focus:border-blue-500 outline-none transition-colors text-white placeholder:text-slate-600"
            placeholder="name@example.com"
            required
            autoComplete="email"
          />
        </div>

        {mode !== 'forgot-password' && (
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 pr-12 rounded-xl bg-slate-900/50 border border-slate-700 focus:border-blue-500 outline-none transition-colors text-white placeholder:text-slate-600"
                placeholder="••••••••"
                required
                minLength={mode === 'signup' ? 6 : undefined}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {mode === 'signup' && (
              <p className="text-[10px] text-slate-500 mt-1">Minimum 6 characters</p>
            )}
          </div>
        )}

        {error && (
          <div className="p-3 rounded-lg bg-red-500/20 text-red-400 text-sm border border-red-500/50">
            {error}
          </div>
        )}
        {message && (
          <div className="p-3 rounded-lg bg-green-500/20 text-green-400 text-sm border border-green-500/50">
            {message}
          </div>
        )}

        <button
          disabled={loading}
          type="submit"
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Processing...
            </span>
          ) : (
            <>
              {mode === 'login' ? <LogIn className="w-5 h-5" /> :
               mode === 'signup' ? <UserPlus className="w-5 h-5" /> :
               <KeyRound className="w-5 h-5" />}
              {mode === 'login' ? 'Sign In' : mode === 'signup' ? 'Create Account' : 'Send Reset Link'}
            </>
          )}
        </button>
      </form>

      <div className="mt-6 flex flex-col gap-3 text-center">
        {mode === 'login' ? (
          <>
            <button onClick={() => switchMode('signup')} className="text-sm text-blue-400 hover:text-blue-300 transition-colors">
              Don't have an account? <span className="font-semibold">Sign up</span>
            </button>
            <button onClick={() => switchMode('forgot-password')} className="text-sm text-slate-400 hover:text-white transition-colors">
              Forgot your password?
            </button>
          </>
        ) : (
          <button onClick={() => switchMode('login')} className="text-sm text-slate-400 hover:text-white flex items-center justify-center gap-1 transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Sign In
          </button>
        )}
      </div>
    </div>
  );
};
