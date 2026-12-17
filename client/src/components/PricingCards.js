import React from 'react';
import Icon from './Icon';
import { Spinner } from './Spinner';

// onSelect(plan) is called when a paid/free card button is pressed. `current` marks the user's plan.
export default function PricingCards({ plans, current, onSelect, busyId, ctaFor }) {
  return (
    <div className="grid gap-5 md:grid-cols-3">
      {plans.map((p) => {
        const featured = p.id === 'pro';
        const isCurrent = current === p.id;
        return (
          <div key={p.id} className={`card relative flex flex-col p-7 ${featured ? 'border-accent shadow-[0_0_0_1px_rgb(var(--accent)),0_20px_60px_-20px_rgb(var(--accent)/.35)]' : ''}`}>
            {featured && <span className="absolute -top-3 left-7 rounded-full bg-accent px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-accentfg">Most popular</span>}
            <h3 className="text-xl font-bold">{p.name}</h3>
            <p className="mt-4 flex items-baseline gap-1">
              <span className="font-display text-5xl font-bold">₹{p.price.toLocaleString('en-IN')}</span>
              <span className="text-sm text-muted">{p.price ? '/month' : 'forever'}</span>
            </p>
            <ul className="my-7 flex-1 space-y-3 text-sm">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2.5"><Icon name="check" className="mt-0.5 h-4 w-4 shrink-0 text-accent" />{f}</li>
              ))}
            </ul>
            <button
              onClick={() => onSelect?.(p)}
              disabled={isCurrent || busyId === p.id}
              className={featured ? 'btn-primary w-full' : 'btn-ghost w-full'}
            >
              {busyId === p.id ? <Spinner className="h-4 w-4" /> : isCurrent ? 'Current plan' : ctaFor?.(p) || `Choose ${p.name}`}
            </button>
          </div>
        );
      })}
    </div>
  );
}
