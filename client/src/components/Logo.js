import React from 'react';
import { Link } from 'react-router-dom';

export default function Logo({ to = '/' }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight" aria-label="NexusAI home">
      <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-accentfg">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinejoin="round"><path d="M9 23V9l14 14V9" /></svg>
      </span>
      NexusAI
    </Link>
  );
}
