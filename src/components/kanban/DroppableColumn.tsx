import React, { useState, useRef } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, Layers, ArrowUpDown, Check, X } from 'lucide-react';
import { KanbanCard } from './KanbanCard';
import type { Task, TaskStatus } from '@/lib/types';
import { cn } from '@/lib/utils';


export type SortKey = 'none' | 'priority' | 'dueDate' | 'title';

const PRIORITY_ORDER: Record<string, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'none', label: 'Default order' },
  { key: 'priority', label: 'Priority' },
  { key: 'dueDate', label: 'Due date' },
  { key: 'title', label: 'Title (A–Z)' },
];

function sortTasks(tasks: Task[], key: SortKey): Task[] {
  if (key === 'none') return tasks;
  return [...tasks].sort((a, b) => {
    switch (key) {
      case 'priority':
        return PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      case 'dueDate': {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      case 'title':
        return a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });
}

interface SortDropdownProps {
  value: SortKey;
  accent: string;
  onChange: (key: SortKey) => void;
}

function SortDropdown({ value, accent, onChange }: SortDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const isActive = value !== 'none';

  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} className="relative z-100">
      {/* Trigger */}
      <button
        onClick={() => setOpen(v => !v)}
        title="Sort column"
        className="flex items-center gap-1 px-2 py-1 rounded-lg transition-all duration-150"
        style={{
          background: isActive ? `${accent}18` : 'transparent',
          border: `1px solid ${isActive ? `${accent}50` : 'rgba(198,161,91,0.1)'}`,
          color: isActive ? accent : 'rgba(198,161,91,0.35)',
        }}
        onMouseEnter={e => {
          if (!isActive) {
            (e.currentTarget as HTMLButtonElement).style.color = accent;
            (e.currentTarget as HTMLButtonElement).style.borderColor = `${accent}35`;
          }
        }}
        onMouseLeave={e => {
          if (!isActive) {
            (e.currentTarget as HTMLButtonElement).style.color = 'rgba(198,161,91,0.35)';
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(198,161,91,0.1)';
          }
        }}
      >
        <ArrowUpDown className="w-3 h-3" />
        {isActive && (
          <span className="text-[9px] font-semibold uppercase tracking-wide">
            {SORT_OPTIONS.find(o => o.key === value)?.label.split(' ')[0]}
          </span>
        )}
      </button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.96 }}
            transition={{ duration: 0.12 }}
            className="absolute top-full right-0 mt-1.5 rounded-xl overflow-hidden min-w-[148px] z-50"
            style={{
              background: 'rgba(18,22,30,0.97)',
              border: '1px solid rgba(198,161,91,0.14)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.55), 0 0 0 1px rgba(198,161,91,0.05)',
              backdropFilter: 'blur(12px)',
            }}
          >
            <div
              className="px-3 pt-2.5 pb-1.5 text-[9px] uppercase tracking-[0.14em] font-bold"
              style={{ color: 'rgba(198,161,91,0.4)' }}
            >
              Sort by
            </div>

            {SORT_OPTIONS.map((opt,index) => {
              const active = value === opt.key;
              return (
                <button
                  key={opt.key}
                  onClick={() => { onChange(opt.key); setOpen(false); }}
                  className={cn("w-full flex items-center justify-between gap-2 px-3 py-2 text-[11px] transition-all duration-100", SORT_OPTIONS.length !== index - 3 ? "border-b" : "")}
                  title={`${index}`}
                  style={{
                    background: active ? `${accent}14` : 'transparent',
                    color: active ? accent : 'rgba(229,211,179,0.6)',
                  }}
                  onMouseEnter={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(198,161,91,0.06)'; }}
                  onMouseLeave={e => { if (!active) (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                >
                  <span className={active ? 'font-semibold' : ''}>{opt.label}</span>
                  {active && <Check className="w-3 h-3 flex-shrink-0" style={{ color: accent }} />}
                </button>
              );
            })}

            {isActive && (
              <>
                <div className="mx-3 my-1" style={{ borderTop: '1px solid rgba(198,161,91,0.08)' }} />
                <button
                  onClick={() => { onChange('none'); setOpen(false); }}
                  className="w-full flex items-center gap-2 px-3 pb-2.5 pt-1 text-[10px] transition-colors duration-100"
                  style={{ color: 'rgba(198,161,91,0.35)' }}
                  onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#f87171'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = 'rgba(198,161,91,0.35)'; }}
                >
                  <X className="w-3 h-3" /> Reset sort
                </button>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export interface DroppableColumnProps {
  colId: TaskStatus;
  label: string;
  accent: string;
  glowColor: string;
  tasks: Task[];
  onAddTask: () => void;
  onCardClick: (task: Task) => void;
}

export function DroppableColumn({
  colId, label, accent, glowColor, tasks, onAddTask, onCardClick,
}: DroppableColumnProps) {
  const { setNodeRef, active: isDropTarget } = useDroppable({
    id:                colId,
    data:              { type: 'column', colId },
  });

  const [sortKey, setSortKey] = useState<SortKey>('none');

  const sortedTasks = sortTasks(tasks, sortKey);

  return (
    <div className="flex flex-col min-w-[350px] max-w-[350px] relative  z-50">
      {/* ── Header ── */}
      <div
        className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl mb-3 transition-all duration-200 z-5"
        style={{
          background: isDropTarget ? glowColor : 'rgba(18,21,28,0.6)',
          border: `1px solid ${isDropTarget ? accent : 'rgba(198,161,91,0.06)'}`,
          backdropFilter: 'blur(8px)',
        }}
      >
        <span
          className="w-2 h-2 rounded-full flex-shrink-0 transition-all duration-300"
          style={{ background: accent, boxShadow: isDropTarget ? `0 0 8px ${accent}` : 'none' }}
        />
        <h3
          className="text-[11px] font-bold uppercase tracking-[0.12em] flex-1"
          style={{ color: isDropTarget ? accent : 'rgba(229,211,179,0.55)' }}
        >
          {label}
        </h3>

        {/* Sort button */}
        <SortDropdown value={sortKey} accent={accent} onChange={setSortKey} />

        {/* Count badge */}
        <span
          className="text-[10px] font-bold px-2 py-0.5 rounded-full transition-all duration-200"
          style={{
            background: isDropTarget ? glowColor : 'rgba(198,161,91,0.06)',
            color: isDropTarget ? accent : 'rgba(198,161,91,0.45)',
            border: `1px solid ${isDropTarget ? `${accent}60` : 'rgba(198,161,91,0.1)'}`,
          }}
        >
          {tasks.length}
        </span>
      </div>

      {/* ── Drop Zone ── */}
      <div
        ref={setNodeRef}
        className='rounded-xl  p-4 overflow-hidden overflow-y-auto'
        // className="h-full min-h-[500px] max-h-[500px] relative z-50 rounded-xl p-4 flex flex-col gap-2 transition-all duration-200"
        // className="flex flex-col h-full min-h-[350px] max-h-[350px] relative z-50"
        style={{
            background: isDropTarget ? glowColor : 'rgba(14,16,22,0.4)',
            border: `1px ${isDropTarget ? 'solid' : 'dashed'} ${isDropTarget ? `${accent}60` : 'rgba(198,161,91,0.07)'}`,
            // minHeight: '200px',           // <-- ensure this is large enough
            boxShadow: isDropTarget ? `inset 0 0 30px ${glowColor}` : 'none',
            pointerEvents: 'all',         // <-- force pointer events for empty area
        }}
        >
        {/* Empty — idle */}
        {tasks.length === 0 && !isDropTarget && (
          <div className="flex flex-col items-center justify-center py-10 gap-3 flex-1">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(198,161,91,0.05)', border: '1px dashed rgba(198,161,91,0.12)' }}
            >
              <Layers className="w-4 h-4" style={{ color: 'rgba(198,161,91,0.2)' }} />
            </div>
            <p className="text-[11px]" style={{ color: 'rgba(198,161,91,0.2)' }}>Drop tasks here</p>
          </div>
        )}

        {/* Empty — dragging over */}
        {tasks.length === 0 && isDropTarget && (
          <div className="flex flex-col items-center justify-center py-10 gap-2 flex-1">
            <div
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ background: glowColor, border: `1px solid ${accent}40` }}
            >
              <Plus className="w-4 h-4" style={{ color: accent }} />
            </div>
            <p className="text-[11px] font-medium" style={{ color: accent }}>Release to drop</p>
          </div>
        )}

        {/* Cards */}
        <SortableContext items={sortedTasks.length ? sortedTasks.map(t => t.id) : [`${colId}-empty`]} strategy={verticalListSortingStrategy}>
          <AnimatePresence>
            {sortedTasks.map((task, index) => (
              <KanbanCard
                key={task.id}
                task={task}
                index={index}
                onClick={() => onCardClick(task)}
              />
            ))}
          </AnimatePresence>
        </SortableContext>

        {/* Add task */}
        <button
          onClick={onAddTask}
          className="w-full py-2.5 rounded-lg text-[11px] font-medium transition-all duration-200 flex items-center justify-center gap-1.5 mt-1"
          style={{ color: 'rgba(198,161,91,0.25)', border: '1px dashed rgba(198,161,91,0.08)', background: 'transparent' }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLButtonElement).style.color = accent;
            (e.currentTarget as HTMLButtonElement).style.borderColor = `${accent}50`;
            (e.currentTarget as HTMLButtonElement).style.background = glowColor;
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLButtonElement).style.color = 'rgba(198,161,91,0.25)';
            (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(198,161,91,0.08)';
            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
          }}
        >
          <Plus className="w-3 h-3" /> Add task
        </button>
      </div>
    </div>
  );
}
