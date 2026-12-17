import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import Icon from './Icon';
import Logo from './Logo';
import ThemeToggle from './ThemeToggle';
import { useAuth } from '../context/AuthContext';
import { FREE_LIMIT } from '../utils/constants';

const NAV = [
  { to: '/app', label: 'Dashboard', icon: 'grid', end: true },
  { to: '/app/resume-builder', label: 'Resume Builder', icon: 'file' },
  { to: '/app/content-generator', label: 'Content Generator', icon: 'pen' },
  { to: '/app/code-assistant', label: 'Code Assistant', icon: 'code' },
  { to: '/app/pricing', label: 'Plans & Billing', icon: 'card' },
  { to: '/app/profile', label: 'Profile', icon: 'user' },
];

export function CreditMeter({ user }) {
  if (user.plan !== 'free') return <p className="text-xs font-medium text-accent">Unlimited requests</p>;
  const left = Math.max(0, user.credits.daily);
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs"><span className="text-muted">Today's requests</span><span className="font-mono font-medium">{left}/{FREE_LIMIT} left</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={left} aria-valuemax={FREE_LIMIT}>
        <div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${Math.min(100, (left / FREE_LIMIT) * 100)}%` }} />
      </div>
    </div>
  );
}

export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const links = user.role === 'admin' ? [...NAV, { to: '/app/admin', label: 'Admin', icon: 'shield' }] : NAV;
  const handleLogout = () => { logout(); navigate('/login'); };

  const sidebar = (
    <div className="flex h-full flex-col p-5">
      <Logo to="/app" />
      <nav className="mt-8 flex-1 space-y-1" aria-label="Main">
        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-accent/15 text-accent' : 'text-muted hover:bg-fg/5 hover:text-fg'}`}>
            <Icon name={l.icon} className="h-[18px] w-[18px]" />{l.label}
          </NavLink>
        ))}
      </nav>
      <div className="card space-y-4 p-4">
        <div>
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted">{user.email}</p>
          <span className="mt-2 inline-block rounded-md bg-accent/15 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-accent">{user.plan}</span>
        </div>
        <CreditMeter user={user} />
        <button onClick={handleLogout} className="flex w-full items-center gap-2 text-sm text-muted transition hover:text-fg"><Icon name="logout" className="h-4 w-4" />Log out</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-bg lg:block">{sidebar}</aside>

      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 border-r border-line bg-bg transition-transform duration-300 lg:hidden ${open ? 'translate-x-0' : '-translate-x-full'}`}>{sidebar}</aside>

      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-line bg-bg/85 px-4 py-3 backdrop-blur lg:px-8">
        <button onClick={() => setOpen(true)} className="grid h-9 w-9 place-items-center rounded-lg border border-line lg:hidden" aria-label="Open menu"><Icon name="menu" className="h-4 w-4" /></button>
        <div className="hidden lg:block" />
        <ThemeToggle />
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 lg:px-8"><Outlet /></main>
    </div>
  );
}
