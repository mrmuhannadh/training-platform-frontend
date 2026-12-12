'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import { Stat } from '@/components/ui';
import { api } from '@/lib/api';

export default function AdminDashboard() {
  const [s, setS] = useState<any>(null);
  useEffect(() => { api.get('/reports/summary').then(setS); }, []);
  return (
    <Shell role="TEAM_LEADER">
      <h1 className="mb-5 text-xl font-semibold">Dashboard</h1>
      {s?.pendingApproval > 0 && (
        <Link href="/admin/employees?status=PENDING" className="mb-5 block rounded-lg border border-warn/40 bg-warn/10 px-4 py-3 text-sm">
          {s.pendingApproval} {s.pendingApproval === 1 ? 'employee is' : 'employees are'} waiting for approval. Review them.
        </Link>
      )}
      {s && (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat label="Employees" value={s.employees} />
          <Stat label="Active employees" value={s.active} />
          <Stat label="Training programs" value={s.programs} />
          <Stat label="Published modules" value={s.modules} />
          <Stat label="Completed assignments" value={s.completedTraining} />
          <Stat label="Pending assignments" value={s.pendingTraining} />
          <Stat label="Average quiz score" value={s.averageQuizScore === null ? '—' : `${s.averageQuizScore}%`} />
        </div>
      )}
    </Shell>
  );
}
