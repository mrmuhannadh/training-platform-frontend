'use client';
import { useCallback, useEffect, useState } from 'react';
import Shell from '@/components/Shell';
import { Badge, Bar, Err } from '@/components/ui';
import { api } from '@/lib/api';

export default function Employees() {
  const [data, setData] = useState<{ items: any[]; total: number }>({ items: [], total: 0 });
  const [roles, setRoles] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [jobRoleId, setJobRoleId] = useState('');
  const [detail, setDetail] = useState<any>(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    const q = new URLSearchParams();
    if (search) q.set('search', search);
    if (status) q.set('status', status);
    if (jobRoleId) q.set('jobRoleId', jobRoleId);
    api.get('/users?' + q).then(setData).catch((e) => setError(e.message));
  }, [search, status, jobRoleId]);

  useEffect(() => { const s = new URLSearchParams(location.search).get('status'); if (s) setStatus(s); api.get('/job-roles').then(setRoles); }, []);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  async function patch(id: string, body: any) {
    setError('');
    try { await api.patch(`/users/${id}`, body); load(); if (detail?.user.id === id) open(id); } catch (e: any) { setError(e.message); }
  }
  const open = (id: string) => api.get(`/users/${id}`).then(setDetail);

  return (
    <Shell role="TEAM_LEADER">
      <h1 className="mb-5 text-xl font-semibold">Employees</h1>
      <div className="mb-4 flex flex-wrap gap-3">
        <input className="input max-w-xs" placeholder="Search name, email or employee ID" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search employees" />
        <select className="input max-w-[11rem]" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status">
          <option value="">All statuses</option><option value="PENDING">Pending</option><option value="ACTIVE">Active</option><option value="DEACTIVATED">Deactivated</option>
        </select>
        <select className="input max-w-[12rem]" value={jobRoleId} onChange={(e) => setJobRoleId(e.target.value)} aria-label="Filter by job role">
          <option value="">All job roles</option>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
        </select>
      </div>
      <Err msg={error} />
      <div className="panel overflow-x-auto p-0">
        <table className="w-full">
          <thead><tr className="border-b border-line"><th className="th">Name</th><th className="th">Employee ID</th><th className="th">Job role</th><th className="th">Department</th><th className="th">Status</th><th className="th"></th></tr></thead>
          <tbody>
            {data.items.map((u) => (
              <tr key={u.id} className="border-b border-line last:border-0">
                <td className="td"><button className="text-left font-medium text-brand underline" onClick={() => open(u.id)}>{u.fullName}</button><div className="text-muted">{u.email}</div></td>
                <td className="td">{u.employeeId}</td>
                <td className="td">
                  <select className="input py-1" value={u.jobRole?.id || ''} onChange={(e) => patch(u.id, { jobRoleId: e.target.value })} aria-label={`Job role for ${u.fullName}`}>
                    <option value="" disabled>None</option>{roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                  </select>
                </td>
                <td className="td">{u.department?.name || '—'}</td>
                <td className="td"><Badge value={u.status} /></td>
                <td className="td text-right">
                  {u.status !== 'ACTIVE' && <button className="btn" onClick={() => patch(u.id, { status: 'ACTIVE' })}>{u.status === 'PENDING' ? 'Approve' : 'Reactivate'}</button>}
                  {u.status === 'ACTIVE' && <button className="btn-danger" onClick={() => patch(u.id, { status: 'DEACTIVATED' })}>Deactivate</button>}
                </td>
              </tr>
            ))}
            {data.items.length === 0 && <tr><td className="td text-muted" colSpan={6}>No employees match these filters.</td></tr>}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="panel mt-6 space-y-4">
          <div className="flex items-start justify-between">
            <div><h2 className="text-lg font-semibold">{detail.user.fullName}</h2><p className="text-sm text-muted">{detail.user.email} · {detail.user.jobRole?.name || 'No role'} · {detail.user.department?.name || 'No department'}</p></div>
            <button className="btn-ghost" onClick={() => setDetail(null)}>Close</button>
          </div>
          <p className="text-sm">{detail.summary.completed} of {detail.summary.total} modules completed ({detail.summary.completionPercent}%) · average score {detail.summary.averageScore ?? '—'}{detail.summary.averageScore !== null && '%'}</p>
          <table className="w-full"><thead><tr className="border-b border-line"><th className="th">Module</th><th className="th">Status</th><th className="th">Progress</th><th className="th">Best score</th></tr></thead>
            <tbody>{detail.modules.map((m: any) => (
              <tr key={m.moduleId} className="border-b border-line last:border-0"><td className="td">{m.title}</td><td className="td"><Badge value={m.status} /></td><td className="td w-40"><Bar value={m.progress} /></td><td className="td">{m.bestScore ?? '—'}</td></tr>
            ))}</tbody></table>
        </div>
      )}
    </Shell>
  );
}
