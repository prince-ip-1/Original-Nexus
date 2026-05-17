// ── src/pages/auth/SignupPage.tsx ─────────────────────────────────────────
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle, Check } from 'lucide-react';
import toast from 'react-hot-toast';
import { z } from 'zod';
import type { AuthSession, registerForm } from '@/lib/types';
import { useUserRegisterMutation } from '@/store/featuers/auth/authApi';

const schema = z.object({
  first_name:     z.string().min(2, 'First name must be at least 2 characters'),
  last_name:     z.string().min(2, 'last name must be at least 2 characters'),
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export function SignupPage() {
  const [userRegister, { isLoading }] = useUserRegisterMutation();
  const navigate = useNavigate();
  
  const [form, setForm]         = useState<registerForm>({ first_name: 'p1', last_name: 't2', email: 'p@gmail.com', password: 'Prince@3144', role: 'admin' });
  const [errors, setErrors]     = useState<Record<string, string>>({});
  const [showPass, setShowPass] = useState(false);
  const [apiError, setApiError] = useState('');

  

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const result = schema.safeParse(form);

    if (!result.success) {
      const errs : Record<string, string> = {};
      result.error.issues.forEach((err) => {
        errs[err.path[0] as string] = err.message;
      });
      setErrors(errs);
      return;
    }

    setErrors({});
    setApiError('');
    try {
      await userRegister(form).unwrap() as AuthSession;
      toast.success('Account created! Welcome to OrbyTask.');
      (navigate('/dashboard'))
    } catch (err: unknown) {
      if (err instanceof Error) {
        toast.error(err.message);
        setApiError((err as Error).message);
        return
      }
      toast.error('Something went wrong!!.');
      setApiError((err as Error).message);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const {name, value} = e.target;
    setForm((prev) => ({...prev, [name]: value}));
    setErrors((prevError) => ({
        ...prevError, [name] : ''
    }))
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-ivory mb-1" style={{ fontFamily: 'Outfit,sans-serif' }}>
          Create your account
        </h2>
        <p className="text-sm text-muted">Join the Nexus premium workspace</p>
      </div>

      {apiError && (
        <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-red-400" style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
          <AlertCircle className="w-4 h-4 flex-shrink-0" /> {apiError}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="label">Full name</label>
          <div className="relative flex gap-3">
            <div>
              <div className='relative'>
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(198,161,91,0.45)' }} />
                <input type="text" className="input pl-10" placeholder="Alex Morgan" value={form.first_name}
                  // onChange={e => setForm(f => ({ ...f, name: e.target.value }))} 
                  name="first_name"
                  onChange={(e)=> handleChange(e)}
                  />
              </div>
              {errors.first_name && <p className="text-xs text-red-400 mt-1">{errors.first_name}</p>}
          </div>
            <div className='relative'>
              <div className='relative'>
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(198,161,91,0.45)' }} />
                  <input type="text" className="input pl-10" placeholder="Alex Morgan" value={form.last_name}
                    // onChange={e => setForm(f => ({ ...f, name: e.target.value }))} 
                    name="last_name"
                    onChange={(e)=> handleChange(e)}
                    />
              </div>
              {errors.last_name && <p className="text-xs text-red-400 mt-1">{errors.last_name}</p>}
          </div>
          </div>
        </div>

        <div>
          <label className="label">Email address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(198,161,91,0.45)' }} />
            <input type="email" className="input pl-10" placeholder="you@company.com" value={form.email}
              // onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
               name="email"
               onChange={(e)=> handleChange(e)}
               />
          </div>
          {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
        </div>

        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(198,161,91,0.45)' }} />
            <input type={showPass ? 'text' : 'password'} className="input pl-10 pr-10" placeholder="Min. 8 characters"
              //  onChange={e => setForm(f => ({ ...f, password: e.target.value }))} 
              value={form.password}
               name="password"
              onChange={(e)=> handleChange(e)}
              />
            <button type="button" onClick={() => setShowPass(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 btn-ghost" style={{ padding: '0.25rem' }}>
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
        </div>

        {/* Password strength hint */}
        {form.password.length > 0 && (
          <div className="space-y-1">
            {[
              { ok: form.password.length >= 8,  label: 'At least 8 characters' },
              { ok: /[A-Z]/.test(form.password), label: 'One uppercase letter' },
              { ok: /\d/.test(form.password),    label: 'One number' },
            ].map(req => (
              <div key={req.label} className="flex items-center gap-1.5 text-xs">
                <Check className="w-3 h-3" style={{ color: req.ok ? '#6E7A5A' : 'rgba(229,211,179,0.2)' }} />
                <span style={{ color: req.ok ? 'rgba(110,122,90,0.9)' : 'rgba(229,211,179,0.3)' }}>{req.label}</span>
              </div>
            ))}
          </div>
        )}

        <button type="submit" disabled={isLoading} className="btn-gold w-full mt-2">
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-matte/40 border-t-matte rounded-full animate-spin" />
              Creating account…
            </span>
          ) : (
            <span className="flex items-center gap-2">Create account <ArrowRight className="w-4 h-4" /></span>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-muted mt-6">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold" style={{ color: '#C6A15B' }}>Sign in</Link>
      </p>
    </motion.div>
  );
}
