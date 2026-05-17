import { Outlet, Navigate } from 'react-router-dom';
import { Layers, Orbit } from 'lucide-react';
import Loading from '@/components/Loading';
import type { RootState } from '@/store/store';
import { useSelector } from 'react-redux';

export function AuthLayout() {
  const sessionData = useSelector((state: RootState)=> state.userDetail);

  if (sessionData.isLoading) return <Loading overlay={true} />;
  if (sessionData.session) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen flex" style={{ background: '#0F1115' }}>
      {/* Left — branding panel */}
      <div
        className="hidden lg:flex flex-col justify-between w-[42%] p-12 relative overflow-hidden"
        style={{ background: '#14171E', borderRight: '1px solid rgba(198,161,91,0.1)' }}
      >
        {/* Ambient background */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background: 'radial-gradient(ellipse at 30% 40%, rgba(198,161,91,0.07) 0%, transparent 60%), radial-gradient(ellipse at 70% 80%, rgba(94,103,77,0.05) 0%, transparent 50%)',
          }}
        />

        {/* Logo */}
        <div className="h-16 flex items-center px-4 border-b" style={{ borderColor: 'rgba(198,161,91,0.1)' }}>
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0"
            style={{
              background: "linear-gradient(135deg,#C6A15B,#D4B87A)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            <Orbit strokeWidth={2.5} size={24}/>

            </div>
            <div className="flex items-center gap-3 relative z-10">
              <span className="text-xl font-bold text-gold-gradient" style={{ fontFamily: 'Outfit,Inter,sans-serif' }}>
                Nexus
              </span>
            </div>
          </div>
        </div>

        {/* Quote / hero text */}
        <div className="relative z-10">
          <h2 className="text-3xl font-bold text-ivory leading-tight mb-4" style={{ fontFamily: 'Outfit,Inter,sans-serif' }}>
            The workspace for<br />
            <span className="text-gold-gradient">high-performance teams.</span>
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'rgba(229,211,179,0.5)' }}>
            Tasks, analytics, AI prompts, and team collaboration — elegantly unified in one premium platform.
          </p>

          {/* Feature pills */}
          <div className="flex flex-wrap gap-2 mt-6">
            {['Kanban Boards', 'AI Prompt Vault', 'Revenue Analytics', 'Team Workspace'].map(f => (
              <span
                key={f}
                className="text-xs px-3 py-1.5 rounded-full"
                style={{ border: '1px solid rgba(198,161,91,0.2)', color: 'rgba(198,161,91,0.7)', background: 'rgba(198,161,91,0.05)' }}
              >
                {f}
              </span>
            ))}
          </div>
        </div>

        {/* Bottom caption */}
        <p className="text-xs relative z-10" style={{ color: 'rgba(229,211,179,0.3)' }}>
          © 2025 Nexus. All rights reserved.
        </p>
      </div>

      {/* Right — auth form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center gap-2 mb-8 lg:hidden">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg,#C6A15B,#D4B87A)' }}>
              <Layers className="w-4 h-4 text-matte" strokeWidth={2.5} />
            </div>
            <span className="text-lg font-bold text-gold-gradient" style={{ fontFamily: 'Outfit,sans-serif' }}>Nexus</span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
