'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';
import { api, tokens } from '@/lib/api';

const NAV = {
  TEAM_LEADER: [
    ['/admin/dashboard', 'Dashboard'],
    ['/admin/employees', 'Employees'],
    ['/admin/training', 'Training'],
    ['/admin/reports', 'Reports'],
  ],
  EMPLOYEE: [['/employee/dashboard', 'My Training']],
} as const;

export default function Shell({ role, children }: { role: 'TEAM_LEADER' | 'EMPLOYEE'; children: ReactNode }) {
  const router = useRouter();
  const path = usePathname();
  const [me, setMe] = useState<any>(null);

  useEffect(() => {
    api.get('/users/me').then((u) => {
      if (u.role !== role) router.replace(u.role === 'TEAM_LEADER' ? '/admin/dashboard' : '/employee/dashboard');
      else setMe(u);
    }).catch(() => router.replace('/login'));
  }, [role, router]);

  async function logout() {
    const refreshToken = tokens.refresh;

    if (refreshToken) await api.post('/auth/logout', { refreshToken }).catch(() => undefined);
    tokens.clear();
    router.replace('/login');
  }

  if (!me) return <p className="p-8 text-muted">Loading…</p>;

  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3">
          <span className="font-semibold text-brand">Training Hub</span>
          <nav className="flex gap-1">
            {NAV[role].map(([href, label]) => (
              <Link key={href} href={href}
                className={`rounded-md px-3 py-1.5 text-sm ${path.startsWith(href) ? 'bg-brand-soft font-medium text-brand' : 'text-muted hover:text-ink'}`}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 text-sm">
            <span className="text-muted">{me.fullName}</span>
            <button className="btn-ghost" onClick={logout}>Sign out</button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-7">{children}</main>
    </div>
  );
}
