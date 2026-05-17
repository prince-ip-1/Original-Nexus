  // ── src/features/kanban/TaskModal.tsx ─────────────────────────────────────
  import React, { useState } from 'react';
  import { motion } from 'framer-motion';
  import { X, Calendar, Tag as TagIcon, Plus, Trash2, AlertCircle } from 'lucide-react';
  import toast from 'react-hot-toast';
  import { z } from 'zod';
  import type { Task, TaskPriority, TaskStatus } from '@/lib/types';
  import { useAddTaskMutation, useDeleteTaskMutation, useUpdateTaskMutation } from '@/store/featuers/task/taskApi';

  const schema = z.object({
    title:    z.string().min(2, 'Title must be at least 2 characters'),
    priority: z.enum(['low', 'medium', 'high', 'critical']),
    status:   z.enum(['todo', 'inprogress', 'review', 'done']),
  });

  interface TaskModalProps {
    task:Task | null;
    uid:string | null;
    onClose: () => void;
    onSave:  () => void;
  }

  const LABEL = 'label';
  const INPUT = 'input text-sm';

  export function TaskModal({ task, uid, onClose, onSave }: TaskModalProps) {
    const isNew = !task;

    const [addTask] = useAddTaskMutation();
    const [updateTask] = useUpdateTaskMutation();
    const [deleteTask] = useDeleteTaskMutation();

    const [form, setForm] = useState({
      uid: uid,
      title:       task?.title       ?? '',
      description: task?.description ?? '',
      status:      (task?.status      ?? 'todo') as TaskStatus,
      priority:    (task?.priority    ?? 'medium') as TaskPriority,
      dueDate:     task?.dueDate      ?? new Date().toISOString(),
      tags:        task?.tags         ?? [] as string[],
      assigneeId: "dJyNHEbTqmA",
    });
    const [tagInput, setTagInput] = useState('');
    const [errors, setErrors]     = useState<Record<string, string>>({});
    const [loading, setLoading]   = useState(false);

    const addTag = () => {
      const t = tagInput.trim().toLowerCase();
      if (t && !form.tags.includes(t)) {
        setForm(f => ({ ...f, tags: [...f.tags, t] }));
        setTagInput('');
      }
    };


    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      const result = schema.safeParse(form);
      if (!result.success) {
        const errs: Record<string, string> = {};
        result.error.issues.forEach(err => { errs[err.path[0] as string] = err.message; });
        setErrors(errs);
        return;
      }
      
      setLoading(true);
      onSave();
      try {
        if (isNew) {
          await addTask(form).unwrap();
          toast.success('Task created!');
        } else {
          // await taskService.update(task!.id, form);
          const newFormData = {
            ...form, id: task!.id
          }
          await updateTask(newFormData);
          toast.success('Task updated!');
        }
      } catch (err: unknown) {
        if(err instanceof Error) toast.error(err.message || "Something went wrong!!");
        else toast.error('Failed to save task');
      } finally  { setLoading(false); }
    };

    const handleDelete = async () => {
      if (!task) return;

      const data = {id: `${task.id}`, uid:uid}
      setLoading(true);
      onSave();
      try {
        await deleteTask(data);
      } catch {
        toast.error('Failed to delete'); 
      } finally { setLoading(false); }
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(15,17,21,0.75)', backdropFilter: 'blur(8px)' }}
        onClick={e => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 16 }}
          transition={{ duration: 0.2 }}
          className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl"
          style={{ background: '#1A1D24', border: '1px solid rgba(198,161,91,0.2)', boxShadow: '0 24px 64px rgba(0,0,0,0.7)' }}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'rgba(198,161,91,0.1)' }}>
            <h2 className="text-base font-bold text-ivory" style={{ fontFamily: 'Outfit,sans-serif' }}>
              {isNew ? 'New Task' : 'Edit Task'}
            </h2>
            <div className="flex items-center gap-2">
              {!isNew && (
                <button onClick={handleDelete} disabled={loading} className="btn-danger text-xs py-1.5">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              )}
              <button onClick={onClose} className="btn-ghost w-8 h-8 p-0 justify-center rounded-lg">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-5 space-y-4">
            {/* Title */}
            <div>
              <label className={LABEL}>Title *</label>
              <input className={INPUT} placeholder="What needs to be done?" value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))} />
              {errors.title && (
                <p className="flex items-center gap-1 text-xs text-red-400 mt-1">
                  <AlertCircle className="w-3 h-3" />{errors.title}
                </p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className={LABEL}>Description</label>
              <textarea className={`${INPUT} resize-none`} rows={3} placeholder="Add more context…"
                value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} />
            </div>

            {/* Status + Priority */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={LABEL}>Status</label>
                <select className={`${INPUT} cursor-pointer`} value={form.status}
                  onChange={e => setForm(f => ({ ...f, status: e.target.value as TaskStatus }))}>
                  <option value="todo">To Do</option>
                  <option value="inprogress">In Progress</option>
                  <option value="review">Review</option>
                  <option value="done">Done</option>
                </select>
              </div>
              <div>
                <label className={LABEL}>Priority</label>
                <select className={`${INPUT} cursor-pointer`} value={form.priority}
                  onChange={e => setForm(f => ({ ...f, priority: e.target.value as TaskPriority }))}>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>

            {/* Due date */}
            <div>
              <label className={LABEL}>Due date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(198,161,91,0.4)' }} />
                <input type="date" className={`${INPUT} pl-10`} 
                  value={form.dueDate ? new Date(form.dueDate).toISOString().slice(0, 10) : ''} 
                  onChange={e => setForm(f => ({ ...f, dueDate: e.target.value }))} />
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className={LABEL}>Tags</label>
              <div className="flex gap-2 mb-2">
                <div className="relative flex-1">
                  <TagIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5" style={{ color: 'rgba(198,161,91,0.4)' }} />
                  <input className={`${INPUT} pl-9`} placeholder="Add a tag…" value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} />
                </div>
                <button type="button" onClick={addTag} className="btn-outline text-xs px-3">
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
              {form.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {form.tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg cursor-pointer transition-all"
                      style={{ background: 'rgba(198,161,91,0.1)', border: '1px solid rgba(198,161,91,0.2)', color: '#C6A15B' }}
                      onClick={() => setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }))}>
                      {tag} <X className="w-2.5 h-2.5" />
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="btn-outline flex-1">Cancel</button>
              <button type="submit" disabled={loading} className="btn-gold flex-1">
                {loading
                  ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-matte/40 border-t-matte rounded-full animate-spin" /> Saving…</span>
                  : isNew ? 'Create Task' : 'Save Changes'
                }
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }
