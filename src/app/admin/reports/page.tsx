'use client';
import { useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import { Bar, Err } from '@/components/ui';
import { api } from '@/lib/api';

export default function Reports() {
  const [rows, setRows] = useState<any[]>([]);
  const [roles, setRoles] = useState<any[]>([]);
  const [depts, setDepts] = useState<any[]>([]);
  const [f, setF] = useState({ jobRoleId: '', departmentId: '', status: '' });
  const [error, setError] = useState('');
  const qs = () => new URLSearchParams(Object.entries(f).filter(([, v]) => v) as any).toString();

  useEffect(() => { api.get('/job-roles').then(setRoles); api.get('/departments').then(setDepts); }, []);
  useEffect(() => { api.get('/reports/employees?' + qs()).then(setRows).catch((e) => setError(e.message)); }, [f]);

  return (
    <Shell role="TEAM_LEADER">
      <div className="mb-5 flex items-center"><h1 className="text-xl font-semibold">Reports</h1>
        <button className="btn ml-auto" onClick={() => api.download('/reports/employees.csv?' + qs(), 'training-report.csv')}>Export CSV</button></div>
      <div className="mb-4 flex flex-wrap gap-3">
        <select className="input max-w-[12rem]" value={f.jobRoleId} onChange={(e) => setF({ ...f, jobRoleId: e.target.value })} aria-label="Job role"><option value="">All job roles</option>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select>
        <select className="input max-w-[12rem]" value={f.departmentId} onChange={(e) => setF({ ...f, departmentId: e.target.value })} aria-label="Department"><option value="">All departments</option>{depts.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
        <select className="input max-w-[13rem]" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })} aria-label="Completion status">
          <option value="">Everyone</option><option value="pending">Has pending training</option><option value="not-started">Not started anything</option><option value="failed">Failed a quiz</option><option value="overdue">Overdue</option></select>
      </div>
      <Err msg={error} />
      <div className="panel overflow-x-auto p-0"><table className="w-full">
        <thead><tr className="border-b border-line">{['Employee', 'Role', 'Department', 'Assigned', 'Done', 'In progress', 'Not started', 'Failed', 'Overdue', 'Avg score', 'Completion'].map((h) => <th key={h} className="th">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.id} className="border-b border-line last:border-0"><td className="td font-medium">{r.fullName}<div className="font-normal text-muted">{r.employeeId}</div></td><td className="td">{r.jobRole}</td><td className="td">{r.department}</td>
            <td className="td">{r.assigned}</td><td className="td">{r.completed}</td><td className="td">{r.inProgress}</td><td className="td">{r.notStarted}</td><td className="td">{r.failed}</td><td className="td">{r.overdue}</td>
            <td className="td">{r.averageScore ?? '—'}</td><td className="td w-32"><Bar value={r.completionPercent} /></td></tr>))}
          {rows.length === 0 && <tr><td className="td text-muted" colSpan={11}>No employees match these filters.</td></tr>}</tbody></table></div>
    </Shell>
  );
}
