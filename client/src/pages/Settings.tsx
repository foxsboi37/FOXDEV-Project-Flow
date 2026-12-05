import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Save, Settings as SettingsIcon, UserRound, Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import authService from '../services/authService';
import type { ProfileUpdate } from '../types/auth';

export default function Settings() {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [compact, setCompact] = useState(false);
  const [showTips, setShowTips] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const input: ProfileUpdate = { name, email };
      if (newPassword) { input.currentPassword = currentPassword; input.newPassword = newPassword; }
      await authService.updateProfile(input);
      await refreshUser();
      setCurrentPassword(''); setNewPassword('');
      setMessage('Your account profile has been updated.');
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } }; message?: string };
      setError(err.response?.data?.message || err.message || 'Unable to update profile.');
    } finally { setBusy(false); }
  };
  function savePreferences() {
    try { localStorage.setItem('foxdev-projectflow-preferences', JSON.stringify({ compact, showTips })); setMessage('Display preferences saved in this browser.'); }
    catch { setError('Unable to save browser preferences.'); }
  }
  return <main className="min-h-screen bg-[#0c0c10] px-5 py-8 text-white sm:px-8"><div className="mx-auto max-w-3xl">
    <Link to="/" className="text-xs text-violet-300">← Dashboard</Link>
    <div className="mt-6 flex items-center gap-3"><SettingsIcon className="text-violet-300"/><div><h1 className="text-2xl font-bold">Profile & settings</h1><p className="mt-1 text-xs text-zinc-500">Manage your account and display preferences</p></div></div>
    {error && <p role="alert" className="mt-5 rounded-lg border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-300">{error}</p>}
    {message && <p role="status" className="mt-5 rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-3 text-xs text-emerald-300">{message}</p>}
    <form onSubmit={saveProfile} className="mt-6 rounded-xl border border-white/[0.08] bg-[#15151c] p-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold"><UserRound size={16}/> Account profile</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-xs text-zinc-400">Display name<input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} className="mt-2 h-10 w-full rounded-lg border border-white/10 bg-[#101016] px-3 text-sm text-white outline-none focus:border-violet-500"/></label>
        <label className="text-xs text-zinc-400">Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 h-10 w-full rounded-lg border border-white/10 bg-[#101016] px-3 text-sm text-white outline-none focus:border-violet-500"/></label>
      </div>
      <div className="mt-6 border-t border-white/[0.07] pt-4"><h3 className="flex items-center gap-2 text-xs font-semibold"><Lock size={14}/> Change password (optional)</h3><div className="mt-3 grid gap-4 sm:grid-cols-2">
        <label className="text-xs text-zinc-400">Current password<input type="password" autoComplete="current-password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)} className="mt-2 h-10 w-full rounded-lg border border-white/10 bg-[#101016] px-3 text-sm text-white outline-none focus:border-violet-500"/></label>
        <label className="text-xs text-zinc-400">New password<input type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={e=>setNewPassword(e.target.value)} placeholder="At least 8 characters" className="mt-2 h-10 w-full rounded-lg border border-white/10 bg-[#101016] px-3 text-sm text-white outline-none focus:border-violet-500"/></label>
      </div><p className="mt-2 text-[10px] text-zinc-600">Your current password is required to change it. Leave both fields blank to keep your password.</p></div>
      <button type="submit" disabled={busy || !name.trim() || !email.trim()} className="primary-button mt-5 disabled:opacity-50"><Save size={14}/>{busy ? 'Saving...' : 'Save account changes'}</button>
    </form>
    <section className="mt-4 rounded-xl border border-white/[0.08] bg-[#15151c] p-5"><h2 className="text-sm font-semibold">Display preferences</h2>
      <label className="mt-4 flex items-center justify-between gap-3 text-xs text-zinc-300"><span>Compact layout</span><input type="checkbox" checked={compact} onChange={e=>setCompact(e.target.checked)} className="accent-violet-500"/></label>
      <label className="mt-4 flex items-center justify-between gap-3 text-xs text-zinc-300"><span>Show helpful tips</span><input type="checkbox" checked={showTips} onChange={e=>setShowTips(e.target.checked)} className="accent-violet-500"/></label>
      <button onClick={savePreferences} className="primary-button mt-5"><Save size={14}/> Save display preferences</button>
    </section>
  </div></main>;
}
