import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Bell, Users, CheckCircle, AlertCircle } from 'lucide-react';
import { useDebounce } from '@/hooks/useDebounce';
import { initials, avatarColor, fRelative, fDate } from '@/lib/format';
import toast from 'react-hot-toast';
import type { Notification, TeamMember } from '@/lib/types';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { useGetMemberQuery, useMarkAllReadMutation, useMarkReadMutation, useNotificationsQuery } from '@/store/featuers/notification/notificationApi';

const MUTED = 'rgba(229,211,179,0.45)';
const GOLD  = '#C6A15B';

const NOTIF_ICONS: Record<string, React.ReactNode> = {
  task:    <CheckCircle className="w-4 h-4 text-green-400" />,
  mention: <Users className="w-4 h-4" style={{ color: GOLD }} />,
  comment: <AlertCircle className="w-4 h-4 text-yellow-400" />,
  system:  <Bell className="w-4 h-4" style={{ color: MUTED }} />,
  alert:   <AlertCircle className="w-4 h-4 text-red-400" />,
};

export function TeamPage() {

  const sessionData = useSelector((state: RootState) => (state.userDetail));
  const { data:notifs, isLoading:nLoad } = useNotificationsQuery(sessionData.session?.id ?? "") as {data?: Notification[], isLoading: boolean};
  
  const [markRead] = useMarkReadMutation()
  const [markAllRead] = useMarkAllReadMutation();
  const { data: members, isLoading: mLoad } = useGetMemberQuery(sessionData.session?.id ?? "") as {data?: TeamMember[], isLoading: boolean};

  const [search, setSearch] = useState('');
  const dSearch = useDebounce(search, 250);
  const [tab, setTab] = useState<'members' | 'notifications'>('members');

  const filtered = members?.filter(m =>
    m.name.toLowerCase().includes(dSearch.toLowerCase()) ||
    m.department.toLowerCase().includes(dSearch.toLowerCase())
  ) ?? [];

  const unread = notifs?.filter(n => !n.read).length ?? 0;

  const hadleMarkAllRead = async () => {
    if (!notifs || !sessionData.session) return;
    const refinedNotifications = notifs?.filter(item => !item.read)
    await markAllRead({ uid: sessionData.session.id, notifications: refinedNotifications });
    toast.success('All notifications marked as read');
  };

  const handleMarkRead = async (n: Notification) => {
    if (n.read || !sessionData.session) return;
    const data={id: n.id, read: n.read, uid: sessionData.session.id}
    await markRead(data);
  };

  const STATUS_COLORS: Record<string, string> = {
    online: '#6E7A5A', away: '#C6A15B', offline: 'rgba(229,211,179,0.2)',
  };

  return (
    <div className="space-y-5">
      {/* Tabs */}
      <div className="flex items-center gap-1 p-1 rounded-xl w-fit" style={{ background: 'rgba(198,161,91,0.05)', border: '1px solid rgba(198,161,91,0.1)' }}>
        {[
          { id: 'members',       label: 'Members',       icon: <Users className="w-3.5 h-3.5" />, count: members?.length },
          { id: 'notifications', label: 'Notifications', icon: <Bell  className="w-3.5 h-3.5" />, count: unread || undefined },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id as 'members' | 'notifications')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all"
            style={{
              background: tab === t.id ? 'rgba(198,161,91,0.12)' : 'transparent',
              color:      tab === t.id ? GOLD : MUTED,
              border:     tab === t.id ? '1px solid rgba(198,161,91,0.25)' : '1px solid transparent',
            }}>
            {t.icon} {t.label}
            {t.count !== undefined && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full font-bold"
                style={{ background: 'rgba(198,161,91,0.15)', color: GOLD }}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Members tab */}
      {tab === 'members' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {/* Search */}
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(198,161,91,0.4)' }} />
            <input className="input pl-10" placeholder="Search members…" value={search}
              onChange={e => setSearch(e.target.value)} />
          </div>

          {/* Stats row */}
          {!mLoad && members && (
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: 'Total Members', value: members.length },
                { label: 'Online Now',    value: members.filter(m => m.status === 'online').length },
                { label: 'Departments',   value: [...new Set(members.map(m => m.department))].length },
              ].map(s => (
                <div key={s.label} className="card p-4 text-center">
                  <p className="text-2xl font-black text-ivory mb-0.5" style={{ fontFamily: 'Outfit,sans-serif' }}>{s.value}</p>
                  <p className="text-xs" style={{ color: MUTED }}>{s.label}</p>
                </div>
              ))}
            </div>
          )}

          {/* Members table */}
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(198,161,91,0.08)' }}>
                    {['Member', 'Department', 'Role', 'Tasks', 'Joined', 'Status'].map(h => (
                      <th key={h} className="text-left px-5 py-3 text-[10px] font-bold uppercase tracking-wider"
                        style={{ color: 'rgba(198,161,91,0.55)' }}>
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {mLoad ? [...Array(5)].map((_, i) => (
                    <tr key={i}>
                      {[...Array(6)].map((_, j) => (
                        <td key={j} className="px-5 py-3.5">
                          <div className="skeleton h-4 rounded" style={{ width: j === 0 ? '140px' : '80px' }} />
                        </td>
                      ))}
                    </tr>
                  )) : filtered.map((member, i) => (
                    <tr key={member.id} className="transition-colors"
                      style={{ borderBottom: i < filtered.length - 1 ? '1px solid rgba(198,161,91,0.05)' : 'none' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'rgba(198,161,91,0.03)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                            style={{ background: avatarColor(member.name), color: '#0F1115' }}>
                            {initials(member.name)}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-ivory">{member.name}</p>
                            <p className="text-xs" style={{ color: MUTED }}>{member.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-sm" style={{ color: MUTED }}>{member.department}</td>
                      <td className="px-5 py-3.5">
                        <span className="badge text-[10px]" style={{
                          background: member.role === 'admin' ? 'rgba(198,161,91,0.12)' : 'rgba(94,103,77,0.15)',
                          borderColor: member.role === 'admin' ? 'rgba(198,161,91,0.35)' : 'rgba(94,103,77,0.35)',
                          color: member.role === 'admin' ? GOLD : '#6E7A5A',
                        }}>
                          {member.role}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-sm font-semibold text-ivory">{member.tasksCount}</td>
                      <td className="px-5 py-3.5 text-xs" style={{ color: MUTED }}>{fDate(member.joinedAt)}</td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full" style={{ background: STATUS_COLORS[member.status] }} />
                          <span className="text-xs capitalize" style={{ color: STATUS_COLORS[member.status] }}>{member.status}</span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!mLoad && filtered.length === 0 && (
                <div className="py-12 text-center text-sm" style={{ color: MUTED }}>No members found</div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* Notifications tab */}
      {tab === 'notifications' && (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
          {unread > 0 && (
            <div className="flex items-center justify-between">
              <p className="text-sm" style={{ color: MUTED }}>{unread} unread notification{unread !== 1 ? 's' : ''}</p>
              <button onClick={hadleMarkAllRead} className="btn-outline text-xs py-1.5">Mark all as read</button>
            </div>
          )}
          <div className="card divide-y" style={{ borderColor: 'rgba(198,161,91,0.1)' }}>
            {nLoad ? [...Array(5)].map((_, i) => (
              <div key={i} className="px-5 py-4 flex gap-3">
                <div className="skeleton w-8 h-8 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <div className="skeleton h-4 w-48 rounded" />
                  <div className="skeleton h-3 w-72 rounded" />
                </div>
              </div>
            )) : notifs && notifs.length > 0 ? notifs.map(n => (
              <div key={n.id} className="flex items-start gap-4 px-5 py-4 cursor-pointer transition-colors"
                style={{ background: n.read ? 'transparent' : 'rgba(198,161,91,0.03)' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'rgba(198,161,91,0.05)')}
                onMouseLeave={e => (e.currentTarget.style.background = n.read ? 'transparent' : 'rgba(198,161,91,0.03)')}
                onClick={() => handleMarkRead(n)}
              >
                <div className="w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0"
                  style={{ background: 'rgba(198,161,91,0.06)', border: '1px solid rgba(198,161,91,0.1)' }}>
                  {NOTIF_ICONS[n.type] ?? <Bell className="w-4 h-4" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={`text-sm font-semibold ${n.read ? '' : 'text-ivory'}`}
                      style={{ color: n.read ? MUTED : undefined }}>
                      {n.title}
                    </p>
                    {!n.read && <span className="w-2 h-2 rounded-full mt-1.5 flex-shrink-0" style={{ background: GOLD }} />}
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: MUTED }}>{n.message}</p>
                  <p className="text-[10px] mt-1" style={{ color: 'rgba(198,161,91,0.45)' }}>{fRelative(n.createdAt)}</p>
                </div>
              </div>
            )) : (
              <div className="py-12 text-center">
                <Bell className="w-8 h-8 mx-auto mb-3" style={{ color: 'rgba(198,161,91,0.2)' }} />
                <p className="text-sm" style={{ color: MUTED }}>You're all caught up!</p>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
