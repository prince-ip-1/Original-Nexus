// ── src/pages/AnalyticsPage.tsx ───────────────────────────────────────────
import { useState } from 'react';
// import { motion } from 'framer-motion';
import {
  AreaChart, Area, LineChart, Line, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
  PieChart, Pie, Cell,
} from 'recharts';
import { TrendingUp, Target, BarChart3, Zap } from 'lucide-react';
// import { useAsync } from '../hooks/useAsync';
// import { analyticsService } from '../services/analyticsService';
import { fCurrency, STATUS_CONFIG, PRIORITY_CONFIG } from '@/lib/format';
import type { DateRange, Task } from '@/lib/types';
import { useTasksQuery } from '@/store/featuers/task/taskApi';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { useGetAnalyticsQuery, useDailyStatusQuery} from '@/store/featuers/analytics/analyticsApi';

const GOLD    = '#C6A15B';
const OLIVE   = '#6E7A5A';
const CHAMP   = '#E5D3B3';
const MUTED   = 'rgba(229,211,179,0.45)';
const PIE_COLORS = ['rgba(229,211,179,0.4)', '#C6A15B', '#D4B87A', '#6E7A5A'];

function CustomTooltip({ active, payload, label }: { active?: boolean; payload?: Array<{name: string; value: number; color: string}>; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-xl text-xs" style={{ background: '#1A1D24', border: '1px solid rgba(198,161,91,0.2)' }}>
      <p className="font-semibold text-ivory mb-1">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }}>
          {p.name}: {p.name === 'Revenue' ? fCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
}

