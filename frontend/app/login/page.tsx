'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/authStore';
import { Shield, ShieldAlert, Award, Hammer, Wrench, Mail, ArrowRight, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function LoginPage() {
  const router = useRouter();
  const { allUsers, login, loginByEmail, isInitialized, initialize, isSandboxMode, setSandboxMode } = useAuthStore();
  const [email, setEmail] = useState('');
  const [selectedRole, setSelectedRole] = useState<'junior' | 'senior' | 'principal'>('junior');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    // Fetch users list from Supabase
    initialize();
  }, [initialize]);

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setIsLoggingIn(true);
    setErrorMessage('');

    try {
      const success = await loginByEmail(email, selectedRole);
      if (success) {
        router.push('/dashboard');
      } else {
        setErrorMessage('Authentication failed. Please check your Supabase connection pool.');
      }
    } catch (e) {
      console.error(e);
      setErrorMessage('An unexpected error occurred. Try again.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSandboxLogin = (userId: string) => {
    login(userId);
    router.push('/dashboard');
  };

  // Group users by role for display
  const rolesInfo = [
    {
      role: 'principal',
      title: 'Principal',
      description: 'Creates projects, defines roster & has final sign-off.',
      icon: Award,
      color: 'border-amber-400/30 text-amber-300 bg-amber-400/5 hover:bg-amber-400/10 hover:border-amber-400/50',
    },
    {
      role: 'senior',
      title: 'Senior Lead',
      description: 'Supervises, reviews blueprints & proposes revisions.',
      icon: Shield,
      color: 'border-violet-400/30 text-violet-300 bg-violet-400/5 hover:bg-violet-400/10 hover:border-violet-400/50',
    },
    {
      role: 'junior',
      title: 'Junior',
      description: 'Drafts deliverables, updates tasks & tracks markups.',
      icon: Hammer,
      color: 'border-emerald-400/30 text-emerald-300 bg-emerald-400/5 hover:bg-emerald-400/10 hover:border-emerald-400/50',
    },
    {
      role: 'admin',
      title: 'System Admin',
      description: 'Superuser dashboard, append-only logs & audits.',
      icon: Wrench,
      color: 'border-slate-400/30 text-slate-300 bg-slate-400/5 hover:bg-slate-400/10 hover:border-slate-400/50',
    }
  ];

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-4 overflow-hidden select-none bg-[#06080f]">
      {/* Ambient gradient glows */}
      <div className="absolute -top-40 -left-40 w-[32rem] h-[32rem] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[32rem] h-[32rem] bg-violet-600/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

      {/* Fine grid texture */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40"
        style={{
          backgroundImage: `
            linear-gradient(to right, rgba(148, 163, 184, 0.05) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(148, 163, 184, 0.05) 1px, transparent 1px)
          `,
          backgroundSize: '32px 32px'
        }}
      />

      {/* Noise-ish vignette */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,transparent_0%,rgba(0,0,0,0.4)_100%)]" />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-xl z-10 flex flex-col items-center gap-7"
      >

        {/* Brand Header */}
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-400/30 bg-blue-400/10 text-blue-300 text-[10px] font-bold uppercase tracking-wider mb-5 backdrop-blur-sm">
            <ShieldAlert size={12} className="animate-pulse motion-reduce:animate-none" />
            <span>Interactive Sandbox Environment</span>
          </div>

          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-violet-600 shadow-lg shadow-blue-900/40 border border-white/10">
              <span className="text-lg font-black text-white font-mono">S</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white font-mono uppercase">
              SAAS <span className="font-light text-slate-500">ERP</span>
            </h1>
          </div>
          <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto font-medium leading-relaxed">
            Collaborative blueprints checking, task workflows, and revision tags for architectural studios.
          </p>
        </div>

        {/* Login Card Container */}
        <div className="w-full bg-white/[0.03] backdrop-blur-xl rounded-3xl border border-white/10 p-8 shadow-2xl shadow-black/40 relative">
          <div className="absolute inset-px rounded-3xl pointer-events-none bg-gradient-to-b from-white/[0.04] to-transparent" />

          {/* Sandbox Toggle */}
          <div className="flex items-center justify-between p-3.5 bg-white/[0.015] border border-white/5 rounded-2xl relative z-10 text-xs mb-5 shadow-xs">
            <div className="flex flex-col">
              <span className="font-bold text-slate-200">Use Virtual Sandbox Mode</span>
              <span className="text-[10px] text-slate-500">Runs locally in browser (offline-ready)</span>
            </div>
            <button
              type="button"
              onClick={() => setSandboxMode(!isSandboxMode)}
              aria-label="Toggle sandbox mode"
              aria-pressed={isSandboxMode}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none cursor-pointer ${
                isSandboxMode ? 'bg-gradient-to-r from-blue-500 to-violet-500' : 'bg-white/10'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                  isSandboxMode ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleEmailSubmit} className="space-y-5 relative z-10">
            <div>
              <label htmlFor="login-email" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono mb-2">
                ENTER WORKSPACE EMAIL
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Mail size={16} />
                </div>
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. sarah.jenkins@spatialdesign.com"
                  className="w-full bg-white/[0.04] border border-white/10 rounded-2xl pl-10 pr-4 py-3 text-xs font-semibold text-slate-100 placeholder:text-slate-600 focus:ring-1 focus:ring-blue-400 focus:border-blue-400 focus:outline-none focus:bg-white/[0.06] transition-all"
                />
              </div>
              <p className="text-[10px] text-slate-600 mt-2 font-medium">
                * Input any email address. New emails will automatically create a new account with the selected role.
              </p>
            </div>

            <div>
              <label htmlFor="login-role" className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono mb-2">
                CHOOSE ROLE (FOR NEW ACCOUNTS)
              </label>
              <select
                id="login-role"
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as any)}
                className="w-full bg-white/[0.04] border border-white/10 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-100 focus:ring-1 focus:ring-blue-400 focus:border-blue-400 focus:outline-none focus:bg-white/[0.06] transition-all cursor-pointer [&>option]:bg-[#0b0e1a] [&>option]:text-slate-200"
              >
                <option value="junior">Junior Architect</option>
                <option value="senior">Senior Lead Architect</option>
                <option value="principal">Principal Architect / Studio Lead</option>
              </select>
            </div>

            {errorMessage && (
              <div className="p-3.5 rounded-xl border border-red-400/30 bg-red-400/10 text-red-300 text-xs font-semibold">
                {errorMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-blue-500 to-violet-600 hover:from-blue-400 hover:to-violet-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold transition-all shadow-lg shadow-blue-900/30 flex items-center justify-center gap-2 cursor-pointer uppercase tracking-wider text-[11px] active:scale-[0.98]"
            >
              {isLoggingIn ? (
                <>
                  <Loader2 size={14} className="animate-spin motion-reduce:animate-none text-white" />
                  <span>Entering Workspace...</span>
                </>
              ) : (
                <>
                  <span>Enter Workspace</span>
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </form>

          {/* Sandbox Access Section */}
          <div className="mt-8 pt-6 border-t border-white/10 relative z-10">
            <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest font-mono mb-4 text-center">
              SANDBOX PERSONAS (QUICK ACCESS)
            </h3>

            {!isInitialized && !isSandboxMode ? (
              <div className="flex flex-col items-center justify-center py-4 gap-2">
                <Loader2 size={20} className="animate-spin motion-reduce:animate-none text-blue-400" />
                <span className="text-[10px] font-semibold font-mono text-slate-500">INITIALIZING DATABASE...</span>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {rolesInfo.map((roleInfo) => {
                  const Icon = roleInfo.icon;
                  const matchedUser = allUsers.find((u) => u.role === roleInfo.role);

                  if (!matchedUser) return null;

                  return (
                    <button
                      key={roleInfo.role}
                      type="button"
                      onClick={() => handleSandboxLogin(matchedUser.id)}
                      className={`flex flex-col items-start p-3.5 rounded-2xl border text-left transition-all hover:scale-[1.02] active:scale-[0.97] hover:shadow-lg hover:shadow-black/20 cursor-pointer backdrop-blur-sm ${roleInfo.color}`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-xs font-extrabold font-sans">
                          {roleInfo.title}
                        </span>
                        <Icon size={14} />
                      </div>
                      <p className="text-[10px] font-bold text-slate-200 mb-1 leading-tight">
                        {matchedUser.name}
                      </p>
                      <p className="text-[9px] text-slate-500 line-clamp-1">
                        {matchedUser.email}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="text-center text-slate-600 text-[10px] font-semibold mt-1">
          SaaS ERP Collab Sandbox • Powered by Supabase PostgreSQL
        </div>

      </motion.div>
    </div>
  );
}