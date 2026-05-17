import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, CheckSquare, Users,
  Sparkles, BarChart3, Settings, LogOut,
  ChevronLeft, ChevronRight, Orbit
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { initials, avatarColor } from '../lib/format';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '@/store/store';
import { logout } from '@/store/featuers/auth/loginSlice';

const NAV = [
  { icon: LayoutDashboard, label: 'Dashboard',   to: '/dashboard' },
  { icon: CheckSquare,     label: 'Kanban',       to: '/dashboard/kanban'    },
  { icon: Users,           label: 'Team',         to: '/dashboard/team'      },
  { icon: Sparkles,        label: 'Prompt Vault', to: '/dashboard/prompts'   },
  { icon: BarChart3,       label: 'Analytics',    to: '/dashboard/analytics' },
  { icon: Settings,        label: 'Settings',     to: '/dashboard/settings'  },
];

export function Sidebar() {
  const sessionData = useSelector((state: RootState)=> state.userDetail);

  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(true);

  const handleLogout = () => {dispatch(logout());  navigate('/login'); };

  return (

    <motion.aside
      animate={{ width: collapsed ? 64 : 220 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      className="h-screen flex flex-col border-r relative z-20"
      style={{ borderColor: 'rgba(198,161,91,0.1)', background: '#14171E' }}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 border-b" style={{ borderColor: 'rgba(198,161,91,0.1)' }}>
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            // style={{ background: 'linear-gradient(135deg,#C6A15B,#D4B87A)' }}
            style={{
              background: "linear-gradient(135deg,#C6A15B,#D4B87A)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            <Orbit className="" strokeWidth={2.5} size={24}/>
            {/* <Orbit className="w-4 h-4 text-gold-400" /> */}
          </div>
          <AnimatePresence mode="wait">
            {!collapsed && (
              <motion.span
                key="brand"
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -8 }}
                transition={{ duration: 0.15 }}
                className="font-bold text-lg text-gold-gradient truncate"
                style={{ fontFamily: 'Outfit,Inter,sans-serif' }}
              >
                Nexus
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">

        {NAV.map(({ icon: Icon, label, to }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/dashboard'}
            className={({isActive}) => cn('nav-item', isActive && 'active', collapsed && 'justify-center px-0 py-2.5')}
            title={collapsed ? label : undefined}
          >
            <Icon size={18} />
            <AnimatePresence mode="sync">
              {!collapsed && (
                <motion.span
                  key={label}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="truncate text-md"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}
      </nav>

      {/* User section */}
      {sessionData.session && (
        <div className="px-2 pb-4 border-t pt-3 space-y-1" style={{ borderColor: 'rgba(198,161,91,0.08)' }}>
          <div className={cn('flex items-center gap-2.5 px-3 py-2 rounded-xl', collapsed && 'justify-center px-0')}>
            <div
              className="w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-bold flex-shrink-0"
              style={{ background: avatarColor(sessionData.session?.first_name as string), color: '#0F1115' }}
            >
              {initials(sessionData.session.first_name as string)}
            </div>
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.div
                  key="user"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="min-w-0"
                >
                  <p className="text-xs font-semibold text-ivory truncate">{sessionData.session.first_name}</p>
                  <p className="text-[10px] capitalize" style={{ color: 'rgba(198,161,91,0.6)' }}>{sessionData.session.role}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            onClick={handleLogout}
            className={cn('nav-item w-full', collapsed && 'justify-center px-0')}
            style={{ color: 'rgba(248,113,113,0.65)' }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#f87171'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(248,113,113,0.65)'; }}
            title={collapsed ? 'Log out' : undefined}
          >
            <LogOut className="w-[18px] h-[18px] flex-shrink-0" />
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.span key="logout" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.15 }}>
                  Log out
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      )}

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(v => !v)}
        className="absolute -right-3 top-13 w-6 cursor-pointer h-6 rounded-full flex items-center justify-center z-30 transition-all"
        style={{
          background: '#1A1D24',
          border: '1px solid rgba(198,161,91,0.2)',
          color: 'rgba(198,161,91,0.6)',
        }}
        onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#C6A15B'; }}
        onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(198,161,91,0.6)'; }}
      >
        {collapsed ? <ChevronRight className="w-3 h-3" /> : <ChevronLeft className="w-3 h-3" />}
      </button>
    </motion.aside>

  );
}
