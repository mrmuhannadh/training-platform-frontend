'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import { Badge, Bar, Err, Stat } from '@/components/ui';
import { api } from '@/lib/api';

export default function EmployeeDashboard() {
  const [d, setD] = useState<any>(null);
  const [error, setError] = useState('');
  useEffect(() => { api.get('/me/training').then(setD).catch((e) => setError(e.message)); }, []);

  return (
    <Shell role="EMPLOYEE">
      <h1 className="mb-5 text-xl font-semibold">My training</h1>
      <Err msg={error} />
      {d && (<>
        <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
          <Stat label="Assigned modules" value={d.summary.total} /><Stat label="Completed" value={d.summary.completed} />
          <Stat label="In progress" value={d.summary.inProgress} /><Stat label="Average quiz score" value={d.summary.averageScore === null ? '—' : `${d.summary.averageScore}%`} />
        </div>
        <div className="mb-6 panel"><div className="mb-2 flex justify-between text-sm"><span>Overall progress</span><span>{d.summary.completionPercent}%</span></div><Bar value={d.summary.completionPercent} /></div>
        {d.modules.length === 0 && <p className="text-muted">Nothing is assigned to you yet. Your Team Leader assigns training based on your job role.</p>}
        <div className="grid gap-4 md:grid-cols-2">
          {d.modules.map((m: any) => (
            <Link key={m.moduleId} href={`/employee/training/${m.moduleId}`} className="panel block hover:border-brand">
              <div className="mb-1 flex items-start justify-between gap-2"><h2 className="font-semibold">{m.title}</h2><Badge value={m.status} /></div>
              <p className="mb-3 text-sm text-muted">{m.programTitle}{m.estimatedMinutes ? ` · ${m.estimatedMinutes} min` : ''}{m.dueDate ? ` · due ${new Date(m.dueDate).toLocaleDateString()}` : ''}</p>
              <Bar value={m.progress} />
              <p className="mt-2 text-sm text-muted">{m.materialsDone}/{m.materialsTotal} materials{m.quizStatus !== 'NONE' ? ` · quiz ${m.quizStatus.toLowerCase()}` : ''}</p>
            </Link>))}
        </div>
      </>)}
    </Shell>
  );
}
