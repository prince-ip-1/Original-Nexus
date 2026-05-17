import { useState, } from 'react';
import { 
  DndContext, 
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  pointerWithin,
} from '@dnd-kit/core';
import type { DragStartEvent, DragOverEvent, DragEndEvent } from '@dnd-kit/core';
import { sortableKeyboardCoordinates, arrayMove } from '@dnd-kit/sortable';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Search, SlidersHorizontal, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDebounce } from '../hooks/useDebounce';
import { KanbanCardGhost } from '@/components/kanban/KanbanCard';
import { DroppableColumn } from '@/components/kanban/DroppableColumn';
import { TaskModal } from '@/components/kanban/TaskModal';
import type { Task, TaskStatus, TaskPriority } from '@/lib/types';
import { cn } from '@/lib/utils';
// import { useTasksQuery } from '@/store/featuers/task/taskApi';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import { useMoveTaskMutation, useTasksQuery } from '@/store/featuers/task/taskApi';

// ── Column config ──────────────────────────────────────────────────────────
const COLUMNS: { id: TaskStatus; label: string; accent: string; glowColor: string }[] = [
  { id: 'todo',       label: 'To Do',       accent: 'rgba(160,148,120,0.6)', glowColor: 'rgba(160,148,120,0.08)' },
  { id: 'inprogress', label: 'In Progress', accent: '#C6A15B',              glowColor: 'rgba(198,161,91,0.10)'  },
  { id: 'review',     label: 'Review',      accent: '#D4B87A',              glowColor: 'rgba(212,184,122,0.08)' },
  { id: 'testing',     label: 'Testing',       accent: '#5BC69A',              glowColor: 'rgba(91,198,154,0.08)' },
  { id: 'done',       label: 'Done',        accent: '#6E9A5A',              glowColor: 'rgba(110,154,90,0.08)'  },
];

