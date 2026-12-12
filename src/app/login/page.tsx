'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { api, tokens } from '@/lib/api';
import { Err } from '@/components/ui';

export default function Login() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setError('');

    const f = new FormData(e.currentTarget);

    try {
      const d = await api.post('/auth/login', { email: f.get('email'), password: f.get('password') });
      tokens.set(d.accessToken, d.refreshToken);
      router.replace(d.user.role === 'TEAM_LEADER' ? '/admin/dashboard' : '/employee/dashboard');
    } catch (err: any) { setError(err.message); } finally { setBusy(false); }
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={submit} className="panel w-full max-w-sm space-y-4">
        <h1 className="text-xl font-semibold">Sign in</h1>
        <div><label className="label" htmlFor="email">Work email</label><input id="email" name="email" type="email" required className="input" /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required className="input" /></div>
        <Err msg={error} />
        <button className="btn w-full" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</button>
        <p className="text-sm text-muted">New here? <Link href="/register" className="text-brand underline">Create an account</Link></p>
      </form>
    </div>
  );
}
