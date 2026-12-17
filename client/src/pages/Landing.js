import React from 'react';
import { Link } from 'react-router-dom';
import Icon from '../components/Icon';
import Logo from '../components/Logo';
import ThemeToggle from '../components/ThemeToggle';
import PricingCards from '../components/PricingCards';
import usePlans from '../hooks/usePlans';
import { useAuth } from '../context/AuthContext';
import { TOOLS } from '../utils/constants';
import useMeta from '../hooks/useMeta';

// TODO before launch: replace with real customer quotes (these are illustrative samples)
const TESTIMONIALS = [
  { quote: 'I went from a blank page to a tidy, ATS-friendly resume in one sitting.', name: 'Sample user', role: 'Final-year student' },
  { quote: 'The content generator gives me a solid first draft. I just edit and publish.', name: 'Sample user', role: 'Newsletter writer' },
  { quote: 'Explain and refactor save me a lot of time when I pick up unfamiliar code.', name: 'Sample user', role: 'Junior developer' },
];

const STEPS = [
  ['01', 'Create a free account', 'Sign up in under a minute. No card needed.'],
  ['02', 'Pick a tool', 'Resume, content or code. Fill in a short form.'],
  ['03', 'Copy, download, refine', 'Get your draft instantly and run it again until it is right.'],
];

export default function Landing() {
  useMeta('', 'NexusAI gives you an AI resume builder, content generator and code assistant in one workspace. Start free.');
  const { user } = useAuth();
  const plans = usePlans();
  const primary = user ? { to: '/app', label: 'Open dashboard' } : { to: '/signup', label: 'Start free' };

  return (
    <div className="relative overflow-hidden">
      <header className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <Logo />
        <nav className="hidden gap-8 text-sm text-muted md:flex" aria-label="Sections">
          <a href="#tools" className="hover:text-fg">Tools</a><a href="#how" className="hover:text-fg">How it works</a><a href="#pricing" className="hover:text-fg">Pricing</a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {!user && <Link to="/login" className="btn-ghost hidden sm:inline-flex">Log in</Link>}
          <Link to={primary.to} className="btn-primary">{primary.label}</Link>
        </div>
      </header>

      <main>
        <section className="relative mx-auto max-w-6xl px-5 pb-24 pt-16 md:pt-24">
          <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[600px]" aria-hidden="true" />
          <div className="relative grid items-center gap-14 lg:grid-cols-[1.1fr_.9fr]">
            <div className="animate-rise">
              <p className="mb-5 inline-flex items-center gap-2 rounded-full border border-line px-3 py-1 text-xs font-medium text-muted"><span className="h-1.5 w-1.5 rounded-full bg-accent" />Free plan includes 5 requests every day</p>
              <h1 className="text-5xl font-bold leading-[1.02] md:text-7xl">Three AI tools.<br /><span className="text-accent">One workspace.</span></h1>
              <p className="mt-6 max-w-xl text-lg text-muted">Build a resume that gets past applicant trackers, draft content in your tone, and get unstuck on code. All from a single, fast dashboard.</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link to={primary.to} className="btn-primary !px-7 !py-3.5 text-base">{primary.label} <Icon name="arrow" className="h-4 w-4" /></Link>
                <a href="#pricing" className="btn-ghost !px-7 !py-3.5 text-base">See pricing</a>
              </div>
            </div>
            <div className="card animate-rise p-5 font-mono text-[13px] leading-relaxed [animation-delay:.15s]" aria-hidden="true">
              <div className="mb-4 flex gap-1.5"><span className="h-3 w-3 rounded-full bg-red-400/70" /><span className="h-3 w-3 rounded-full bg-yellow-400/70" /><span className="h-3 w-3 rounded-full bg-green-400/70" /></div>
              <p className="text-muted">{'// Code Assistant · Debug · JavaScript'}</p>
              <p className="mt-3"><span className="text-accent">Bug found:</span> <span className="text-muted">`items.length` throws when</span></p>
              <p className="text-muted">`items` is undefined.</p>
              <p className="mt-4 text-accent">- const n = items.length;</p>
              <p className="text-accent">+ const n = items?.length ?? 0;</p>
              <p className="mt-4 text-muted">Optional chaining guards the access and the<br />nullish default keeps the type numeric.</p>
            </div>
          </div>
        </section>

        <section id="tools" className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="max-w-xl text-3xl font-bold md:text-4xl">Everything you reach for, in one place</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {TOOLS.map((t) => (
              <article key={t.id} className="card p-6 transition hover:-translate-y-1 hover:border-accent">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-accent/15 text-accent"><Icon name={t.icon} /></span>
                <h3 className="mt-5 text-xl font-semibold">{t.name}</h3>
                <p className="mt-2 text-muted">{t.blurb}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-3xl font-bold md:text-4xl">From sign-up to result in minutes</h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {STEPS.map(([n, t, d]) => (<li key={n} className="border-t border-line pt-5"><span className="font-mono text-sm text-accent">{n}</span><h3 className="mt-2 text-lg font-semibold">{t}</h3><p className="mt-1 text-muted">{d}</p></li>))}
          </ol>
        </section>

        <section className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="text-3xl font-bold md:text-4xl">What people say</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <figure key={i} className="card flex flex-col justify-between p-6">
                <blockquote className="text-lg leading-snug">“{t.quote}”</blockquote>
                <figcaption className="mt-6 text-sm text-muted"><span className="font-semibold text-fg">{t.name}</span> · {t.role}</figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="pricing" className="mx-auto max-w-6xl px-5 py-20">
          <div className="mb-12 text-center"><h2 className="text-3xl font-bold md:text-4xl">Simple pricing</h2><p className="mt-3 text-muted">Start free. Upgrade when you need more. Prices in INR.</p></div>
          <PricingCards plans={plans} ctaFor={(p) => (p.price === 0 ? 'Start free' : `Get ${p.name}`)} onSelect={() => { window.location.href = user ? '/app/pricing' : '/signup'; }} />
        </section>

        <section className="mx-auto max-w-6xl px-5 pb-24">
          <div className="card relative overflow-hidden p-10 text-center md:p-16">
            <h2 className="text-3xl font-bold md:text-5xl">Ready to get a head start?</h2>
            <p className="mx-auto mt-3 max-w-md text-muted">Create your free account and run your first request in under a minute.</p>
            <Link to={primary.to} className="btn-primary mt-8 !px-8 !py-3.5 text-base">{primary.label}</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-muted">
          <Logo /><p>© {new Date().getFullYear()} NexusAI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
