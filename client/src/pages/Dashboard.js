import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import { CreditMeter } from '../components/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { toolsAPI } from '../utils/api';
import { TOOLS } from '../utils/constants';
import useMeta from '../hooks/useMeta';

const LABEL = { 'resume-builder': 'Resume Builder', 'content-generator': 'Content Generator', 'code-assistant': 'Code Assistant' };

export default function Dashboard() {
  useMeta('Dashboard', 'Your NexusAI workspace.', { noindex: true });
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  useEffect(() => { toolsAPI.getUsageStats().then((r) => setStats(r.data.stats)).catch(() => setStats({ total: 0, byTool: {}, recent: [] })); }, [user?.credits?.total]);

  const first = user.name.split(' ')[0];
  return (
    <div className="space-y-10">
      <div className="animate-rise">
        <p className="text-sm text-muted">Dashboard</p>
        <h1 className="text-3xl font-bold">Hello, {first}.</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5"><p className="label">Plan</p><p className="font-display text-2xl font-bold capitalize">{user.plan}</p>
          {user.plan === 'free' && <Link to="/app/pricing" className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:underline">Upgrade <Icon name="arrow" className="h-3.5 w-3.5" /></Link>}</div>
        <div className="card p-5"><p className="label">Credits</p><div className="mt-3"><CreditMeter user={user} /></div></div>
        <div className="card p-5"><p className="label">Requests, all time</p>
          {stats ? <p className="font-display text-2xl font-bold">{stats.total}</p> : <div className="skeleton mt-2 h-8 w-16" />}</div>
      </div>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Your tools</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {TOOLS.map((t) => (
            <Link key={t.id} to={t.path} className="card group p-5 transition hover:-translate-y-0.5 hover:border-accent">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-accent/15 text-accent"><Icon name={t.icon} /></span>
              <h3 className="mt-4 font-semibold">{t.name}</h3>
              <p className="mt-1 text-sm text-muted">{t.blurb}</p>
            </Link>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold">Recent activity</h2>
        <div className="card divide-y divide-line">
          {!stats ? [1, 2, 3].map((i) => <div key={i} className="p-4"><div className="skeleton h-4 w-1/2" /></div>)
            : stats.recent.length === 0 ? <p className="p-6 text-sm text-muted">Nothing yet. Open a tool above and run your first request.</p>
            : stats.recent.map((r) => (
              <div key={r._id} className="flex items-center justify-between p-4 text-sm">
                <span>{LABEL[r.tool]}{r.status === 'error' && <span className="ml-2 text-xs text-red-400">failed, credit refunded</span>}</span>
                <time className="text-muted" dateTime={r.createdAt}>{new Date(r.createdAt).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}</time>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
