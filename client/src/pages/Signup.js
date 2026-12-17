import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import AuthShell from '../components/AuthShell';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../utils/api';
import useMeta from '../hooks/useMeta';

const validate = (f) => {
  if (f.name.trim().length < 2) return 'Please enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) return 'Please enter a valid email.';
  if (f.password.length < 8) return 'Password must be at least 8 characters.';
  if (!/[A-Za-z]/.test(f.password) || !/\d/.test(f.password)) return 'Password needs a letter and a number.';
  return '';
};

export default function Signup() {
  useMeta('Sign up free', 'Create your free NexusAI account and start using three AI tools today.', { noindex: false });
  const { signup } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const problem = validate(form);
    if (problem) return setError(problem);
    setError(''); setLoading(true);
    try {
      await signup(form);
      toast.success('Account created. Welcome aboard!');
      navigate('/app', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally { setLoading(false); }
  };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <AuthShell title="Create your account" subtitle="Free forever. No card required." footer={<>Already have an account? <Link to="/login" className="font-semibold text-accent hover:underline">Log in</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div><label className="label" htmlFor="name">Name</label><input id="name" autoComplete="name" className="input" value={form.name} onChange={set('name')} /></div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" type="email" autoComplete="email" className="input" value={form.email} onChange={set('email')} /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" type="password" autoComplete="new-password" className="input" value={form.password} onChange={set('password')} /><p className="mt-1 text-xs text-muted">At least 8 characters, with a letter and a number.</p></div>
        {error && <p role="alert" className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>}
        <button type="submit" disabled={loading} className="btn-primary w-full">{loading ? <Spinner className="h-4 w-4" /> : 'Create account'}</button>
      </form>
    </AuthShell>
  );
}
