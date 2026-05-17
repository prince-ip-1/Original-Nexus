import { useState } from 'react';
import { User, Bell, Palette } from 'lucide-react';
import Profile from '@/components/settings/Profile';
import NotificationTab from '@/components/settings/NotificationTab';
import Theme from '@/components/settings/Theme';

const GOLD  = '#C6A15B';
const MUTED = 'rgba(229,211,179,0.45)';

export function SettingsPage() {
  // const { session } = useAuth();
  const [tab, setTab] = useState<'profile' | 'notifications' | 'theme'>('profile');

  const TABS = [
    { id: 'profile',       label: 'Profile',          icon: <User className="w-4 h-4" /> },
    { id: 'notifications', label: 'Notifications',    icon: <Bell className="w-4 h-4" /> },
    { id: 'theme',         label: 'Theme',            icon: <Palette className="w-4 h-4" /> },
  ] as const;

  return (
    <div className="max-w-3xl space-y-6">
      {/* Tab navigation */}
      <div className="flex gap-1 p-1 rounded-xl w-fit" style={{ background: 'rgba(198,161,91,0.05)', border: '1px solid rgba(198,161,91,0.1)' }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: tab === t.id ? 'rgba(198,161,91,0.12)' : 'transparent',
              color:      tab === t.id ? GOLD : MUTED,
              border:     tab === t.id ? '1px solid rgba(198,161,91,0.25)' : '1px solid transparent',
            }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* Profile tab */}
      {tab === 'profile' && <Profile />}
      {tab === 'notifications' && <NotificationTab />}
      {tab === 'theme' && <Theme />}
    </div>
  );
}



