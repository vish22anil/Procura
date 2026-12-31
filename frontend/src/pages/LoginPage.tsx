import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../services/api';

export const LoginPage: React.FC = () => {
  const { officer, signIn } = useAuth();
  const [needsSetup, setNeedsSetup] = useState(false);
  const [needsCode, setNeedsCode] = useState(false);
  const [form, setForm] = useState({ name: '', company: '', email: '', password: '', setup_code: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    apiFetch<{ needs_setup: boolean; needs_code: boolean }>('/auth/status')
      .then((s) => {
        setNeedsSetup(s.needs_setup);
        setNeedsCode(s.needs_code);
      })
      .catch((e) => setError(e.message));
  }, []);

  if (officer) return <Navigate to="/dashboard" replace />;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(needsSetup ? 'setup' : 'login', form);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const field = (key: keyof typeof form, label: string, type = 'text') => (
    <label className="block text-sm font-medium text-slate-700">
      {label}
      <input
        className="input mt-1"
        type={type}
        required
        minLength={key === 'password' && needsSetup ? 8 : undefined}
        value={form[key]}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      />
    </label>
  );

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <div className="flex items-center gap-2 text-lg font-bold">
          <ShieldCheck className="h-6 w-6 text-procura-800" /> Procura
        </div>
        <p className="text-sm text-slate-500">
          {needsSetup ? 'Create the first procurement officer account.' : 'Log in to continue.'}
        </p>
        {needsSetup && field('name', 'Your name')}
        {needsSetup && field('company', 'Company name')}
        {field('email', 'Email', 'email')}
        {field('password', 'Password', 'password')}
        {needsSetup && needsCode && field('setup_code', 'Setup code', 'password')}
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
        <button className="btn-primary w-full" disabled={busy}>
          {needsSetup ? 'Create account' : 'Log in'}
        </button>
      </form>
    </div>
  );
};
