// ── src/features/kanban/KanbanCard.tsx ─────────────────────────────────────
import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, Tag, GripHorizontal } from 'lucide-react';
import type { Task } from '@/lib/types';
import { PRIORITY_CONFIG, fDate, isOverdue, isDueToday } from '@/lib/format';

interface KanbanCardProps {
  task:    Task;
  index:   number;
  onClick: () => void;
}

// Ghost-only card rendered inside DragOverlay
export function KanbanCardGhost({ task }: { task: Task }) {
  const pc      = PRIORITY_CONFIG[task.priority];
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <div
      className="rounded-xl p-3.5 select-none w-[300px] glass-card overflow-hidden"
      style={{
        // background: 'rgba(26,29,36,0.98)',
        border:     '1px solid rgba(198,161,91,0.55)',
        boxShadow:  '0 20px 60px rgba(0,0,0,0.7), 0 0 0 1px rgba(198,161,91,0.25)',
        transform:  'rotate(2deg) scale(1.04)',
        height: '120px'
      }}
    >
      <div className="flex items-start gap-2 mb-2">
        <span className="badge text-[10px] flex-shrink-0 mt-0.5"
          style={{ background: pc.bg, borderColor: pc.border, color: pc.color }}>
          {pc.label}
        </span>
      </div>
      <p className="text-sm font-semibold text-ivory leading-snug mb-1">{task.title}</p>
      {task.description && (
        <p className="text-xs mb-2.5 leading-relaxed" style={{ color: 'rgba(229,211,179,0.4)' }}>
          {task.description.slice(0, 60)}{task.description.length > 60 ? '…' : ''}
        </p>
      )}
      <div className="flex items-center gap-1 text-[10px] mt-2"
        style={{ color: overdue ? '#f87171' : 'rgba(229,211,179,0.35)' }}>
        <Calendar className="w-3 h-3" />
        {task.dueDate ? fDate(task.dueDate) : 'No date'}
      </div>
    </div>
  );
}

// Main sortable card — mirrors reference TaskCard pattern
export function KanbanCard({ task, onClick }: KanbanCardProps) {
  const pc       = PRIORITY_CONFIG[task.priority];
  const overdue  = isOverdue(task.dueDate, task.status);
  const dueToday = isDueToday(task.dueDate);

  const {
    setNodeRef,
    attributes,
    listeners,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id:   task.id,
    data: { type: 'Task', task },
  });

  const style: React.CSSProperties = {
    transition,
    transform: CSS.Transform.toString(transform),
  };

  // Placeholder shown in original position while dragging (same as reference)
  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={{
          ...style,
          height:       '120px',
          opacity:      0.3,
          border:       '2px dashed rgba(198,161,91,0.35)',
          // background:   'rgba(198,161,91,0.03)',
          borderRadius: '12px',
        }}
      />
    );
  }

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        borderColor:     'rgba(198,161,91,0.08)',
        boxShadow:  '0 2px 12px rgba(0,0,0,0.3)',
        height:       '200px',
        // marginBottom:       '200px',
      }}
      onClick={onClick}
      className="group glass-card flex flex-col rounded-xl p-3.5 mb-4 overflow-hidden cursor-pointer select-none transition-colors relative hover:border-[rgba(198,161,91,0.25)]"
    >
      {/* Hover shimmer line */}
      <div
        className="absolute inset-x-0 top-0 h-[1px] rounded-t-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        style={{ background: 'linear-gradient(90deg, transparent, rgba(198,161,91,0.5), transparent)' }}
      />

      {/* Drag handle — visible on hover, listeners attached here only */}
      <div
        {...attributes}
        {...listeners}
        className="absolute left-0 top-0 right-0 h-6 flex items-center justify-center opacity-1000 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing z-10"
        style={{ color: 'rgba(198,161,91,0.5)' }}
        onClick={e => e.stopPropagation()}
      >
        <GripHorizontal className="w-3.5 h-3.5" />
      </div>

      <div className="">
        {/* Priority badge */}
        <div className="flex items-start gap-2 mb-2">
          <span className="badge text-[10px] flex-shrink-0"
            style={{ background: pc.bg, borderColor: pc.border, color: pc.color }}>
            {pc.label}
          </span>
        </div>

        {/* Title */}
        <p className="text-sm font-semibold leading-snug mb-1.5 pr-6"
          style={{ color: 'rgba(229,211,179,0.92)' }}>
          {task.title}
        </p>

        {/* Description */}
        {task.description && (
          <p className="text-xs mb-2.5 leading-relaxed"
            style={{ color: 'rgba(229,211,179,0.38)' }}>
            {task.description.slice(0, 70)}{task.description.length > 70 ? '…' : ''}
          </p>
        )}

        {/* Tags */}
        {task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-2.5">
            {task.tags.slice(0, 3).map(tag => (
              <span key={tag}
                className="flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 rounded"
                style={{ background: 'rgba(198,161,91,0.07)', color: 'rgba(198,161,91,0.6)', border: '1px solid rgba(198,161,91,0.12)' }}>
                <Tag className="w-2 h-2" /> {tag}
              </span>
            ))}
            {task.tags.length > 3 && (
              <span className="text-[10px]" style={{ color: 'rgba(198,161,91,0.35)' }}>
                +{task.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-2 border-t"
          style={{ borderColor: 'rgba(198,161,91,0.07)' }}>
          <div className="flex items-center gap-1 text-[10px]"
            style={{ color: overdue ? '#f87171' : dueToday ? '#C6A15B' : 'rgba(229,211,179,0.3)' }}>
            <Calendar className="w-3 h-3" />
            {task.dueDate ? fDate(task.dueDate) : 'No date'}
          </div>
          {overdue && (
            <span className="text-[9px] font-bold px-1.5 py-0.5 rounded"
              style={{ background: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.2)', color: '#f87171' }}>
              OVERDUE
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
