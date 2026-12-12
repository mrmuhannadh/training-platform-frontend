const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export const tokens = {
  get access() { return typeof window === 'undefined' ? null : localStorage.getItem('access'); },
  get refresh() { return typeof window === 'undefined' ? null : localStorage.getItem('refresh'); },
  set(a: string, r: string) { localStorage.setItem('access', a); localStorage.setItem('refresh', r); },
  clear() { localStorage.removeItem('access'); localStorage.removeItem('refresh'); },
};

async function tryRefresh(): Promise<boolean> {
  const refreshToken = tokens.refresh;
  if (!refreshToken) return false;
  const res = await fetch(`${API}/auth/refresh`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken }),
  });
  if (!res.ok) { tokens.clear(); return false; }
  const d = await res.json();
  tokens.set(d.accessToken, d.refreshToken);
  return true;
}

async function raw(path: string, init: RequestInit = {}, retry = true): Promise<Response> {
  const headers: Record<string, string> = { ...(init.headers as any) };
  if (!(init.body instanceof FormData) && init.body) headers['Content-Type'] = 'application/json';
  if (tokens.access) headers.Authorization = `Bearer ${tokens.access}`;
  const res = await fetch(API + path, { ...init, headers });
  if (res.status === 401 && retry && path !== '/auth/login' && (await tryRefresh())) return raw(path, init, false);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const msg = Array.isArray(body.message) ? body.message.join(', ') : body.message;
    throw new Error(msg || res.statusText);
  }
  return res;
}

export const api = {
  get: (p: string) => raw(p).then((r) => r.json()),
  post: (p: string, body?: any) => raw(p, { method: 'POST', body: body instanceof FormData ? body : JSON.stringify(body ?? {}) }).then((r) => r.json()),
  patch: (p: string, body: any) => raw(p, { method: 'PATCH', body: body instanceof FormData ? body : JSON.stringify(body) }).then((r) => r.json()),
  del: (p: string) => raw(p, { method: 'DELETE' }).then((r) => r.json()),
  async openFile(p: string) {
    const blob = await raw(p).then((r) => r.blob());
    window.open(URL.createObjectURL(blob), '_blank');
  },
  async download(p: string, name: string) {
    const blob = await raw(p).then((r) => r.blob());
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
  },
};
