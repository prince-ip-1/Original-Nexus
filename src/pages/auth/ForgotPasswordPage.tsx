// ── src/pages/auth/ForgotPasswordPage.tsx ────────────────────────────────
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import { z } from 'zod';

const schema = z.object({ email: z.string().email('Enter a valid email') });

export function ForgotPasswordPage() {
  const [email, setEmail]     = useState('');
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent]       = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = schema.safeParse({ email });
    if (!result.success) { setError(result.error.issues[0].message); return; }
    // setError('');
    setLoading(true);
    try {
      // const exists = await authService.checkEmail(email);
      await new Promise(r => setTimeout(r, 800));
      // if (!exists) { setError('No account found with this email address'); return; }
      setSent(true);
    } catch { setError('Something went wrong. Try again.'); }
    finally  { setLoading(false); }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <AnimatePresence mode="wait">
        {!sent ? (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-ivory mb-1" style={{ fontFamily: 'Outfit,sans-serif' }}>
                Reset your password
              </h2>
              <p className="text-sm text-muted">Enter your email and we'll send you a reset link</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(198,161,91,0.45)' }} />
                  <input type="email" className="input pl-10" placeholder="you@company.com"
                    value={email} onChange={e => setEmail(e.target.value)} />
                </div>
                {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
              </div>

              <button type="submit" disabled={loading} className="btn-gold w-full">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-matte/40 border-t-matte rounded-full animate-spin" />
                    Checking…
                  </span>
                ) : 'Send reset link'}
              </button>
            </form>
          </motion.div>
        ) : (
          <motion.div
            key="success"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-8"
          >
            <div className="w-16 h-16 rounded-full mx-auto mb-4 flex items-center justify-center"
              style={{ background: 'rgba(110,122,90,0.15)', border: '1px solid rgba(110,122,90,0.3)' }}>
              <CheckCircle className="w-8 h-8" style={{ color: '#6E7A5A' }} />
            </div>
            <h3 className="text-xl font-bold text-ivory mb-2" style={{ fontFamily: 'Outfit,sans-serif' }}>Check your email</h3>
            <p className="text-sm text-muted mb-1">We've sent a reset link to</p>
            <p className="text-sm font-semibold" style={{ color: '#C6A15B' }}>{email}</p>
            <p className="text-xs text-muted mt-4">(Demo mode — no actual email sent)</p>
          </motion.div>
        )}
      </AnimatePresence>

      <Link to="/login" className="flex items-center gap-1.5 text-sm text-muted hover:text-champagne transition-colors mt-6 justify-center">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to sign in
      </Link>
    </motion.div>
  );
}
