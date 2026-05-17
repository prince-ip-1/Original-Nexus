import { format, formatDistanceToNow, isPast, isToday, parseISO } from 'date-fns';
import type { TaskPriority, TaskStatus, PromptCategory } from '@/lib/types';

/** Format ISO date string to readable date */
export function fDate(dateStr: string | null): string {
  if (!dateStr) return '—';
  return format(parseISO(dateStr), 'MMM d, yyyy');
}

/** Format ISO date string to short relative time */
export function fRelative(dateStr: string): string {
  return formatDistanceToNow(parseISO(dateStr), { addSuffix: true });
}

/** Format number to currency */
export function fCurrency(value: number, symbol = '$'): string {
  if (value >= 1_000_000) return `${symbol}${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000)     return `${symbol}${(value / 1_000).toFixed(1)}K`;
  return `${symbol}${value.toFixed(0)}`;
}

/** Format large number with K/M suffix */
export function fNumber(value: number): string {
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000)     return `${(value / 1_000).toFixed(1)}K`;
  return value.toString();
}

/** Format percent with sign */
export function fPercent(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

/** Check if task is overdue */
export function isOverdue(dueDate: string | null, status: TaskStatus): boolean {
  if (!dueDate || status === 'done') return false;
  return isPast(parseISO(dueDate));
}

/** Check if due today */
export function isDueToday(dueDate: string | null): boolean {
  if (!dueDate) return false;
  return isToday(parseISO(dueDate));
}

/** Truncate string */
export function truncate(str: string, len = 80): string {
  return str.length > len ? str.slice(0, len) + '…' : str;
}

/** Get user initials from name */
export function initials(name: string): string {
  return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
}

/** Deterministic avatar color from name */
const AVATAR_COLORS = ['#C6A15B', '#5E674D', '#8B7355', '#A0845C', '#6B7A5E'];
export function avatarColor(name: string): string {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) & 0xffffffff;
  return AVATAR_COLORS[Math.abs(h) % AVATAR_COLORS.length];
}

/** Priority config */
export const PRIORITY_CONFIG: Record<TaskPriority, { label: string; color: string; bg: string; border: string; dot: string }> = {
  low:      { label: 'Low',      color: '#5E674D', bg: 'rgba(94,103,77,0.15)',  border: 'rgba(94,103,77,0.4)',  dot: '#5E674D' },
  medium:   { label: 'Medium',   color: '#C6A15B', bg: 'rgba(198,161,91,0.15)', border: 'rgba(198,161,91,0.4)', dot: '#C6A15B' },
  high:     { label: 'High',     color: '#E5A44A', bg: 'rgba(229,164,74,0.15)', border: 'rgba(229,164,74,0.4)', dot: '#E5A44A' },
  critical: { label: 'Critical', color: '#f87171', bg: 'rgba(248,113,113,0.12)',border: 'rgba(248,113,113,0.4)',dot: '#f87171' },
};

/** Status config */
export const STATUS_CONFIG: Record<TaskStatus, { label: string; color: string; bg: string; border: string }> = {
  todo:       { label: 'To Do',       color: 'rgba(229,211,179,0.6)', bg: 'rgba(229,211,179,0.06)', border: 'rgba(229,211,179,0.2)' },
  inprogress: { label: 'In Progress', color: '#C6A15B',               bg: 'rgba(198,161,91,0.1)',   border: 'rgba(198,161,91,0.3)' },
  review:     { label: 'Review',      color: '#D4B87A',               bg: 'rgba(212,184,122,0.1)',  border: 'rgba(212,184,122,0.3)' },
  testing:    { label: 'Testing',     color: '#5BC69A',               bg: 'rgba(91,198,154,0.08)',  border: 'rgba(91,198,154,0.3)' },
  done:       { label: 'Done',        color: '#6E7A5A',               bg: 'rgba(110,122,90,0.15)',  border: 'rgba(110,122,90,0.35)' },
};

/** Prompt category config */
export const CATEGORY_CONFIG: Record<PromptCategory, { label: string; emoji: string }> = {
  writing:   { label: 'Writing',    emoji: '✍️' },
  coding:    { label: 'Coding',     emoji: '💻' },
  analysis:  { label: 'Analysis',   emoji: '📊' },
  marketing: { label: 'Marketing',  emoji: '📣' },
  design:    { label: 'Design',     emoji: '🎨' },
  research:  { label: 'Research',   emoji: '🔬' },
  other:     { label: 'Other',      emoji: '📝' },
};
