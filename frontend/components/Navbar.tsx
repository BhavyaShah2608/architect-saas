'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '../store/authStore';
import { useDBStore } from '../store/dbStore';
import NotificationCenter from './NotificationCenter';
import {
  Sparkles, ChevronDown, Award, Shield, Hammer, Wrench, Menu, X,
  LayoutDashboard, FolderKanban, Users, CheckSquare, History, Settings, LogOut
} from 'lucide-react';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentRole, login, allUsers, currentUser, logout } = useAuthStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleUserChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const nextUserId = e.target.value;
    login(nextUserId);
    router.refresh();
  };

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Projects', href: '/dashboard/projects', icon: FolderKanban },
    { name: 'Tasks', href: '/dashboard/tasks', icon: CheckSquare },
    { name: 'Teams', href: '/dashboard/teams', icon: Users, roles: ['admin', 'principal', 'senior'] },
    { name: 'Audit Trail', href: '/dashboard/audit', icon: History, roles: ['admin', 'principal'] },
    { name: 'Settings', href: '/dashboard/settings', icon: Settings },
  ];

  // Filter based on user role
  const filteredNavItems = navItems.filter(item => {
    if (!item.roles) return true;
    return item.roles.includes(currentRole || '');
  });

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'principal': return Award;
      case 'senior': return Shield;
      case 'junior': return Hammer;
      default: return Wrench;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'principal': return 'text-amber-400 bg-amber-400/10 border-amber-400/20';
      case 'senior': return 'text-primary bg-primary/10 border-primary/20';
      case 'junior': return 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20';
      default: return 'text-muted-foreground bg-muted border-border';
    }
  };

  const RoleIcon = getRoleIcon(currentRole || '');

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur-md select-none">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Left: Brand logo */}
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2 font-black text-foreground">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary shadow-sm border border-primary/60">
                <span className="text-sm font-black text-primary-foreground font-mono">S</span>
              </div>
              <span className="text-sm tracking-wider font-extrabold font-mono uppercase text-foreground">
                SAAS <span className="font-light text-muted-foreground">ERP</span>
              </span>
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1">
              {filteredNavItems.map((item) => {
                const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className={`px-4 py-2 rounded-lg text-[11px] font-bold uppercase tracking-wider transition-all duration-150 active:scale-[0.97] ${isActive
                        ? 'bg-accent text-accent-foreground border border-primary/30 shadow-xs'
                        : 'text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent'
                      }`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>
            {/* Subtle vertical separator */}
            <div className="hidden md:block h-6 w-px bg-border/60 mx-1" />
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-3">
            {/* User Profile Switcher Dropdown */}
            <div className="relative flex items-center transition-transform active:scale-[0.98]">
              <select
                value={currentUser?.id || ''}
                onChange={handleUserChange}
                aria-label="Switch user"
                className="text-xs font-bold bg-secondary border border-border rounded-lg pl-3 pr-8 py-1.5 hover:bg-muted focus:outline-none focus:ring-1 focus:ring-ring appearance-none cursor-pointer text-foreground transition-all"
              >
                {allUsers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.role.toUpperCase()}: {u.name}
                  </option>
                ))}
              </select>
              <div className="absolute right-2.5 pointer-events-none text-muted-foreground">
                <ChevronDown size={12} />
              </div>
            </div>

            {/* Notifications Bell */}
            <NotificationCenter />

            {/* Profile Dropdown */}
            {currentUser && (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-label="User profile menu"
                  className="flex items-center justify-center p-1.5 rounded-full border border-border hover:bg-secondary cursor-pointer transition-all active:scale-95 focus:outline-none"
                >
                  {currentUser.avatar_url ? (
                    <img
                      src={currentUser.avatar_url}
                      alt={currentUser.name}
                      className="h-8 w-8 rounded-full object-cover border border-border"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center text-primary-foreground text-[11px] font-bold">
                      {currentUser.name[0]}
                    </div>
                  )}
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 mt-2 z-40 w-56 rounded-xl border border-border bg-popover p-2 shadow-lg">
                      <div className="px-3 py-2 border-b border-border mb-1">
                        <p className="text-xs font-bold text-popover-foreground">{currentUser.name}</p>
                        <p className="text-[10px] text-muted-foreground truncate">{currentUser.email}</p>
                        <div className="mt-1.5">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[8px] font-semibold border ${getRoleColor(currentRole || '')}`}>
                            <RoleIcon size={8} />
                            {currentRole?.toUpperCase()}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-bold uppercase text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors cursor-pointer"
                      >
                        <LogOut size={14} />
                        Sign Out
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle navigation menu"
              className="md:hidden p-3 rounded-lg border border-border text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer transition-all active:scale-95"
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-border bg-background px-4 py-3 space-y-1">
          {filteredNavItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href + '/'));
            return (
              <Link
                key={item.name}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center gap-3 rounded-lg px-3 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${isActive
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
              >
                <item.icon size={16} />
                {item.name}
              </Link>
            );
          })}
        </div>
      )}
    </header>
  );
}