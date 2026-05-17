import { motion } from 'framer-motion';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar,
} from 'recharts';
import { CheckCircle2, DollarSign, Zap, Users, Clock } from 'lucide-react';
import { fCurrency, fRelative, PRIORITY_CONFIG, STATUS_CONFIG } from '@/lib/format';
import CustomTooltip from '@/components/CustomTooltip';
import StatCard from '@/components/StatCard';
import Skeleton from '@/components/Skeleton';
import { useGetAnalyticsQuery } from '@/store/featuers/analytics/analyticsApi';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { useTasksQuery } from '@/store/featuers/task/taskApi';
import type { Task } from '@/lib/types';

const GOLD = '#C6A15B';
const OLIVE = '#6E7A5A';
const MUTED = 'rgba(229,211,179,0.45)';


export function DashboardPage() {
  const sessionData = useSelector((state:RootState) => state.userDetail);
  const { data:analytics, isLoading } = useGetAnalyticsQuery(sessionData.session?.id ?? "");
  const { data:tasks, isLoading: tasksLoading } = useTasksQuery(sessionData.session?.id ?? "") as { data?: Task[], isLoading: boolean };

  const firstName = sessionData.session?.first_name ?? 'there';
  const recentTasks = tasks ? [...tasks].sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()).slice(0, 6) : [];

  const totalRevenue   = analytics?.reduce((acc, item) => acc + item.revenue, 0) ?? 0;
  const totalTasks     = analytics?.reduce((acc, item) => acc + item.tasks, 0) ?? 0;
  const completedTasks = analytics?.reduce((acc, item) => acc + item.completed, 0) ?? 0;
  const aiPromptsUsed  = analytics?.reduce((acc, item) => acc + item.aiUsage, 0) ?? 0;
  const teamProductivity = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const activeProjects = 5; // need make exact match 

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <motion.div
        initial={{ opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        className="card p-6"
        style={{ background: 'linear-gradient(135deg, rgba(26,29,36,0.9) 0%, rgba(198,161,91,0.06) 100%)', borderColor: 'rgba(198,161,91,0.15)' }}
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-ivory mb-1" style={{ fontFamily: 'Outfit,sans-serif' }}>
              Good morning, {firstName} 👋
            </h2>
            <p className="text-sm" style={{ color: MUTED }}>
              Here's what's happening with your team today.
            </p>
          </div>
          {!isLoading && analytics && (
            <div className="hidden sm:flex items-center gap-6">
              <div className="text-center">
                <p className="text-2xl font-black text-ivory" style={{ fontFamily: 'Outfit,sans-serif' }}>
                  {teamProductivity}%
                </p>
                <p className="text-xs" style={{ color: MUTED }}>Productivity</p>
                <div className="progress-track w-20 mt-1.5">
                  <div className="progress-fill" style={{ width: `${teamProductivity}%` }} />
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={<DollarSign className="w-5 h-5" style={{ color: GOLD }} />}
          label="Total Revenue" loading={isLoading}
          value={analytics ? fCurrency(totalRevenue) : '—'}
          change={0}  // summary?.revenueChange
          accent={GOLD}
        />
        <StatCard
          icon={<CheckCircle2 className="w-5 h-5" style={{ color: OLIVE }} />}
          label="Tasks Completed" loading={isLoading}
          value={analytics ? String(completedTasks) : '—'}
          change={0}
          // change={summary?.tasksChange ?? 0}
          accent={OLIVE}
        />
        <StatCard
          icon={<Zap className="w-5 h-5" style={{ color: '#D4B87A' }} />}
          label="AI Prompts Used" loading={isLoading}
          value={analytics ? String(aiPromptsUsed) : '—'}
          change={0} 
          // change={summary?.aiUsageChange ?? 0} 
          accent="#D4B87A"
        />
        <StatCard
          icon={<Users className="w-5 h-5" style={{ color: '#8B9E7C' }} />}
          label="Active Projects" loading={isLoading}
          value={analytics ? String(activeProjects) : '—'}
          change={5.3} 
          accent="#8B9E7C"
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Revenue Area Chart */}
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-bold text-ivory" style={{ fontFamily: 'Outfit,sans-serif' }}>Revenue Overview</h3>
            <span className="text-xs" style={{ color: MUTED }}>Last 7 days</span>
          </div>
          {isLoading ? (
            <Skeleton className="h-52 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={analytics ?? []}>
                <defs>
                  <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={GOLD}  stopOpacity={0.25} />
                    <stop offset="95%" stopColor={GOLD}  stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(198,161,91,0.07)" />
                <XAxis dataKey="date" tickFormatter={v => v.slice(5)} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={v => fCurrency(v as number)} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke={GOLD} strokeWidth={2} fill="url(#revenueGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* AI Usage Bar Chart */}
        <div className="card p-5">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-sm font-bold text-ivory" style={{ fontFamily: 'Outfit,sans-serif' }}>AI Usage</h3>
            <span className="text-xs" style={{ color: MUTED }}>Prompts / day</span>
          </div>
          {isLoading ? (
            <Skeleton className="h-52 w-full" />
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={analytics ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(198,161,91,0.07)" />
                <XAxis dataKey="date" tickFormatter={v => v.slice(5)} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="aiUsage" name="AI Prompts" fill={GOLD} fillOpacity={0.8} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Tasks productivity + Recent activity */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Productivity bar chart */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-ivory mb-5" style={{ fontFamily: 'Outfit,sans-serif' }}>Task Completion</h3>
          {isLoading ? <Skeleton className="h-44 w-full" /> : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={analytics ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(198,161,91,0.07)" />
                <XAxis dataKey="date" tickFormatter={v => v.slice(5)} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="tasks"     name="Tasks"     fill="rgba(198,161,91,0.25)" radius={[3,3,0,0]} />
                <Bar dataKey="completed" name="Completed" fill={OLIVE} radius={[3,3,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Recent Activity */}
        <div className="card p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-ivory" style={{ fontFamily: 'Outfit,sans-serif' }}>Recent Activity</h3>
            <Clock className="w-4 h-4" style={{ color: MUTED }} />
          </div>
          {tasksLoading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : recentTasks.length === 0 ? (
            <p className="text-sm text-center py-8 text-muted">No tasks yet</p>
          ) : (
            <div className="space-y-2">
              {recentTasks.map(task => {
                const pc = PRIORITY_CONFIG[task.priority];
                const sc = STATUS_CONFIG[task.status];
                return (
                  <div key={task.id} className="flex items-center gap-3 p-3 rounded-xl transition-colors"
                    style={{ background: 'rgba(198,161,91,0.03)', border: '1px solid rgba(198,161,91,0.07)' }}
                    onMouseEnter={e => (e.currentTarget.style.background = 'rgba(198,161,91,0.07)')}
                    onMouseLeave={e => (e.currentTarget.style.background = 'rgba(198,161,91,0.03)')}
                  >
                    <span className="badge text-[10px]" style={{ background: sc.bg, borderColor: sc.border, color: sc.color }}>
                      {sc.label}
                    </span>
                    <p className="text-sm text-ivory flex-1 truncate font-medium">{task.title}</p>
                    <span className="badge text-[10px] hidden sm:inline-flex" style={{ background: pc.bg, borderColor: pc.border, color: pc.color }}>
                      {pc.label}
                    </span>
                    <span className="text-xs flex-shrink-0" style={{ color: MUTED }}>{fRelative(task.updatedAt)}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
