import { useState } from "react";
import { motion } from 'framer-motion';
import type { PromptCategory } from "@/lib/types";
import { useCreatePromptMutation } from "@/store/featuers/promptVault/promptVaultApi";
import { CATEGORY_CONFIG } from '@/lib/format';
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import type { RootState } from "@/store/store";
import { Plus, X } from "lucide-react";



export default function PromptModal({ onClose, onSave }: { onClose: () => void; onSave: () => void }) {
    const sessionData = useSelector((state: RootState) => state.userDetail);
    const [createPrompt, {isLoading:loading}] = useCreatePromptMutation();
    const [form, setForm] = useState({ title: '', content: '', category: 'other' as PromptCategory, tags: [] as string[], favorite: false });
    const [tagInput, setTagInput] = useState('');
    // const [loading, setLoading]  = useState(false);

    const addTag = () => {
      const t = tagInput.trim().toLowerCase();
      if (t && !form.tags.includes(t)) { setForm(f => ({ ...f, tags: [...f.tags, t] })); setTagInput(''); }
    };

    const handleSave = async () => {
      if (!form.title.trim() || !form.content.trim()) { toast.error('Title and content are required'); return; }
      // setLoading(true);
      try { 
        // await promptService.create(form);
        onClose();
        await createPrompt({formData: form, uid: sessionData.session?.id});
        toast.success('Prompt saved!'); onSave();
      }
      catch { toast.error('Failed to save prompt'); }
      // finally { setLoading(false); }
    };

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
        style={{ background: 'rgba(15,17,21,0.75)', backdropFilter: 'blur(8px)' }}
        onClick={e => e.target === e.currentTarget && onClose()}>
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
          className="w-full max-w-lg rounded-2xl" style={{ background: '#1A1D24', border: '1px solid rgba(198,161,91,0.2)', boxShadow: '0 24px 64px rgba(0,0,0,0.7)' }}>
          <div className="flex items-center justify-between p-5 border-b" style={{ borderColor: 'rgba(198,161,91,0.1)' }}>
            <h2 className="text-base font-bold text-ivory" style={{ fontFamily: 'Outfit,sans-serif' }}>New Prompt</h2>
            <button onClick={onClose} className="btn-ghost w-8 h-8 p-0 justify-center"><X className="w-4 h-4" /></button>
          </div>
          <div className="p-5 space-y-4">
            <div><label className="label">Title</label><input className="input" placeholder="e.g. Executive summary writer" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} /></div>
            <div>
              <label className="label">Category</label>
              <select className="input cursor-pointer" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value as PromptCategory }))}>
                {Object.entries(CATEGORY_CONFIG).map(([id, cfg]) => <option key={id} value={id}>{cfg.emoji} {cfg.label}</option>)}
              </select>
            </div>
            <div><label className="label">Prompt content</label><textarea className="input resize-none" rows={6} placeholder="Write your prompt here. Use [PLACEHOLDERS] for variables." value={form.content} onChange={e => setForm(f => ({ ...f, content: e.target.value }))} /></div>
            <div>
              <label className="label">Tags</label>
              <div className="flex gap-2">
                <input className="input flex-1" placeholder="Add tag + Enter" value={tagInput} onChange={e => setTagInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag(); } }} />
                <button type="button" onClick={addTag} className="btn-outline px-3"><Plus className="w-3.5 h-3.5" /></button>
              </div>
              {form.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {form.tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg cursor-pointer"
                      style={{ background: 'rgba(198,161,91,0.1)', border: '1px solid rgba(198,161,91,0.2)', color: '#C6A15B' }}
                      onClick={() => setForm(f => ({ ...f, tags: f.tags.filter(t => t !== tag) }))}>
                      {tag} <X className="w-2.5 h-2.5" />
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <button onClick={onClose} className="btn-outline flex-1">Cancel</button>
              <button onClick={handleSave} disabled={loading} className="btn-gold flex-1">
                {loading ? 'Saving…' : 'Save Prompt'}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    );
}
