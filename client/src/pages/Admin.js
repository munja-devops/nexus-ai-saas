import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { adminAPI, getErrorMessage } from '../utils/api';
import useMeta from '../hooks/useMeta';

const NAMES = { 'resume-builder': 'Resume Builder', 'content-generator': 'Content Generator', 'code-assistant': 'Code Assistant' };

export default function Admin() {
  useMeta('Admin', 'NexusAI admin panel.', { noindex: true });
  const [data, setData] = useState(null);
  const [users, setUsers] = useState([]);
  const [pg, setPg] = useState({ page: 1, pages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  useEffect(() => { adminAPI.getStats().then((r) => setData(r.data)).catch((e) => toast.error(getErrorMessage(e))); }, []);
  useEffect(() => { const t = setTimeout(() => { setQuery(search); setPage(1); }, 350); return () => clearTimeout(t); }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    try { const { data: d } = await adminAPI.getUsers({ page, search: query, limit: 10 }); setUsers(d.users); setPg(d.pagination); }
    catch (e) { toast.error(getErrorMessage(e)); } finally { setLoading(false); }
  }, [page, query]);
  useEffect(() => { load(); }, [load]);

  const changePlan = async (u, plan) => {
    try { await adminAPI.updateUserPlan(u._id, plan); toast.success(`${u.name} is now on ${plan}.`); load(); } catch (e) { toast.error(getErrorMessage(e)); }
  };
  const toggle = async (u) => {
    try { await adminAPI.toggleUserActive(u._id); load(); } catch (e) { toast.error(getErrorMessage(e)); }
  };

  const s = data?.stats;
  const cards = s ? [['Users', s.totalUsers], ['Free', s.free], ['Pro', s.pro], ['Premium', s.premium], ['Requests today', s.todayUsage], ['Errors today', s.errorsToday]] : [];
  const maxTool = Math.max(1, ...(data?.toolStats || []).map((t) => t.count));

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Admin</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {!s ? [...Array(6)].map((_, i) => <div key={i} className="skeleton h-24 rounded-2xl" />)
          : cards.map(([l, v]) => <div key={l} className="card p-4"><p className="label">{l}</p><p className="font-display text-2xl font-bold">{v}</p></div>)}
      </div>

      {data && (
        <section className="card p-6">
          <h2 className="mb-4 font-semibold">Usage by tool <span className="text-sm font-normal text-muted">({s.totalUsage} total)</span></h2>
          <div className="space-y-3">
            {data.toolStats.length === 0 && <p className="text-sm text-muted">No usage yet.</p>}
            {data.toolStats.map((t) => (
              <div key={t._id}>
                <div className="mb-1 flex justify-between text-sm"><span>{NAMES[t._id] || t._id}</span><span className="font-mono text-muted">{t.count} req · {t.tokens.toLocaleString()} tokens</span></div>
                <div className="h-2 rounded-full bg-line"><div className="h-full rounded-full bg-accent" style={{ width: `${(t.count / maxTool) * 100}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
          <h2 className="font-semibold">Users <span className="text-sm font-normal text-muted">({pg.total})</span></h2>
          <input className="input !w-64" placeholder="Search name or email" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Search users" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs uppercase tracking-wider text-muted"><tr><th className="p-4">User</th><th className="p-4">Plan</th><th className="p-4">Requests</th><th className="p-4">Joined</th><th className="p-4">Status</th></tr></thead>
            <tbody className="divide-y divide-line">
              {loading ? [...Array(4)].map((_, i) => <tr key={i}><td colSpan={5} className="p-4"><div className="skeleton h-5" /></td></tr>)
                : users.length === 0 ? <tr><td colSpan={5} className="p-8 text-center text-muted">No users found.</td></tr>
                : users.map((u) => (
                  <tr key={u._id}>
                    <td className="p-4"><p className="font-medium">{u.name}{u.role === 'admin' && <span className="ml-2 rounded bg-accent/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-accent">admin</span>}</p><p className="text-xs text-muted">{u.email}</p></td>
                    <td className="p-4"><select className="input !w-28 !py-1.5" value={u.plan} onChange={(e) => changePlan(u, e.target.value)} aria-label={`Plan for ${u.name}`}><option>free</option><option>pro</option><option>premium</option></select></td>
                    <td className="p-4 font-mono">{u.credits?.total ?? 0}</td>
                    <td className="p-4 text-muted">{new Date(u.createdAt).toLocaleDateString('en-IN')}</td>
                    <td className="p-4"><button onClick={() => toggle(u)} className={`rounded-full px-3 py-1 text-xs font-semibold ${u.isActive ? 'bg-accent/15 text-accent' : 'bg-red-500/15 text-red-400'}`}>{u.isActive ? 'Active' : 'Deactivated'}</button></td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-line p-4 text-sm">
          <span className="text-muted">Page {pg.page} of {Math.max(1, pg.pages)}</span>
          <div className="flex gap-2"><button className="btn-ghost !py-1.5" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button><button className="btn-ghost !py-1.5" disabled={page >= pg.pages} onClick={() => setPage(page + 1)}>Next</button></div>
        </div>
      </section>
    </div>
  );
}