// ── KanbanPage ─────────────────────────────────────────────────────────────
export function KanbanPage() {
  const sessionData = useSelector((state:RootState) => state.userDetail)
  const { data:initialTasks, isLoading: loading } = useTasksQuery(sessionData.session?.id ?? "");

  // const { data:initialTasks, isLoading: loading } = useSelector((state: RootState) => (state.tasks));

  // const dispatch = useDispatch<AppDispatch>();

  const [moveTask] = useMoveTaskMutation();

  const [search, setSearch]           = useState('');
  const [priorityFilter, setPriority] = useState<TaskPriority | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [modalTask, setModalTask]     = useState<Task | null | 'new'>(null);
  
  // We keep tasks in local state for optimistic UI updates during drag
  const [localTasks, setLocalTasks]   = useState<Task[] | null>(null);
  const [activeTask, setActiveTask]   = useState<Task | null>(null);
  
  const debouncedSearch = useDebounce(search, 250);
  const tasksToRender = localTasks ?? initialTasks ?? [];


  // Filter
  const filtered = tasksToRender?.filter((t: Task) => {
    const matchSearch   = !debouncedSearch
      || t.title.toLowerCase().includes(debouncedSearch.toLowerCase())
      || t.tags?.some((tag: string) => tag.includes(debouncedSearch.toLowerCase()));
    const matchPriority = priorityFilter === 'all' || t.priority === priorityFilter;
    return matchSearch && matchPriority;
  });

  const byColumn = (colId: TaskStatus) => filtered.filter((t: Record<string, string>) => t.status === colId);


  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // ── DnD Handlers ──────────────────────────────────────────────────────────
  const onDragStart = (event: DragStartEvent) => {
    const { active } = event;
    if (active.data.current?.type === 'Task') {
      setActiveTask(active.data.current.task);
    }
    // Initialize localTasks if not already done so we can mutate safely
    if (!localTasks && initialTasks) {
      setLocalTasks(initialTasks);
    }
  };

  const onDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    
    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const isActiveTask = active.data.current?.type === 'Task';
    const isOverTask = over.data.current?.type === 'Task';
    const isOverColumn = over.data.current?.type === 'column'; // Check DroppableColumn.tsx data type

    if (!isActiveTask) return;

    // Dropping a task over another task
    if (isActiveTask && isOverTask) {
      setLocalTasks(currentTasks => {
        if (!currentTasks) return currentTasks;
        
        const activeIndex = currentTasks.findIndex(t => t.id === activeId);
        const overIndex = currentTasks.findIndex(t => t.id === overId);

        if (currentTasks[activeIndex].status !== currentTasks[overIndex].status) {
          const updatedTasks = [...currentTasks];
          updatedTasks[activeIndex] = {
            ...updatedTasks[activeIndex],
            status: currentTasks[overIndex].status
          };
          return arrayMove(updatedTasks, activeIndex, overIndex);
        }

        if (activeIndex !== overIndex) {
          return arrayMove(currentTasks, activeIndex, overIndex);
        }
        return currentTasks;
      });
    }

    // Dropping a task over a column (empty space)

    if (isActiveTask && isOverColumn) {
      setLocalTasks(currentTasks => {
        if (!currentTasks) return currentTasks;

        const activeIndex = currentTasks.findIndex(t => t.id === activeId);
        const activeTask = currentTasks[activeIndex];

        if (activeTask.status !== overId) {
          // Remove from old column and append to new column
          const updatedTasks = [...currentTasks];
          updatedTasks[activeIndex] = { ...activeTask, status: overId as TaskStatus };
          return updatedTasks; // just return updated tasks; DnD will re-render
        }

        return currentTasks;
      });
    }
  };

  const onDragEnd = async (event: DragEndEvent) => {
    setActiveTask(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Optional: make API call if column changed
    const originalTask = initialTasks?.find((t: {id: string}) => t.id === activeId);
    const currentTask = localTasks?.find(t => t.id === activeId);
    
    if (originalTask && currentTask && originalTask.status !== currentTask.status) {
      try {
        // await taskService.move(activeId, currentTask.status);
        await moveTask(currentTask);
        toast.success(`Moved to "${COLUMNS.find(c => c.id === currentTask.status)?.label}"`);
      } catch {
        // Revert on failure
        setLocalTasks(initialTasks);
        toast.error('Failed to move task');
      }
    }

    if (activeId === overId) return;

    setLocalTasks(currentTasks => {
      if (!currentTasks) return currentTasks;
      
      const activeIndex = currentTasks.findIndex(t => t.id === activeId);
      const overIndex = currentTasks.findIndex(t => t.id === overId);
      
      if (activeIndex !== -1 && overIndex !== -1) {
        return arrayMove(currentTasks, activeIndex, overIndex);
      }
      return currentTasks;
    });
  };

  const handleSave = async () => {
    setLocalTasks(null);
    // await refetch();
    setModalTask(null);
  };

  const hasFilters = priorityFilter !== 'all' || !!search;

  return (
    <div className="flex flex-col h-full -mx-2 relative" onClick={() => setShowFilters(false)}>

      {/* Ambient glow */}
      <div
        className="absolute inset-0 pointer-events-none z-0"
        style={{ background: 'radial-gradient(ellipse 70% 40% at 50% 20%, rgba(198,161,91,0.06) 0%, transparent 70%)' }}
      />

      {/* Toolbar */}
      <div
        className="relative z-10 mx-2 mb-4 rounded-2xl p-3 flex items-center gap-2 flex-wrap"
        style={{
          background:     'rgba(18,21,28,0.8)',
          border:         '1px solid rgba(198,161,91,0.08)',
          backdropFilter: 'blur(12px)',
          boxShadow:      '0 4px 24px rgba(0,0,0,0.3)',
        }}
       
      >
        {/* Search */}
        <div className="relative flex-1 min-w-40">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'rgba(198,161,91,0.35)' }} />
          <input
            type="text"
            className="input pl-9 py-2 text-sm w-full"
            placeholder="Search tasks, tags…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        {/* Filter toggle */}
        <button
          onClick={e => { e.stopPropagation(); setShowFilters(v => !v); }}
          className={cn('btn-ghost text-xs gap-1.5 py-2 relative z-100', showFilters && 'text-gold-500')}
          style={{ color: hasFilters ? '#C6A15B' : undefined }}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Filters
          {hasFilters && <span className="w-1.5 h-1.5 rounded-full" style={{ background: '#C6A15B' }} />}

          {/* Priority filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ borderColor: 'rgba(198,161,91,0.07)' }}
              // className="flex gap-1.5 flex-wrap w-full pt-2 border-t"
              className="absolute overflow-hidden top-full mt-1 left-0 w-48 bg-[rgba(18,22,30,0.97)] border border-[rgba(198,161,91,0.07)] rounded-xl shadow-lg flex flex-col gap-1.5 p-2 z-100"
              onClick={e => e.stopPropagation()} 
            >
              {(['all', 'low', 'medium', 'high', 'critical'] as const).map(p => (
                <button
                  key={p}
                  onClick={() => setPriority(p)}
                  className="px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all duration-150 cursor-pointer"
                  style={{
                    background:  priorityFilter === p ? 'rgba(198,161,91,0.14)' : 'rgba(198,161,91,0.04)',
                    border:      '1px solid',
                    borderColor: priorityFilter === p ? 'rgba(198,161,91,0.4)'  : 'rgba(198,161,91,0.09)',
                    color:       priorityFilter === p ? '#C6A15B'               : 'rgba(229,211,179,0.45)',
                  }}
                >
                  {p === 'all' ? 'All priorities' : p}
                </button>
              ))}
              {hasFilters && (
                <button onClick={() => { setSearch(''); setPriority('all'); }} className="btn-ghost text-xs gap-1">
                  <X className="w-3 h-3" /> Clear
                </button>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        </button>

        {/* New task */}
        <button onClick={() => setModalTask('new')} className="btn-gold text-xs py-2 gap-1.5 ml-auto">
          <Plus className="w-3.5 h-3.5" /> New Task
        </button>

        
      </div>

      {/* Board */}
      {loading ? (
        <div className="flex gap-4 mx-2 pb-4 overflow-x-auto">
          {COLUMNS.map(col => (
            <div key={col.id} className="min-w-[300px] max-w-[300px] space-y-2">
              <div className="skeleton h-10 w-full rounded-xl" />
              {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-28 w-full rounded-xl" />)}
            </div>
          ))}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={onDragStart}
          onDragOver={onDragOver}
          onDragEnd={onDragEnd}
        >
          <div className="flex gap-4 mx-2 pb-4 overflow-x-auto flex-1 relative z-2 h-full max-h-[calc(100vh-12rem)] min-h-[calc(100vh-12rem)] overflow-y-hidden">
            {COLUMNS.map(col => (
              <DroppableColumn
                key={col.id}
                colId={col.id}
                label={col.label}
                accent={col.accent}
                glowColor={col.glowColor}
                tasks={byColumn(col.id)}
                // activeTask={activeTask}
                onAddTask={() => setModalTask('new')}
                onCardClick={task => setModalTask(task)}
              />
            ))}
          </div>

          <DragOverlay>
            {activeTask ? <KanbanCardGhost task={activeTask} /> : null}
          </DragOverlay>
        </DndContext>
      )}

      {/* Task Modal */}
      <AnimatePresence>
        {modalTask !== null && (
          <TaskModal
            task={modalTask === 'new' ? null : modalTask}
            uid={sessionData.session?.id ?? ""}
            onClose={() => setModalTask(null)}
            onSave={handleSave}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
