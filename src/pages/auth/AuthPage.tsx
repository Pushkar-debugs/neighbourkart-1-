import React, { useState } from 'react';
import { supabase, isSupabaseConfigured, saveSupabaseCredentials, supabaseUrl, supabaseCredSource } from '../../lib/supabase';
import { Mail, Lock, User as UserIcon, Building2, Eye, EyeOff, Sparkles, Database, ArrowRight, ShieldCheck, CheckCircle } from 'lucide-react';
import { motion } from 'motion/react';

interface AuthPageProps {
  onAuthSuccess: (user: any) => void;
  onSkipAuth: () => void;
}

export default function AuthPage({ onAuthSuccess, onSkipAuth }: AuthPageProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [society, setSociety] = useState('Suncity Heights, Sector 56');
  const [avatar, setAvatar] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Connection settings
  const [showSetupSupabase, setShowSetupSupabase] = useState(!isSupabaseConfigured);
  const [dbUrl, setDbUrl] = useState(supabaseUrl || '');
  const [dbAnonKey, setDbAnonKey] = useState('');
  const [setupSuccess, setSetupSuccess] = useState(false);

  // Loading & error states
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);
    setLoading(true);

    if (!isSupabaseConfigured) {
      // Local Auth simulation since Supabase is not configured
      setTimeout(() => {
        setLoading(false);
        const simulatedUser = {
          id: isSignUp ? `user-${Date.now()}` : 'user-me',
          name: isSignUp ? name || 'New Neighbor' : 'Sejal Rai',
          avatar: avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
          distanceKm: 0,
          rating: 4.8,
          trustScore: 92,
          isVerified: true,
          society: isSignUp ? society : 'Suncity Heights, Sector 56',
          joinedDate: 'Jul 2026',
          rewardPoints: 200,
          badges: ['Verified Resident', 'Green Neighbor']
        };
        onAuthSuccess(simulatedUser);
      }, 1000);
      return;
    }

    try {
      if (isSignUp) {
        // Sign Up with real Supabase Auth
        const { data, error: signUpErr } = await supabase!.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name || 'New Neighbor',
              society: society || 'Suncity Heights',
              avatar_url: avatar || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150'
            }
          }
        });

        if (signUpErr) throw signUpErr;

        if (data?.user) {
          setSuccessMsg('Account created successfully! Check your email to verify, or click sign-in.');
          setIsSignUp(false);
        }
      } else {
        // Sign In with real Supabase Auth
        const { data, error: signInErr } = await supabase!.auth.signInWithPassword({
          email,
          password,
        });

        if (signInErr) throw signInErr;

        if (data?.user) {
          const profileUser = {
            id: data.user.id,
            name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'Neighbor',
            avatar: data.user.user_metadata?.avatar_url || 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
            distanceKm: 0,
            rating: 5.0,
            trustScore: 95,
            isVerified: true,
            society: data.user.user_metadata?.society || 'Suncity Heights',
            joinedDate: new Date(data.user.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
            rewardPoints: 300,
            badges: ['Verified Resident']
          };
          onAuthSuccess(profileUser);
        }
      }
    } catch (err: any) {
      let msg = err.message || 'Authentication failed. Please check your credentials.';
      const stringifiedErr = String(err).toLowerCase() + ' ' + String(err.message || '').toLowerCase();
      
      if (stringifiedErr.includes('fetch') || stringifiedErr.includes('network') || stringifiedErr.includes('failed to fetch')) {
        msg = 'Connection to Supabase failed (NetworkError). This usually happens when the provided Supabase URL is paused, deleted, or incorrect. Please verify the URL or clear your configuration to work in simulation mode.';
      } else if (stringifiedErr.includes('api key') || stringifiedErr.includes('invalid api key') || stringifiedErr.includes('401') || stringifiedErr.includes('unauthorized')) {
        msg = 'Invalid Supabase API key. Please check your Anon/Public API key from the Supabase dashboard (Settings -> API) and ensure it belongs to your project.';
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleResendEmail = async () => {
    if (!email) {
      setResendStatus('Enter the email address you registered with to resend verification.');
      return;
    }

    setResendLoading(true);
    setResendStatus(null);
    setError(null);

    try {
      const response = await fetch('/api/resend-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || payload.message || 'Unable to resend verification email.');
      }

      setResendStatus(payload.message || 'Verification email resent. Please check your inbox.');
    } catch (err: any) {
      setResendStatus(err.message || 'Unable to resend verification email.');
    } finally {
      setResendLoading(false);
    }
  };

  const handleSaveCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dbUrl || !dbAnonKey) {
      setError('Please provide both the Supabase Project URL and Anon public key.');
      return;
    }
    saveSupabaseCredentials(dbUrl, dbAnonKey);
    setSetupSuccess(true);
    setTimeout(() => {
      window.location.reload();
    }, 1500);
  };

  const handleDemoLogin = () => {
    // Quick login for easy app evaluation in local preview
    const demoUser = {
      id: 'user-me',
      name: 'Sejal Rai',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      distanceKm: 0,
      rating: 4.8,
      trustScore: 92,
      isVerified: true,
      society: 'Suncity Heights, Sector 56',
      joinedDate: 'Mar 2026',
      rewardPoints: 320,
      badges: ['Green Neighbor', 'Super Borrower', 'Verified Resident', 'Top Giver']
    };
    onAuthSuccess(demoUser);
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 px-4 py-12 relative overflow-y-auto">
      {/* Abstract ambient backdrop glow */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10">
        
        {/* Left side: Premium Branding Card */}
        <div className="lg:col-span-5 space-y-6 text-slate-300">
          <div className="flex items-center gap-3">
            <div className="h-12 w-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-blue-500/20">
              NK
            </div>
            <div>
              <h1 className="font-display font-extrabold text-2xl text-white tracking-tight leading-none">
                Neighbour<span className="text-blue-500">Kart</span>
              </h1>
              <p className="text-xs text-slate-500 mt-1">Smarter, greener neighborhood utility sharing</p>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-display font-semibold text-white tracking-tight leading-snug">
              Step Into a Trust-Backed Sharing Network.
            </h2>
            <p className="text-sm text-slate-400 leading-relaxed">
              Rent tools, borrow books, carpool to work, hire trusted helpers, and claim green rewards with residents right in your gated community.
            </p>
          </div>

          {/* Key pillars */}
          <div className="space-y-3.5 pt-2">
            <div className="flex items-start gap-3">
              <div className="p-1.5 bg-blue-500/10 border border-blue-500/20 rounded-lg text-blue-400 shrink-0 mt-0.5">
                <ShieldCheck className="h-4 w-4" />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-white">Trust & Score System</h4>
                <p className="text-slate-400">Activity and verifications dynamically drive neighbor trust scores.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400 shrink-0 mt-0.5">
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="text-xs">
                <h4 className="font-bold text-white">Eco & Wallet Incentives</h4>
                <p className="text-slate-400">Earn eco reward points on donations and list activities, redeemable for local coupons.</p>
              </div>
            </div>
          </div>

          {/* Connection status badge */}
          <div className="p-4 bg-slate-900/80 border border-slate-800 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className={`h-2.5 w-2.5 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`} />
              <div className="text-xs">
                <p className="font-semibold text-slate-200">Supabase Connection State</p>
                <p className="text-[10px] text-slate-400">
                  {isSupabaseConfigured 
                    ? `Connected via ${supabaseCredSource === 'env' ? 'environment variables' : 'browser configuration'}`
                    : 'Unconfigured (Operating in simulation mode)'
                  }
                </p>
              </div>
            </div>
            {isSupabaseConfigured ? (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDbUrl(supabaseUrl || '');
                    setShowSetupSupabase(true);
                  }}
                  className="text-[10px] text-blue-400 hover:text-blue-300 font-bold underline cursor-pointer"
                >
                  Edit
                </button>
                {supabaseCredSource === 'local' && (
                  <button
                    type="button"
                    onClick={() => {
                      saveSupabaseCredentials('', '');
                    }}
                    className="text-[10px] text-red-400 hover:text-red-300 font-bold underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowSetupSupabase(true)}
                className="text-[10px] text-blue-400 hover:text-blue-300 font-bold underline cursor-pointer"
              >
                Configure
              </button>
            )}
          </div>
        </div>

        {/* Right side: Auth forms column */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Main Auth Form Card */}
          <div className="glass-panel rounded-3xl p-8 relative overflow-hidden">
            {/* Header / Tabs */}
            <div className="flex border-b border-slate-800 pb-5 mb-6 justify-between items-center">
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsSignUp(false)}
                  className={`font-display font-bold text-lg pb-1 relative transition-all ${
                    !isSignUp ? 'text-white' : 'text-slate-500 hover:text-slate-400'
                  }`}
                >
                  Sign In
                  {!isSignUp && (
                    <motion.div layoutId="authTabUnderline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-500" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsSignUp(true)}
                  className={`font-display font-bold text-lg pb-1 relative transition-all ${
                    isSignUp ? 'text-white' : 'text-slate-500 hover:text-slate-400'
                  }`}
                >
                  Create Account
                  {isSignUp && (
                    <motion.div layoutId="authTabUnderline" className="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-500" />
                  )}
                </button>
              </div>

              <button
                onClick={handleDemoLogin}
                className="py-1 px-3 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 text-blue-400 text-xs font-bold rounded-full transition-all cursor-pointer flex items-center gap-1"
                title="Bypass login and explore as Sejal Rai immediately!"
              >
                <span>Demo Login</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Error / Success feedback banner */}
            {error && (
              <div className="mb-4 p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs font-medium">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="mb-4 p-3.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-xs font-medium">
                {successMsg}
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleAuth} className="space-y-4">
              {isSignUp && (
                <>
                  {/* Name field */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold block">Full Name</label>
                    <div className="relative">
                      <UserIcon className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        required={isSignUp}
                        placeholder="e.g. Sejal Rai"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-slate-950 transition-all text-slate-100 placeholder-slate-600"
                      />
                    </div>
                  </div>

                  {/* Society field */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold block">Residential Society / Building</label>
                    <div className="relative">
                      <Building2 className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                      <input
                        type="text"
                        required={isSignUp}
                        placeholder="e.g. Suncity Heights, Sector 56"
                        value={society}
                        onChange={(e) => setSociety(e.target.value)}
                        className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-slate-950 transition-all text-slate-100 placeholder-slate-600"
                      />
                    </div>
                  </div>

                  {/* Custom Avatar URL */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-slate-400 font-bold block">Avatar URL (Optional)</label>
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/photo-..."
                      value={avatar}
                      onChange={(e) => setAvatar(e.target.value)}
                      className="w-full bg-slate-900/60 border border-slate-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-slate-950 transition-all text-slate-100 placeholder-slate-600"
                    />
                  </div>
                </>
              )}

              {/* Email field */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-bold block">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="name@society.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-slate-950 transition-all text-slate-100 placeholder-slate-600"
                  />
                </div>
                {isSupabaseConfigured && (
                  <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                    <span>Didn't receive a verification email?</span>
                    <button
                      type="button"
                      onClick={handleResendEmail}
                      disabled={resendLoading}
                      className="text-blue-400 hover:text-blue-300 font-semibold underline"
                    >
                      {resendLoading ? 'Resending...' : 'Resend email'}
                    </button>
                  </div>
                )}
                {resendStatus && (
                  <p className="text-[11px] text-slate-400 mt-1">{resendStatus}</p>
                )}
              </div>

              {/* Password field */}
              <div className="space-y-1.5">
                <label className="text-xs text-slate-400 font-bold block">Password</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-500" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Min 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-900/60 border border-slate-800 rounded-xl pl-10 pr-10 py-2.5 text-sm focus:outline-none focus:border-blue-500 focus:bg-slate-950 transition-all text-slate-100 placeholder-slate-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3 text-slate-500 hover:text-slate-400 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Submit CTA */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 disabled:bg-blue-800 text-white font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-2 mt-2 shadow-lg shadow-blue-900/20"
              >
                {loading ? (
                  <div className="h-5 w-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <span>{isSignUp ? 'Register & Join Community' : 'Authenticate Session'}</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            {/* Offline bypass mode notice */}
            <div className="mt-5 text-center">
              <button
                onClick={onSkipAuth}
                className="text-slate-500 hover:text-slate-400 text-xs font-semibold cursor-pointer underline hover:no-underline"
              >
                Skip Auth (Enter as Guest Guest with Local Storage)
              </button>
            </div>
          </div>

          {/* Setup / Connection Panel drawer-style helper card */}
          {showSetupSupabase && (
            <div className="p-6 bg-slate-900/90 border border-slate-800 rounded-3xl space-y-4 text-slate-300">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-blue-500" />
                  <h3 className="font-display font-bold text-sm text-white">Connect Your Supabase Project</h3>
                </div>
                <button
                  onClick={() => setShowSetupSupabase(false)}
                  className="text-xs text-slate-500 hover:text-slate-400 font-bold"
                >
                  Dismiss
                </button>
              </div>
              
              <p className="text-xs text-slate-400 leading-relaxed">
                Connect your real database to test listings, chatrooms, bookings, and carpool CRUD operations! Paste your project API keys below. They are saved securely in your own browser's local storage.
              </p>

              <form onSubmit={handleSaveCredentials} className="space-y-3">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-bold block uppercase">Supabase Project URL</label>
                    <input
                      type="url"
                      required
                      placeholder="https://xyz.supabase.co"
                      value={dbUrl}
                      onChange={(e) => setDbUrl(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 text-slate-100 placeholder-slate-700"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-500 font-bold block uppercase">Anon Public API Key</label>
                    <input
                      type="password"
                      required
                      placeholder="eyJhbGciOiJIUzI1NiIsIn..."
                      value={dbAnonKey}
                      onChange={(e) => setDbAnonKey(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-blue-500 text-slate-100 placeholder-slate-700"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <span className="text-[10px] text-slate-500 flex items-center gap-1">
                    <CheckCircle className="h-3 w-3 text-blue-500" />
                    Saves instantly to your browser tab.
                  </span>
                  <button
                    type="submit"
                    className="py-1.5 px-4 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Save & Initialize
                  </button>
                </div>
              </form>

              {setupSuccess && (
                <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-center rounded-lg text-[11px] font-semibold animate-pulse">
                  Credentials configured! Refreshing application...
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