export function AnalyticsPage() {
  const sessionData = useSelector((state:RootState) => state.userDetail);
  const { data: tasks,  isLoading: tLoad } = useTasksQuery(sessionData.session?.id ?? "") as { data?: Task[], isLoading: boolean };
  
  const [range, setRange] = useState<DateRange>('7d');
  
  const { data: stats, isLoading: sLoad } = useDailyStatusQuery(sessionData.session?.id);
  const { data: analyticsSummary,  isLoading: smLoad } = useGetAnalyticsQuery(sessionData.session?.id ?? "");

  const totalRevenue   = analyticsSummary?.reduce((acc, item) => acc + item.revenue, 0) ?? 0;
  const totalTasks     = analyticsSummary?.reduce((acc, item) => acc + item.tasks, 0) ?? 0;
  const completedTasks = analyticsSummary?.reduce((acc, item) => acc + item.completed, 0) ?? 0;
  const aiPromptsUsed  = analyticsSummary?.reduce((acc, item) => acc + item.aiUsage, 0) ?? 0;
  const teamProductivity = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const revenueChange = 12.4;
  const tasksChange = 8.1;
  const productivityChange = 5.3;
  const aiUsageChange=      22.7;


  const RANGES: Array<{ id: DateRange; label: string }> = [
    { id: '7d', label: '7 days' }, { id: '30d', label: '30 days' },
    { id: '90d', label: '90 days' }, { id: '1y', label: '1 year' },
  ];

  // Task status pie data
  const statusData = tasks ? ['todo','inprogress','review','done'].map((s, i) => ({
    name: STATUS_CONFIG[s as keyof typeof STATUS_CONFIG].label,
    value: tasks.filter(t => t.status === s).length,
    color: PIE_COLORS[i],
  })).filter(d => d.value > 0) : [];

  // Priority bar data
  const priorityData = tasks ? ['low','medium','high','critical'].map(p => ({
    priority: PRIORITY_CONFIG[p as keyof typeof PRIORITY_CONFIG].label,
    count:    tasks.filter(t => t.priority === p).length,
    color:    PRIORITY_CONFIG[p as keyof typeof PRIORITY_CONFIG].dot,
  })) : [];

  return (
    <div className="space-y-6">
      {/* Header + date range */}
      <div className="flex items-center justify-between">
        <div />
        <div className="flex items-center gap-1 p-1 rounded-xl" style={{ background: 'rgba(198,161,91,0.05)', border: '1px solid rgba(198,161,91,0.1)' }}>
          {RANGES.map(r => (
            <button key={r.id} onClick={() => setRange(r.id)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                background: range === r.id ? 'rgba(198,161,91,0.15)' : 'transparent',
                color: range === r.id ? GOLD : MUTED,
                border: range === r.id ? '1px solid rgba(198,161,91,0.3)' : '1px solid transparent',
              }}>
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* KPI cards */}
      {!smLoad && analyticsSummary && (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
          {[
            { icon: <BarChart3 className="w-5 h-5" style={{ color: GOLD }} />,  label: 'Total Revenue',     value: fCurrency(totalRevenue), change: revenueChange,      accent: GOLD  },
            { icon: <Target    className="w-5 h-5" style={{ color: OLIVE }} />, label: 'Productivity',      value: `${teamProductivity}%`,  change: productivityChange, accent: OLIVE },
            { icon: <TrendingUp className="w-5 h-5" style={{ color: CHAMP }} />, label: 'Tasks Completed',  value: String(completedTasks),  change: tasksChange,        accent: CHAMP },
            { icon: <Zap       className="w-5 h-5" style={{ color: '#D4B87A' }} />, label: 'AI Prompts',    value: String(aiPromptsUsed),   change: aiUsageChange,      accent: '#D4B87A' },
          ].map(c => (
            <div key={c.label} className="card p-5">
              <div className="p-2.5 rounded-xl w-fit mb-3" style={{ background: c.accent + '15', border: `1px solid ${c.accent}25` }}>
                {c.icon}
              </div>
              <p className="text-2xl font-black text-ivory mb-0.5" style={{ fontFamily: 'Outfit,sans-serif' }}>{c.value}</p>
              <p className="text-xs" style={{ color: MUTED }}>{c.label}</p>
              <p className="text-xs mt-1 font-semibold" style={{ color: c.change >= 0 ? '#6E7A5A' : '#f87171' }}>
                {c.change >= 0 ? '+' : ''}{c.change ? c.change.toFixed(1) : 0}% vs last period
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Main charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Revenue trend */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-ivory mb-5" style={{ fontFamily: 'Outfit,sans-serif' }}>Revenue Trend</h3>
          {sLoad ? <div className="skeleton h-52" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={stats ?? []}>
                <defs>
                  <linearGradient id="rGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor={GOLD}  stopOpacity={0.3} />
                    <stop offset="95%" stopColor={GOLD}  stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(198,161,91,0.07)" />
                <XAxis dataKey="date" tickFormatter={v => v.slice(5)} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <YAxis tickFormatter={v => fCurrency(v as number)} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="revenue" name="Revenue" stroke={GOLD} strokeWidth={2.5} fill="url(#rGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Tasks vs Completed */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-ivory mb-5" style={{ fontFamily: 'Outfit,sans-serif' }}>Tasks Overview</h3>
          {sLoad ? <div className="skeleton h-52" /> : (
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={stats ?? []}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(198,161,91,0.07)" />
                <XAxis dataKey="date" tickFormatter={v => v.slice(5)} tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', color: MUTED }} />
                <Line type="monotone" dataKey="tasks"     name="Total"     stroke={CHAMP} strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="completed" name="Completed"  stroke={OLIVE} strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Task by status — Pie */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-ivory mb-5" style={{ fontFamily: 'Outfit,sans-serif' }}>Tasks by Status</h3>
          {tLoad ? <div className="skeleton h-52" /> : (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width="60%" height={180}>
                <PieChart>
                  <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                    {statusData.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {statusData.map(d => (
                  <div key={d.name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ background: d.color }} />
                    <span className="text-xs text-ivory">{d.name}</span>
                    <span className="text-xs ml-auto font-bold" style={{ color: MUTED }}>{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Priority distribution */}
        <div className="card p-5">
          <h3 className="text-sm font-bold text-ivory mb-5" style={{ fontFamily: 'Outfit,sans-serif' }}>Tasks by Priority</h3>
          {tLoad ? <div className="skeleton h-52" /> : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={priorityData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(198,161,91,0.07)" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="priority" tick={{ fontSize: 10, fill: MUTED }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="count" name="Tasks" radius={[0, 4, 4, 0]}>
                  {priorityData.map((entry, i) => <Cell key={i} fill={entry.color} fillOpacity={0.85} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
