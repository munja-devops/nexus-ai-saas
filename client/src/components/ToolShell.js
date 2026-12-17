import React, { useState } from 'react';
import Icon from './Icon';
import { Spinner } from './Spinner';
import useMeta from '../hooks/useMeta';

function OutputPanel({ result, loading, error, mono, filename }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try { await navigator.clipboard.writeText(result); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([result], { type: 'text/plain' }));
    Object.assign(document.createElement('a'), { href: url, download: filename }).click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="card flex min-h-[420px] flex-col" aria-live="polite" aria-busy={loading}>
      <div className="flex items-center justify-between border-b border-line px-5 py-3">
        <h2 className="text-sm font-semibold">Output</h2>
        {result && (
          <div className="flex gap-2">
            <button onClick={copy} className="btn-ghost !px-3 !py-1.5 text-xs">{copied ? <Icon name="check" className="h-3.5 w-3.5" /> : <Icon name="copy" className="h-3.5 w-3.5" />}{copied ? 'Copied' : 'Copy'}</button>
            <button onClick={download} className="btn-ghost !px-3 !py-1.5 text-xs"><Icon name="download" className="h-3.5 w-3.5" />.txt</button>
          </div>
        )}
      </div>
      <div className="flex-1 overflow-auto p-5">
        {loading ? (
          <div className="space-y-3" aria-label="Generating">
            {[90, 100, 75, 95, 60, 85, 40].map((w, i) => <div key={i} className="skeleton h-4" style={{ width: `${w}%` }} />)}
          </div>
        ) : error ? (
          <p role="alert" className="rounded-xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-400">{error}</p>
        ) : result ? (
          <pre className={`whitespace-pre-wrap break-words text-sm leading-relaxed ${mono ? 'font-mono text-[13px]' : 'font-body'}`}>{result}</pre>
        ) : (
          <div className="grid h-full min-h-[300px] place-items-center text-center text-sm text-muted">
            <div><Icon name="bolt" className="mx-auto mb-3 h-8 w-8 opacity-40" />Your result will appear here.</div>
          </div>
        )}
      </div>
    </section>
  );
}

export default function ToolShell({ title, description, onSubmit, loading, result, error, mono, filename, submitLabel = 'Generate', children }) {
  useMeta(title, description, { noindex: true });
  return (
    <div>
      <div className="mb-8"><h1 className="text-3xl font-bold">{title}</h1><p className="mt-1 max-w-2xl text-muted">{description}</p></div>
      <div className="grid gap-6 xl:grid-cols-2">
        <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="card space-y-5 self-start p-6">
          {children}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? <><Spinner className="h-4 w-4" /> Working…</> : <><Icon name="bolt" className="h-4 w-4" />{submitLabel}</>}
          </button>
        </form>
        <OutputPanel result={result} loading={loading} error={error} mono={mono} filename={filename} />
      </div>
    </div>
  );
}

export function Field({ label, htmlFor, hint, children }) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
