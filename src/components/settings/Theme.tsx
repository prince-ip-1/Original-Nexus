import { motion } from 'framer-motion';


export default function Theme() {
    
  const MUTED = 'rgba(229,211,179,0.45)';
  
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="card p-6">
        <h3 className="text-sm font-bold text-ivory mb-4" style={{ fontFamily: 'Outfit,sans-serif' }}>Color Theme</h3>
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Noir Gold (Default)', dark: true  },
            { label: 'Coming soon…',        dark: false, disabled: true },
          ].map(t => (
            <button key={t.label} disabled={t.disabled}
              className="p-4 rounded-xl text-left transition-all"
              style={{
                background: t.dark ? 'rgba(198,161,91,0.08)' : 'rgba(229,211,179,0.03)',
                border: `1px solid ${t.dark ? 'rgba(198,161,91,0.4)' : 'rgba(229,211,179,0.08)'}`,
                opacity: t.disabled ? 0.5 : 1,
                cursor: t.disabled ? 'not-allowed' : 'pointer',
              }}>
              <div className="flex gap-1.5 mb-2">
                {['#0F1115','#1A1D24','#C6A15B','#6E7A5A'].map(c => (
                  <span key={c} className="w-4 h-4 rounded-full" style={{ background: c }} />
                ))}
              </div>
              <p className="text-xs font-medium text-ivory">{t.label}</p>
            </button>
          ))}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="text-sm font-bold text-ivory mb-4" style={{ fontFamily: 'Outfit,sans-serif' }}>Display</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-ivory">Compact mode</p>
              <p className="text-xs" style={{ color: MUTED }}>Reduce spacing for denser UI</p>
            </div>
            <div className="w-11 h-6 rounded-full" style={{ background: 'rgba(229,211,179,0.08)', border: '1px solid rgba(229,211,179,0.12)' }}>
              <span className="block mt-0.5 ml-0.5 w-5 h-5 rounded-full" style={{ background: 'rgba(229,211,179,0.25)' }} />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
