import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Spinner } from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { authAPI, getErrorMessage } from '../utils/api';
import useMeta from '../hooks/useMeta';

export default function Profile() {
  useMeta('Profile', 'Manage your NexusAI profile.', { noindex: true });
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState('');

  const saveName = async (e) => {
    e.preventDefault(); setBusy('name');
    try { const { data } = await authAPI.updateProfile({ name }); setUser(data.user); toast.success('Profile updated.'); }
    catch (err) { toast.error(getErrorMessage(err)); } finally { setBusy(''); }
  };
  const savePw = async (e) => {
    e.preventDefault(); setBusy('pw');
    try { await authAPI.changePassword(pw); setPw({ currentPassword: '', newPassword: '' }); toast.success('Password changed.'); }
    catch (err) { toast.error(getErrorMessage(err)); } finally { setBusy(''); }
  };

  return (
    <div className="max-w-xl space-y-8">
      <h1 className="text-3xl font-bold">Profile</h1>
      <form onSubmit={saveName} className="card space-y-4 p-6">
        <h2 className="font-semibold">Details</h2>
        <div><label className="label" htmlFor="pname">Name</label><input id="pname" className="input" value={name} onChange={(e) => setName(e.target.value)} minLength={2} maxLength={50} required /></div>
        <div><label className="label" htmlFor="pemail">Email</label><input id="pemail" className="input opacity-60" value={user.email} disabled /></div>
        <button className="btn-primary" disabled={busy === 'name' || name.trim() === user.name}>{busy === 'name' ? <Spinner className="h-4 w-4" /> : 'Save changes'}</button>
      </form>
      <form onSubmit={savePw} className="card space-y-4 p-6">
        <h2 className="font-semibold">Change password</h2>
        <div><label className="label" htmlFor="cur">Current password</label><input id="cur" type="password" autoComplete="current-password" className="input" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></div>
        <div><label className="label" htmlFor="new">New password</label><input id="new" type="password" autoComplete="new-password" minLength={8} className="input" required value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /><p className="mt-1 text-xs text-muted">8+ characters with a letter and a number.</p></div>
        <button className="btn-primary" disabled={busy === 'pw'}>{busy === 'pw' ? <Spinner className="h-4 w-4" /> : 'Update password'}</button>
      </form>
    </div>
  );
}
