import { motion } from 'framer-motion';
import { initials, avatarColor } from '@/lib/format';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { Shield, Save, Camera } from 'lucide-react';
import { useSelector } from 'react-redux';
import type { RootState } from '@/store/store';

export default function ProfileTab() {
  const { session } = useSelector((state: RootState)=>state.userDetail);

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    first_name: session?.first_name ?? "",
    last_name: session?.last_name ?? "",
    email: session?.email ?? "",
  })

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await new Promise(r => setTimeout(r, 800)); // Simulate API call
    setLoading(false);
    toast.success('Profile updated!');
  };

  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-5">
      {/* Avatar */}
      <div className="card p-6">
        <h3 className="text-sm font-bold text-ivory mb-4" style={{ fontFamily: 'Outfit,sans-serif' }}>Profile Picture</h3>
        <div className="flex items-center gap-5">
          <div className="relative">
            <div className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold"
              style={{ background: session ? avatarColor(`${session.first_name}`) : '#C6A15B', color: '#0F1115' }}>
              {session ? initials(`${session.first_name}`) : '??'}
            </div>
            <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center"
              style={{ background: '#1A1D24', border: '2px solid rgba(198,161,91,0.3)' }}>
              <Camera className="w-3 h-3" style={{ color: '#C6A15B' }} />
            </button>
          </div>
          <div>
            <p className="text-sm font-semibold text-ivory">{session?.first_name}</p>
            <p className="text-xs capitalize" style={{ color: 'rgba(198,161,91,0.6)' }}>{session?.role}</p>
            <button className="btn-ghost text-xs mt-1 px-0 gap-1" style={{ color: 'rgba(198,161,91,0.6)' }}>
              Upload new photo
            </button>
          </div>
        </div>
      </div>

      {/* Profile form */}
      <div className="card p-6">
        <h3 className="text-sm font-bold text-ivory mb-4" style={{ fontFamily: 'Outfit,sans-serif' }}>Personal Information</h3>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="label">Full name</label>
            <input className="input" value={form.first_name} onChange={e => setForm({...form, first_name: e.target.value})} />
          </div>
          <div>
            <label className="label">Full name</label>
            <input className="input" value={form.last_name} onChange={e => setForm({...form, last_name: e.target.value})} />
          </div>
          <div>
            <label className="label">Email address</label>
            <input className="input" type="text" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
          </div>
          <div>
            <label className="label">Role</label>
            <input className="input capitalize" value={session?.role ?? ''} disabled style={{ opacity: 0.5, cursor: 'not-allowed' }} />
          </div>
          <button type="submit" disabled={loading} className="btn-gold gap-2">
            {loading
              ? <span className="flex items-center gap-2"><span className="w-4 h-4 border-2 border-matte/40 border-t-matte rounded-full animate-spin" /> Saving…</span>
              : <><Save className="w-4 h-4" /> Save changes</>
            }
          </button>
        </form>
      </div>

      {/* Security */}
      <div className="card p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="w-4 h-4" style={{ color: '#C6A15B' }} />
          <h3 className="text-sm font-bold text-ivory" style={{ fontFamily: 'Outfit,sans-serif' }}>Security</h3>
        </div>
        <button className="btn-outline text-sm gap-2" onClick={() => toast.success('Password reset email sent!')}>
          Change password
        </button>
      </div>
    </motion.div>
  );
}