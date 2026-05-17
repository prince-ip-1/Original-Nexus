// ── src/types/index.ts ─────────────────────────────────────────────────────
// All shared TypeScript types for the Nexus platform.
// No `any` types — strict TypeScript throughout.
// ─────────────────────────────────────────────────────────────────────────────

/* ── Auth ──────────────────────────────────────────────────────────────── */
export interface User {
  id:        string;
  first_name:   string;
  last_name:   string;
  email:     string;
  password:  string;   // SHA-256 hash stored in db.json
  role:      'admin' | 'member' | 'viewer' | '';
  avatar?:   string;
  createdAt: string;
  access_token: string;
  error?: string;
  user: {
    id: string
  }
}

export interface AuthSession {
  id?: string;
  first_name?:   string;
  last_name?:   string;
  email?:  string;
  role?:   User['role'];
  error?: string;
  // token: string;
}

/* ── Task / Kanban ─────────────────────────────────────────────────────── */
export type TaskStatus   = 'todo' | 'inprogress' | 'review' | 'testing'| 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id:          string;
  uid:          string;
  title:       string;
  description: string;
  status:      TaskStatus;
  priority:    TaskPriority;
  tags:        string[];
  assigneeId:  string | null;
  projectId:   string | null;
  dueDate:     string | null;
  createdAt:   string;
  updatedAt:   string;
}

/* ── Project ───────────────────────────────────────────────────────────── */
export interface Project {
  id:          string;
  name:        string;
  description: string;
  color:       string;
  status:      'active' | 'archived' | 'completed';
  createdAt:   string;
}

/* ── Team Member ───────────────────────────────────────────────────────── */
export interface TeamMember {
  id:         string;
  userId:     string;
  name:       string;
  email:      string;
  role:       'admin' | 'member' | 'viewer';
  department: string;
  avatar?:    string;
  status:     'online' | 'offline' | 'away';
  joinedAt:   string;
  tasksCount: number;
}

/* ── Notification ──────────────────────────────────────────────────────── */
export type NotificationType = 'task' | 'mention' | 'comment' | 'system' | 'alert';

export interface Notification {
  id:        string;
  type:      NotificationType;
  title:     string;
  message:   string;
  read:      boolean;
  userId:    string;
  link?:     string;
  createdAt: string;
}

/* ── Analytics ─────────────────────────────────────────────────────────── */
export interface DailyStat {
  date:       string;  // ISO date string
  tasks:      number;
  completed:  number;
  revenue:    number;
  aiUsage:    number;
}

export interface AnalyticsSummary {
  totalRevenue:      number;
  totalTasks:        number;
  completedTasks:    number;
  teamProductivity:  number;   // 0–100
  aiPromptsUsed:     number;
  activeProjects:    number;
  revenueChange:     number;   // % vs last period
  tasksChange:       number;
  productivityChange:number;
  aiUsageChange:     number;
}

/* ── AI Prompt Vault ───────────────────────────────────────────────────── */
export type PromptCategory =
  | 'writing'
  | 'coding'
  | 'analysis'
  | 'marketing'
  | 'design'
  | 'research'
  | 'other';

export interface Prompt {
  id:          string;
  title:       string;
  content:     string;
  category:    PromptCategory;
  tags:        string[];
  favorite:    boolean;
  useCount:    number;
  createdAt:   string;
  updatedAt:   string;
}

/* ── UI State ──────────────────────────────────────────────────────────── */
export interface KanbanFilters {
  search:     string;
  priority:   TaskPriority | 'all';
  assigneeId: string | 'all';
  projectId:  string | 'all';
  tags:       string[];
}

export type DateRange = '7d' | '30d' | '90d' | '1y';

/* ── API Response wrapper ──────────────────────────────────────────────── */
export interface ApiResponse<T> {
  data:    T;
  message: string;
  status:  'success' | 'error';
}


export type registerForm = {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  role: string;
}

export type loginForm = {
  email: string;
  password: string;
}

export type loginResponse = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  role: User['role'];
}

export interface RTKError {
  status?: number;
  data?: string;
}



export interface Analytic {
  date: string;
  tasks: number;
  completed: number;
  revenue: number;
  aiUsage: number;
  uid: string;
  id: string;
}


export interface DroppableColumnProps {
  colId:    TaskStatus;
  color:    string;
  tasks:    Task[];
  onAddTask: () => void;
  onCardClick: (task: Task) => void;
}
