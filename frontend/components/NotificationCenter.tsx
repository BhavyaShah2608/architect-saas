'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDBStore } from '../store/dbStore';
import { useAuthStore } from '../store/authStore';
import { Bell, Check, CircleAlert, FileClock, ClipboardList, Info } from 'lucide-react';
import { NotificationType } from '../types';

export default function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { currentUser } = useAuthStore();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useDBStore();

  const userNotifications = notifications.filter(n => n.user_id === currentUser?.id);
  const unreadCount = userNotifications.filter(n => !n.read).length;

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const getNotifIcon = (type: NotificationType) => {
    switch (type) {
      case 'approval_required':
        return <CircleAlert size={14} className="text-amber-400" />;
      case 'peer_change':
        return <FileClock size={14} className="text-indigo-400" />;
      case 'task_updated':
        return <ClipboardList size={14} className="text-teal-400" />;
      default:
        return <Info size={14} className="text-purple-400" />;
    }
  };

  const getNotifAccent = (type: NotificationType) => {
    switch (type) {
      case 'approval_required': return 'bg-amber-500/10 border-amber-500/20';
      case 'peer_change': return 'bg-indigo-500/10 border-indigo-500/20';
      case 'task_updated': return 'bg-teal-500/10 border-teal-500/20';
      default: return 'bg-purple-500/10 border-purple-500/20';
    }
  };

  const handleNotificationClick = (n: any) => {
    markNotificationRead(n.id);
    setIsOpen(false);

    if (n.metadata?.document_id) {
      router.push(`/dashboard/workspace/${n.metadata.document_id}?version=${n.metadata.version_id || ''}`);
    } else if (n.metadata?.task_id) {
      router.push(`/dashboard/tasks`);
    } else if (n.metadata?.project_id) {
      router.push(`/dashboard/projects/${n.metadata.project_id}`);
    } else {
      router.push('/dashboard');
    }
  };

  const getRelativeTime = (isoString: string) => {
    const now = new Date();
    const date = new Date(isoString);
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="relative" ref={dropdownRef}>

      {/* Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Notifications"
        className={`
          relative p-3 rounded-xl border transition-all duration-150 cursor-pointer active:scale-95
          ${isOpen
            ? 'bg-accent border-primary/40 text-foreground shadow-[0_0_0_1px_rgba(94,106,210,0.2)]'
            : 'bg-card border-border text-muted-foreground hover:text-foreground hover:bg-secondary hover:border-white/10'
          }
        `}
      >
        <Bell size={18} strokeWidth={1.8} />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-primary text-[9px] font-bold text-white ring-2 ring-background tabular-nums">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {isOpen && (
        <div
          className="absolute right-0 mt-2.5 w-[340px] md:w-[380px] rounded-2xl border border-white/[0.07] overflow-hidden z-30"
          style={{
            background: 'rgba(13, 13, 16, 0.92)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            boxShadow: '0 8px 40px rgba(0,0,0,0.6), 0 0 0 0.5px rgba(255,255,255,0.05)',
          }}
        >

          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground font-mono">
                Notifications
              </span>
              {unreadCount > 0 && (
                <span className="inline-flex items-center justify-center h-4 min-w-[16px] px-1 rounded-full bg-primary/15 text-primary text-[9px] font-bold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={() => currentUser && markAllNotificationsRead(currentUser.id)}
                className="flex items-center gap-1.5 text-[10px] font-semibold text-muted-foreground hover:text-primary transition-colors duration-150 cursor-pointer group active:scale-95"
              >
                <Check size={11} className="group-hover:scale-110 transition-transform duration-150" />
                Mark all read
              </button>
            )}
          </div>

          {/* Notification List */}
          <div className="max-h-[380px] overflow-y-auto">
            {userNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-2.5 py-12 px-6 text-center select-none">
                <div className="h-10 w-10 rounded-xl bg-secondary border border-white/5 flex items-center justify-center">
                  <Bell size={18} className="text-muted-foreground opacity-40 animate-pulse-slow" />
                </div>
                <p className="text-xs font-bold text-foreground">You're all caught up</p>
                <p className="text-[10px] text-muted-foreground/60 max-w-[200px] leading-relaxed font-medium">
                  When you receive system logs or approval requests, they will show up here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/[0.04]">
                {userNotifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => handleNotificationClick(n)}
                    className={`
                      group relative flex gap-3 px-4 py-3.5 cursor-pointer transition-all duration-150 active:scale-[0.98]
                      hover:bg-white/[0.03]
                      ${!n.read ? 'bg-indigo-500/[0.08] border-l-2 border-primary' : 'border-l-2 border-transparent'}
                    `}
                  >
                    {/* Icon container */}
                    <div className="flex-shrink-0 mt-0.5">
                      <div className={`h-7 w-7 rounded-lg border flex items-center justify-center ${getNotifAccent(n.type)}`}>
                        {getNotifIcon(n.type)}
                      </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2 mb-0.5">
                        <p className={`text-xs leading-snug truncate ${!n.read ? 'font-semibold text-foreground' : 'font-medium text-muted-foreground'}`}>
                          {n.title}
                        </p>
                        <span className="text-[9px] text-muted-foreground/60 flex-shrink-0 font-mono mt-px">
                          {getRelativeTime(n.created_at)}
                        </span>
                      </div>
                      <p className="text-[11px] text-muted-foreground/70 line-clamp-2 leading-relaxed">
                        {n.message}
                      </p>
                    </div>

                    {/* Unread dot */}
                    {!n.read && (
                      <div className="self-center flex-shrink-0">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary/80" />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Footer rule */}
          {userNotifications.length > 0 && (
            <div className="px-4 py-2.5 border-t border-white/[0.05]">
              <p className="text-[9px] text-muted-foreground/40 font-mono tracking-wider text-center uppercase">
                {userNotifications.length} total · {unreadCount} unread
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}