import React from 'react';

export function Spinner({ className = 'h-5 w-5' }) {
  return <span role="status" aria-label="Loading" className={`inline-block animate-spin rounded-full border-2 border-current border-t-transparent ${className}`} />;
}

export function FullPageLoader() {
  return <div className="grid min-h-screen place-items-center text-accent"><Spinner className="h-8 w-8" /></div>;
}
