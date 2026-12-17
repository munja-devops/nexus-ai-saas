import React from 'react';
import { Link } from 'react-router-dom';
import useMeta from '../hooks/useMeta';

export default function NotFound() {
  useMeta('Page not found', 'This page does not exist.', { noindex: true });
  return (
    <div className="grid min-h-screen place-items-center px-4 text-center">
      <div>
        <p className="font-mono text-sm text-accent">404</p>
        <h1 className="mt-2 text-4xl font-bold">Nothing here.</h1>
        <p className="mb-6 mt-2 text-muted">The page you're after doesn't exist or has moved.</p>
        <Link to="/" className="btn-primary">Back to home</Link>
      </div>
    </div>
  );
}
