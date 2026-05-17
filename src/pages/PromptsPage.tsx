import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, Star, Copy, Sparkles, X, Tag, ChevronRight, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { useDebounce } from '@/hooks/useDebounce';
import { CATEGORY_CONFIG } from '@/lib/format';
import type { Prompt, PromptCategory } from '@/lib/types';
import { cn } from '@/lib/utils';
import { useDeletePromptMutation, usePromptUseMutation, usePromptsQuery, usePromptToggleFavoriteMutation } from '@/store/featuers/promptVault/promptVaultApi';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';
import PromptModal from '@/components/PromptModal';

const GOLD = '#C6A15B';
const MUTED = 'rgba(229,211,179,0.45)';

export function PromptsPage() {
  const sessionData = useSelector((state: RootState)=> state.userDetail);
  const { data: prompts, isLoading: loading, isFetching } = usePromptsQuery(sessionData.session?.id ?? "") as {data?: Prompt[], isLoading: boolean, isFetching: boolean};

  const [toggleFavorite] = usePromptToggleFavoriteMutation();
  const [deletePrompt] = useDeletePromptMutation();
  const [promptUse] = usePromptUseMutation();

  
  const [search, setSearch]       = useState('');
  const [category, setCategory]   = useState<PromptCategory | 'all' | 'favorites'>('all');
  const [selected, setSelected]   = useState<Prompt | null>(null);
  const [showNew, setShowNew]     = useState(false);
  const dSearch = useDebounce(search, 250);

  const filtered = (prompts ?? []).filter(p => {
    const matchSearch = !dSearch ||
      p.title.toLowerCase().includes(dSearch.toLowerCase()) ||
      p.content.toLowerCase().includes(dSearch.toLowerCase()) ||
      p.tags.some(t => t.includes(dSearch.toLowerCase()));
    const matchCat = category === 'all' || (category === 'favorites' ? p.favorite : p.category === category);
    return matchSearch && matchCat;
  });

  const copyPrompt = async (p: Prompt) => {
    await navigator.clipboard.writeText(p.content);
    await promptUse({id: p.id, uid: sessionData.session?.id, currentCount: p.useCount})
    toast.success('Prompt copied to clipboard!');
  };

  const toggleFav = async (p: Prompt) => {
    const payload = {id:p.id, uid:sessionData.session?.id, current:p.favorite};
    await toggleFavorite(payload);
    toast.success(p.favorite ? 'Removed from favorites' : 'Added to favorites');
    if (selected?.id === p.id) setSelected({ ...p, favorite: !p.favorite });

  };

  const handleDeletePrompt = async (p: Prompt) => {
    await deletePrompt({id:p.id, uid:sessionData.session?.id});
    toast.success('Prompt deleted');
    setSelected(null);

  };

  const categories: Array<{ id: PromptCategory | 'all' | 'favorites'; label: string }> = [
    { id: 'all',       label: 'All' },
    { id: 'favorites', label: '⭐ Favorites' },
    ...Object.entries(CATEGORY_CONFIG).map(([id, cfg]) => ({ id: id as PromptCategory, label: `${cfg.emoji} ${cfg.label}` })),
  ];

  return (
    <div className="flex gap-5 h-[calc(100vh-10rem)]">
      {/* Left panel */}
      <div className="flex flex-col gap-4 flex-1 min-w-0">
        {/* Search + New */}
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(198,161,91,0.4)' }} />
            <input className="input pl-10" placeholder="Search prompts…" value={search}
              onChange={e => setSearch(e.target.value)} />
          </div>
          <button onClick={() => setShowNew(true)} className="btn-gold gap-1.5">
            <Plus className="w-4 h-4" /> New Prompt
          </button>
        </div>

        {/* Category filters */}
        <div className="flex gap-1.5 flex-wrap">
          {categories.map(c => (
            <button key={c.id} onClick={() => setCategory(c.id)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                background: category === c.id ? 'rgba(198,161,91,0.12)' : 'rgba(198,161,91,0.03)',
                border: '1px solid',
                borderColor: category === c.id ? 'rgba(198,161,91,0.4)' : 'rgba(198,161,91,0.08)',
                color: category === c.id ? GOLD : MUTED,
              }}>
              {c.label}
            </button>
          ))}
        </div>

        {/* Prompt list */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-1">
          {loading ? [...Array(6)].map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-xl" />
          )) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Sparkles className="w-8 h-8" style={{ color: 'rgba(198,161,91,0.2)' }} />
              <p className="text-sm" style={{ color: MUTED }}>No prompts found</p>
            </div>
          ) : filtered.map(p => {
            const catCfg = CATEGORY_CONFIG[p.category as PromptCategory];
            return (
              <motion.div key={p.id}
                className={cn('card p-4 cursor-pointer', selected?.id === p.id && 'border-gold/30')}
                style={selected?.id === p.id ? { borderColor: 'rgba(198,161,91,0.35)', boxShadow: '0 0 0 1px rgba(198,161,91,0.1)' } : {}}
                onClick={() => setSelected(p)}
                whileHover={{ y: -1 }}
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-base flex-shrink-0">{catCfg.emoji}</span>
                    <h3 className="text-sm font-semibold text-ivory truncate">{p.title}</h3>
                  </div>
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <button onClick={e => { e.stopPropagation(); toggleFav(p); }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer"
                      style={{ color: p.favorite ? '#C6A15B' : 'rgba(229,211,179,0.25)' }}>
                      <Star className={cn('w-3.5 h-3.5', p.favorite && 'fill-current')} />
                    </button>
                    <button onClick={e => { e.stopPropagation(); copyPrompt(p); }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center transition-all"
                      style={{ color: 'rgba(229,211,179,0.3)' }}
                      onMouseEnter={e => (e.currentTarget.style.color = GOLD)}
                      onMouseLeave={e => (e.currentTarget.style.color = 'rgba(229,211,179,0.3)')}>
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <ChevronRight className="w-3.5 h-3.5" style={{ color: 'rgba(229,211,179,0.2)' }} />
                  </div>
                </div>
                <p className="text-xs mb-2.5 line-clamp-2 leading-relaxed" style={{ color: MUTED }}>
                  {p.content.slice(0, 100)}…
                </p>
                <div className="flex items-center gap-2">
                  <span className="badge text-[9px]"
                    style={{ background: 'rgba(198,161,91,0.06)', borderColor: 'rgba(198,161,91,0.15)', color: 'rgba(198,161,91,0.65)' }}>
                    {catCfg.label}
                  </span>
                  <span className="text-[10px]" style={{ color: MUTED }}>Used {p.useCount}×</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Right drawer — prompt detail */}
      <AnimatePresence>
        {selected && !isFetching && (
          <motion.div
            initial={{ opacity: 0, x: 20, width: 0 }}
            animate={{ opacity: 1, x: 0, width: '380px' }}
            exit={{ opacity: 0, x: 20, width: 0 }}
            transition={{ duration: 0.25 }}
            className="flex-shrink-0 rounded-2xl overflow-hidden flex flex-col"
            style={{ background: '#1A1D24', border: '1px solid rgba(198,161,91,0.15)' }}
          >
            <div className="flex items-center justify-between p-4 border-b" style={{ borderColor: 'rgba(198,161,91,0.1)' }}>
              <span className="text-xs font-bold uppercase tracking-widest" style={{ color: MUTED }}>Prompt Detail</span>
              <button onClick={() => setSelected(null)} className="btn-ghost w-7 h-7 p-0 justify-center">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="p-5 flex-1 overflow-y-auto space-y-4">
              <div className="flex items-start gap-2">
                <span className="text-2xl">{CATEGORY_CONFIG[selected.category].emoji}</span>
                <div>
                  <h3 className="text-base font-bold text-ivory" style={{ fontFamily: 'Outfit,sans-serif' }}>{selected.title}</h3>
                  <p className="text-xs" style={{ color: MUTED }}>Used {selected.useCount} times</p>
                </div>
              </div>

              <div className="rounded-xl p-4" style={{ background: 'rgba(15,17,21,0.6)', border: '1px solid rgba(198,161,91,0.08)' }}>
                <p className="text-xs leading-relaxed whitespace-pre-wrap" style={{ color: 'rgba(229,211,179,0.75)', fontFamily: 'JetBrains Mono, monospace' }}>
                  {selected.content}
                </p>
              </div>

              {selected.tags.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {selected.tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full"
                      style={{ background: 'rgba(198,161,91,0.07)', border: '1px solid rgba(198,161,91,0.15)', color: 'rgba(198,161,91,0.7)' }}>
                      <Tag className="w-2.5 h-2.5" /> {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="p-4 border-t space-y-2" style={{ borderColor: 'rgba(198,161,91,0.08)' }}>
              <button onClick={() => copyPrompt(selected)} className="btn-gold w-full gap-2">
                <Copy className="w-4 h-4" /> Copy Prompt
              </button>
              <div className="flex gap-2">
                <button onClick={() => toggleFav(selected)} className="btn-outline flex-1 gap-1.5 text-sm">
                  <Star className={cn('w-3.5 h-3.5', selected.favorite && 'fill-current')} />
                  {selected.favorite ? 'Unfavorite' : 'Favorite'}
                </button>
                <button onClick={() => handleDeletePrompt(selected)} className="btn-danger flex-1 text-sm gap-1.5">
                  <Trash2 className="w-3.5 h-3.5" /> Delete
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* New prompt modal */}
      <AnimatePresence>
        {showNew && <PromptModal onClose={() => setShowNew(false)} onSave={() => { setShowNew(false); }} />}
      </AnimatePresence>
    </div>
  );
}