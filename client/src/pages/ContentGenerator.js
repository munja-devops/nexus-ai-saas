import React, { useState } from 'react';
import ToolShell, { Field } from '../components/ToolShell';
import useTool from '../hooks/useTool';
import { toolsAPI } from '../utils/api';

const TYPES = [['blog-post', 'Blog post'], ['social-media', 'Social media post'], ['email', 'Email'], ['product-description', 'Product description'], ['ad-copy', 'Ad copy']];
const TONES = ['professional', 'casual', 'persuasive', 'friendly', 'witty'];

export default function ContentGenerator() {
  const { result, loading, error, run } = useTool(toolsAPI.contentGenerator);
  const [f, setF] = useState({ contentType: 'blog-post', topic: '', tone: 'professional', wordCount: 400, keywords: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <ToolShell title="AI Content Generator" description="Pick a format and tone, describe the topic, and get a first draft in seconds." onSubmit={() => run(f)} loading={loading} result={result} error={error} filename="content.txt">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Content type" htmlFor="type"><select id="type" className="input" value={f.contentType} onChange={set('contentType')}>{TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
        <Field label="Tone" htmlFor="tone"><select id="tone" className="input capitalize" value={f.tone} onChange={set('tone')}>{TONES.map((t) => <option key={t}>{t}</option>)}</select></Field>
      </div>
      <Field label="Topic *" htmlFor="topic"><textarea id="topic" required maxLength={400} rows={3} className="input" placeholder="Why small businesses should start an email newsletter" value={f.topic} onChange={set('topic')} /></Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Length (words)" htmlFor="words"><input id="words" type="number" min={50} max={1200} step={50} className="input" value={f.wordCount} onChange={set('wordCount')} /></Field>
        <Field label="Keywords" htmlFor="kw"><input id="kw" maxLength={200} className="input" placeholder="email marketing, growth" value={f.keywords} onChange={set('keywords')} /></Field>
      </div>
    </ToolShell>
  );
}
