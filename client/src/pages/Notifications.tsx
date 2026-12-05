import { useEffect, useState } from 'react';
import { Activity, Bell, CheckCheck, LoaderCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import notificationService, { type AppNotification } from '../services/notificationService';

export default function Notifications() {
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const load = async () => {
    const result = await notificationService.list();
    setItems(result.notifications); setUnread(result.unreadCount);
  };
  useEffect(() => {
    let active = true;
    notificationService.list().then(result => { if (active) { setItems(result.notifications); setUnread(result.unreadCount); } })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Unable to load notifications.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);
  const markOne = async (id: string) => {
    setBusy(true); setError('');
    try { await notificationService.markRead(id); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to update notification.'); }
    finally { setBusy(false); }
  };
  const markAll = async () => {
    setBusy(true); setError('');
    try { await notificationService.markAllRead(); await load(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Unable to update notifications.'); }
    finally { setBusy(false); }
  };
  const stamp = (value: string) => new Date(value).toLocaleString();
  return <main className="min-h-screen bg-[#0c0c10] px-5 py-8 text-white sm:px-8"><div className="mx-auto max-w-4xl">
    <Link to="/" className="text-xs text-violet-300">← Dashboard</Link>
    <div className="mt-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div className="flex items-center gap-3"><Bell className="text-violet-300"/><div><h1 className="text-2xl font-bold">Notifications</h1><p className="mt-1 text-xs text-zinc-500">{unread} unread notifications</p></div></div>
      <button disabled={busy || unread === 0} onClick={() => void markAll()} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] text-zinc-300 disabled:opacity-40"><CheckCheck size={13} className="mr-1 inline"/>Mark all read</button>
    </div>
    {error && <p role="alert" className="mt-5 text-xs text-rose-300">{error}</p>}
    {loading ? <div className="py-16 text-center text-xs text-zinc-500"><LoaderCircle className="mx-auto mb-2 animate-spin"/>Loading notifications...</div> : items.length ? <div className="mt-6 space-y-3">{items.map(item=><article key={item.id} className={`flex gap-3 rounded-xl border p-4 ${item.readAt ? 'border-white/[0.07] bg-[#15151c]' : 'border-violet-400/20 bg-violet-500/[0.06]'}`}>
      <Activity size={16} className="mt-1 shrink-0 text-violet-300"/><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><p className="text-xs font-semibold text-zinc-100">{item.title}</p>{!item.readAt && <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[9px] text-violet-300">New</span>}</div><p className="mt-1 text-xs text-zinc-400">{item.message}</p><p className="mt-2 text-[10px] text-zinc-600">{stamp(item.createdAt)}</p>{item.link && <Link to={item.link} className="mt-2 inline-block text-[10px] text-violet-300">Open</Link>}</div>
      {!item.readAt && <button disabled={busy} onClick={()=>void markOne(item.id)} className="self-start rounded-md border border-white/10 px-2 py-1 text-[9px] text-zinc-400 disabled:opacity-40">Mark read</button>}
    </article>)}</div> : <p className="mt-8 text-sm text-zinc-500">You're all caught up. No notifications yet.</p>}
  </div></main>;
}
