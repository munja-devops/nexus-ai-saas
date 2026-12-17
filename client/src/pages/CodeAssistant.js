import React, { useState } from 'react';
import ToolShell, { Field } from '../components/ToolShell';
import useTool from '../hooks/useTool';
import { toolsAPI } from '../utils/api';

const TASKS = [['generate', 'Generate code'], ['debug', 'Debug'], ['explain', 'Explain'], ['refactor', 'Refactor'], ['optimize', 'Optimize']];
const LANGS = ['JavaScript', 'TypeScript', 'Python', 'Java', 'C++', 'C', 'Go', 'Rust', 'SQL', 'PHP', 'Bash'];

export default function CodeAssistant() {
  const { result, loading, error, run } = useTool(toolsAPI.codeAssistant);
  const [f, setF] = useState({ task: 'generate', language: 'JavaScript', description: '', code: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const generating = f.task === 'generate';

  return (
    <ToolShell title="AI Code Assistant" description="Generate, debug, explain, refactor or optimize code. Always review and test AI-written code before shipping it." onSubmit={() => run(f)} loading={loading} result={result} error={error} mono filename="answer.txt" submitLabel="Ask the assistant">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Task" htmlFor="task"><select id="task" className="input" value={f.task} onChange={set('task')}>{TASKS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select></Field>
        <Field label="Language" htmlFor="lang"><select id="lang" className="input" value={f.language} onChange={set('language')}>{LANGS.map((l) => <option key={l}>{l}</option>)}</select></Field>
      </div>
      <Field label={generating ? 'What should the code do? *' : 'Extra context (optional)'} htmlFor="desc">
        <textarea id="desc" maxLength={1500} rows={generating ? 5 : 2} required={generating} className="input" placeholder={generating ? 'A debounce function that supports leading and trailing calls' : 'e.g. It crashes when the list is empty'} value={f.description} onChange={set('description')} />
      </Field>
      {!generating && <Field label="Your code *" htmlFor="code" hint="Up to 6,000 characters."><textarea id="code" required maxLength={6000} rows={10} spellCheck={false} className="input font-mono text-[13px]" value={f.code} onChange={set('code')} /></Field>}
    </ToolShell>
  );
}
