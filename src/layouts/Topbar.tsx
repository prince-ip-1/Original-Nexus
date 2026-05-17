import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search, Bell, Command, X, MessageSquareCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { initials, avatarColor, fRelative } from '@/lib/format';
import toast from 'react-hot-toast';
import type { Notification } from '@/lib/types';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { useMarkAllReadMutation, useMarkReadMutation, useNotificationsQuery } from '@/store/featuers/notification/notificationApi';


const PAGE_TITLES: Record<string, { title: string; sub: string }> = {
  '/dashboard':           { title: 'Dashboard',   sub: 'Your workspace overview' },
  '/dashboard/kanban':    { title: 'Kanban Board', sub: 'Manage and track all tasks' },
  '/dashboard/team':      { title: 'Team',         sub: 'Members and collaboration' },
  '/dashboard/prompts':   { title: 'Prompt Vault', sub: 'Your AI prompt library' },
  '/dashboard/analytics': { title: 'Analytics',    sub: 'Performance insights' },
  '/dashboard/settings':  { title: 'Settings',     sub: 'Account and preferences' },
};

const GOLD = 'rgba(198,161,91,0.8)';
const MUTED = 'rgba(229,211,179,0.45)';

export function Topbar() {
  const sessionData = useSelector((state: RootState)=> state.userDetail);
  const { data:initialNotifications } = useNotificationsQuery(sessionData.session?.id ?? "") as {data?: Notification[]};
  const [ markRead ] = useMarkReadMutation();
  const [ markAllRead ] = useMarkAllReadMutation();

  const location = useLocation();
  const info = PAGE_TITLES[location.pathname] ?? { title: 'Orbytask', sub: 'Make Easy' };
  const [showNotifs, setShowNotifs] = useState(false);

  const displayNotifications = initialNotifications;
  const unread = displayNotifications?.filter(n => !n?.read).length ?? 0;

  const handleMarkAllRead = async () => {

    if (!sessionData.session?.id) return;

    const refinedNotification = displayNotifications?.filter(item=> !item.read);

    try {
      await markAllRead({ uid: sessionData.session.id, notifications: refinedNotification });
      toast.success("All notifications marked as read!");
    } catch (err: unknown) {
      if (err instanceof Error) toast.error(err.message);
      else toast.error("Failed to mark all as read");
    }
  };

  const handleMarkRead = async (id: string, read: boolean) => {
    if(read || !sessionData.session?.id) return;

    try {
      const data={id, read, uid: sessionData.session.id}
      await markRead(data);
    } catch (err: unknown) {
      if (err instanceof Error) toast.error(err.message);
      else toast.error("Failed to mark notification as read");
    }
  };
  
  // Close notifs on outside click
  useEffect(() => {
    const handler = () => setShowNotifs(false);
    if (showNotifs) document.addEventListener('click', handler);
    return () => document.removeEventListener('click', handler);
  }, [showNotifs]);

  return (
    <header
      className="h-16 flex items-center justify-between px-6 border-b sticky top-0 z-10 flex-shrink-0"
      style={{
        borderColor: 'rgba(198,161,91,0.1)',
        background: 'rgba(15,17,21,0.85)',
        backdropFilter: 'blur(16px)',
      }}
    >
      {/* Page title */}
      <div>
        <h1 className="text-base font-bold text-ivory leading-tight" style={{ fontFamily: 'Outfit,Inter,sans-serif' }}>
          {info.title}
        </h1>
        {info.sub && <p className="text-[11px]" style={{ color: MUTED }}>{info.sub}</p>}
      </div>

      {/* Right side */}
      <div className="flex items-center gap-2">
        {/* Keyboard shortcut hint */}
        <div
          className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs cursor-pointer select-none transition-all"
          style={{ border: '1px solid rgba(198,161,91,0.12)', color: MUTED, background: 'rgba(198,161,91,0.04)' }}
        >
          <Search className="w-3 h-3" />
          <span>Search</span>
          <kbd className="flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px]"
            style={{ background: 'rgba(198,161,91,0.08)', border: '1px solid rgba(198,161,91,0.15)', color: GOLD }}>
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
        </div>

        {/* Notifications bell */}
        <div className="relative" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => setShowNotifs(v => !v)}
            className="btn-ghost relative w-9 h-9 p-0 justify-center"
          >
            <Bell className="w-4 h-4" />
            {unread > 0 && (
              <span
                className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg,#C6A15B,#D4B87A)', color: '#0F1115' }}
              >
                {unread}
              </span>
            )}
          </button>

          {/* Notification panel */}
          <AnimatePresence>
            {showNotifs && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-11 w-80 rounded-xl overflow-hidden z-50"
                style={{ border: '1px solid rgba(198,161,91,0.15)', background: '#1A1D24', boxShadow: '0 8px 40px rgba(0,0,0,0.6)' }}
              >
                <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: 'rgba(198,161,91,0.1)' }}>
                  <h3 className="text-sm font-semibold text-ivory" style={{ fontFamily: 'Outfit,sans-serif' }}>Notifications</h3>
                  <div className="flex items-center gap-2">
                    {unread > 0 && (
                      <>
                        <span className="text-[10px] px-1.5 py-0.5 rounded-full" style={{ background: 'rgba(198,161,91,0.12)', color: '#C6A15B' }}>
                          {unread} new
                        </span>
                        <button 
                        className="btn-ghost w-6 h-6 p-0 justify-center" 
                        title='Mark All as Read'
                        onClick={handleMarkAllRead} 
                        disabled={unread === 0} // optional
                        >
                          <MessageSquareCheck className="w-3 h-3" />
                        </button>
                      </>
                    )}

                    <button onClick={() => setShowNotifs(false)} className="btn-ghost w-6 h-6 p-0 justify-center">
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {!displayNotifications || displayNotifications.length === 0 ? (
                    <div className="py-8 text-center text-muted text-sm">No notifications</div>
                  ) : displayNotifications.slice(0, 8).map(n => (
                    <div
                      key={n.id}
                      className="px-4 py-3 border-b transition-colors cursor-pointer"
                      style={{
                        borderColor: 'rgba(198,161,91,0.06)',
                        background: n.read ? 'transparent' : 'rgba(198,161,91,0.04)',
                      }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(198,161,91,0.06)')}
                      onMouseLeave={e => (e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(198,161,91,0.04)')}
                      onClick={()=>handleMarkRead(n.id, n.read)}
                    >
                      <div className="flex items-start gap-2.5">
                        {!n.read && (
                          <span className="mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: '#C6A15B' }} />
                        )}
                        <div className={!n.read ? '' : 'ml-4'}>
                          <p className="text-xs font-semibold text-ivory">{n.title}</p>
                          <p className="text-xs mt-0.5" style={{ color: MUTED }}>{n.message}</p>
                          <p className="text-[10px] mt-1" style={{ color: 'rgba(198,161,91,0.5)' }}>{fRelative(n.createdAt)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User avatar */}
        {sessionData.session && (
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{ background: avatarColor(sessionData.session.first_name ?? GOLD), color: '#0F1115' }}
            >
              {initials(sessionData.session.first_name ?? "A")}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
