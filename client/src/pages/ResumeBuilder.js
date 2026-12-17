import React, { useState } from 'react';
import ToolShell, { Field } from '../components/ToolShell';
import useTool from '../hooks/useTool';
import { toolsAPI } from '../utils/api';

export default function ResumeBuilder() {
  const { result, loading, error, run } = useTool(toolsAPI.resumeBuilder);
  const [f, setF] = useState({ jobTitle: '', experience: '', skills: '', education: '', achievements: '' });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <ToolShell title="AI Resume Builder" description="Tell us about yourself. We'll draft an ATS-friendly resume. Anything you leave out becomes a [placeholder] rather than an invented fact."
      onSubmit={() => run(f)} loading={loading} result={result} error={error} filename="resume.txt" submitLabel="Build my resume">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Target job title *" htmlFor="jobTitle"><input id="jobTitle" required maxLength={100} className="input" placeholder="Frontend Developer" value={f.jobTitle} onChange={set('jobTitle')} /></Field>
        <Field label="Experience *" htmlFor="experience"><input id="experience" required maxLength={30} className="input" placeholder="3 years" value={f.experience} onChange={set('experience')} /></Field>
      </div>
      <Field label="Skills *" htmlFor="skills" hint="Comma-separated."><textarea id="skills" required maxLength={600} rows={2} className="input" placeholder="React, Node.js, MongoDB, Tailwind" value={f.skills} onChange={set('skills')} /></Field>
      <Field label="Education" htmlFor="education"><input id="education" maxLength={300} className="input" placeholder="B.Tech Computer Engineering, 2025" value={f.education} onChange={set('education')} /></Field>
      <Field label="Achievements" htmlFor="achievements" hint="Real numbers make the strongest bullets."><textarea id="achievements" maxLength={1200} rows={4} className="input" placeholder="Cut page load time by 40%. Led a team of 3 on a college project." value={f.achievements} onChange={set('achievements')} /></Field>
    </ToolShell>
  );
}
