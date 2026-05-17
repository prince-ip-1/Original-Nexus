import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Mail, Lock, Eye, EyeOff, ArrowRight, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { z } from 'zod';
import { useUserLoginMutation } from '@/store/featuers/auth/authApi';
import type { RTKError } from '@/lib/types';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '@/store/store';
import { login } from '@/store/featuers/auth/loginSlice';

const schema = z.object({
  email:    z.string().email('Enter a valid email'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

export function LoginPage() {
  const [userLogin, {isLoading, isError, error}] = useUserLoginMutation();
  const dispatch = useDispatch<AppDispatch>();
  
  const navigate  = useNavigate();
  const [form, setForm]         = useState({ email: 'p1sss@gmail.com', password: 'Prince@3144' });
  const [errors, setErrors]     = useState<Record<string, string>>({});
  const [showPass, setShowPass] = useState(false);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const result = schema.safeParse(form);
    if (!result.success) {
      const errs: Record<string, string> = {};
      result.error.issues.forEach(err => { errs[err.path[0] as string] = err.message; });
      setErrors(errs);
      return;
    }

    try {
      const loginData = await userLogin(form).unwrap();

      toast.success('Welcome back!');
      dispatch(login(loginData))
      navigate('/dashboard');
    } catch (err:unknown) {
      
      const errorObj = err as RTKError;      
      if (errorObj.status === 400) {
        toast.error('Invalid credentials!');
      } else {
        toast.error(errorObj.data || 'Something went wrong!');
      }

    } 
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const {name, value} = e.target;
    setForm((prev) => ({...prev, [name]: value}));
    
  }

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-ivory mb-1" style={{ fontFamily: 'Outfit,sans-serif' }}>
          Welcome back
        </h2>
        <p className="text-sm text-muted">Sign in to your Nexus workspace</p>
      </div>

      {isError && (
        <div className="mb-4 flex items-center gap-2 px-4 py-3 rounded-xl text-sm text-red-400" style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}>
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          {(error as { message?: string })?.message || "Something went wrong"}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Email */}
        <div>
          <label className="label">Email address</label>
          <div className="relative">
            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(198,161,91,0.45)' }} />
            <input
              type="text"
              className="input pl-10"
              placeholder="you@company.com"
              value={form.email}
              name='email'
              onChange={(e)=> handleChange(e)}
            />
          </div>
          {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
        </div>

        {/* Password */}
        <div>
          <label className="label">Password</label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'rgba(198,161,91,0.45)' }} />
            <input
              type={showPass ? 'text' : 'password'}
              className="input pl-10 pr-10"
              placeholder="••••••••"
              value={form.password}
              name='password'
              onChange={(e)=> handleChange(e)}
            />
            <button
              type="button"
              onClick={() => setShowPass(v => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 btn-ghost"
              style={{ padding: '0.25rem' }}
            >
              {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {errors.password && <p className="text-xs text-red-400 mt-1">{errors.password}</p>}
        </div>

        {/* Forgot */}
        <div className="flex justify-end">
          <Link to="/forgot-password" className="text-xs" style={{ color: 'rgba(198,161,91,0.7)' }}>
            Forgot password?
          </Link>
        </div>

        {/* Submit */}
        <button type="submit" disabled={isLoading} className="btn-gold w-full">
          {isLoading ? (
            <span className="flex items-center gap-2">
              <span className="w-4 h-4 border-2 border-matte/40 border-t-matte rounded-full animate-spin" />
              Signing in…
            </span>
          ) : (
            <span className="flex items-center gap-2">Sign in <ArrowRight className="w-4 h-4" /></span>
          )}
        </button>
      </form>

      <p className="text-center text-sm text-muted mt-6">
        Don't have an account?{' '}
        <Link to="/signup" className="font-semibold" style={{ color: '#C6A15B' }}>
          Create one free
        </Link>
      </p>
    </motion.div>
  );
}
