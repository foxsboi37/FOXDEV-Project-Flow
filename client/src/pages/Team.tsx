import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { LoaderCircle, Users, UserPlus, Trash2, Mail, Check, X, RefreshCw } from 'lucide-react';
import projectService from '../services/projectService';
import teamService, { type TeamInvitation, type TeamMember } from '../services/teamService';
import type { Project } from '../types/project';
import { useAuth } from '../context/AuthContext';

type Role = 'ADMIN' | 'MEMBER' | 'VIEWER';
export default function Team() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectId, setProjectId] = useState('');
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [invitations, setInvitations] = useState<TeamInvitation[]>([]);
  const [myInvitations, setMyInvitations] = useState<TeamInvitation[]>([]);
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('MEMBER');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const selectedProject = useMemo(() => projects.find(p => p.id === projectId), [projects, projectId]);
  const { user } = useAuth();
  const currentRole = selectedProject?.members.find(m => m.userId === user?.id)?.role;
  const canManage = currentRole === 'OWNER' || currentRole === 'ADMIN';
  const reload = async (id: string) => {
    if (!id) return;
    const [nextMembers, nextInvites] = await Promise.all([
      teamService.getMembers(id), teamService.getProjectInvitations(id),
    ]);
    setMembers(nextMembers);
    setInvitations(nextInvites);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [list, incoming] = await Promise.all([projectService.getProjects(), teamService.getMyInvitations()]);
        if (!active) return;
        setProjects(list);
        setMyInvitations(incoming);
        if (list[0]) setProjectId(list[0].id);
      } catch (e) {
        if (active) setError(e instanceof Error ? e.message : 'Unable to load team data.');
      } finally { if (active) setLoading(false); }
    })();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    if (!projectId) { setMembers([]); setInvitations([]); return; }
    Promise.all([teamService.getMembers(projectId), teamService.getProjectInvitations(projectId)])
      .then(([m, i]) => { if (active) { setMembers(m); setInvitations(i); } })
      .catch(e => { if (active) setError(e instanceof Error ? e.message : 'Unable to load project team.'); });
    return () => { active = false; };
  }, [projectId]);

  const run = async (action: () => Promise<void>, success: string) => {
    setBusy(true); setError(''); setMessage('');
    try { await action(); setMessage(success); if (projectId) await reload(projectId); setMyInvitations(await teamService.getMyInvitations()); }
    catch (e) { setError(e instanceof Error ? e.message : 'The action could not be completed.'); }
    finally { setBusy(false); }
  };

  const invite = () => run(async () => {
    if (!projectId) throw new Error('Choose a project first.');
    await teamService.invite(projectId, email, role);
    setEmail('');
  }, 'Invitation created. If the recipient already has an account, it will appear in their invitations.');

  return <main className="min-h-screen bg-[#0c0c10] px-5 py-8 text-white sm:px-8">
    <div className="mx-auto max-w-5xl">
      <Link to="/" className="text-xs text-violet-300">← Dashboard</Link>
      <div className="mt-6 flex items-center gap-3"><Users className="text-violet-300"/><div><h1 className="text-2xl font-bold">Team management</h1><p className="mt-1 text-xs text-zinc-500">Invite collaborators and manage project access</p></div></div>
      {error && <p role="alert" className="mt-5 rounded-lg border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-300">{error}</p>}
      {message && <p role="status" className="mt-5 rounded-lg border border-emerald-400/20 bg-emerald-400/10 p-3 text-xs text-emerald-300">{message}</p>}
      {loading ? <div className="py-16 text-center text-zinc-500"><LoaderCircle className="mx-auto animate-spin"/>Loading team...</div> : <>
        {myInvitations.length > 0 && <section className="mt-6 rounded-xl border border-violet-400/20 bg-violet-500/[0.06] p-5">
          <h2 className="text-sm font-semibold">Invitations for you</h2>
          <div className="mt-3 space-y-3">{myInvitations.map(inv => <div key={inv.id} className="flex flex-col justify-between gap-3 rounded-lg border border-white/[0.08] bg-[#111116] p-3 sm:flex-row sm:items-center">
            <div><p className="text-xs font-semibold">{inv.project.name}</p><p className="mt-1 text-[10px] text-zinc-500">Invited by {inv.invitedBy.name} · {inv.role}</p></div>
            <div className="flex gap-2"><button disabled={busy} onClick={() => void run(async () => { await teamService.respond(inv.id, true); }, 'Invitation accepted.')} className="rounded-lg bg-violet-500 px-3 py-2 text-[10px] font-semibold"><Check size={13} className="mr-1 inline"/>Accept</button><button disabled={busy} onClick={() => void run(async () => { await teamService.respond(inv.id, false); }, 'Invitation declined.')} className="rounded-lg border border-white/10 px-3 py-2 text-[10px] text-zinc-300"><X size={13} className="mr-1 inline"/>Decline</button></div>
          </div>)}</div>
        </section>}
        <section className="mt-6 rounded-xl border border-white/[0.08] bg-[#15151c] p-5">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-sm font-semibold">Project team</h2><p className="mt-1 text-[10px] text-zinc-500">Select a project to manage its members</p></div>
            <select value={projectId} onChange={e => setProjectId(e.target.value)} className="h-10 min-w-0 rounded-lg border border-white/10 bg-[#101016] px-3 text-xs sm:min-w-56">{projects.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          </div>
          {!projects.length ? <p className="py-10 text-center text-xs text-zinc-500">Create a project before inviting team members.</p> : <>
            {canManage && <div className="mt-5 grid gap-2 sm:grid-cols-[1fr_130px_auto]">
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="colleague@example.com" className="h-10 rounded-lg border border-white/10 bg-[#101016] px-3 text-xs outline-none focus:border-violet-500"/>
              <select value={role} onChange={e => setRole(e.target.value as Role)} className="h-10 rounded-lg border border-white/10 bg-[#101016] px-3 text-xs"><option value="MEMBER">Member</option><option value="VIEWER">Viewer</option><option value="ADMIN">Admin</option></select>
              <button disabled={busy || !email.trim()} onClick={() => void invite()} className="rounded-lg bg-violet-500 px-4 py-2 text-xs font-semibold disabled:opacity-50"><UserPlus size={14} className="mr-1 inline"/>Invite</button>
            </div>}
            <div className="mt-6 space-y-2">{members.map(member => <article key={member.id} className="flex flex-col justify-between gap-3 rounded-lg border border-white/[0.07] bg-[#111116] p-3 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-3"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-xs font-bold text-violet-300">{member.user.name.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase()}</span><div className="min-w-0"><p className="truncate text-xs font-semibold">{member.user.name}</p><p className="truncate text-[10px] text-zinc-500">{member.user.email}</p></div></div>
              <div className="flex items-center gap-2"><span className="text-[10px] text-zinc-600">{member.role}</span>{canManage && member.role !== 'OWNER' && <><select aria-label={`Role for ${member.user.name}`} disabled={busy} value={member.role} onChange={e => void run(async () => { await teamService.updateRole(projectId, member.id, e.target.value as TeamMember['role']); }, 'Member role updated.')} className="h-8 rounded-md border border-white/10 bg-[#101016] px-2 text-[10px]"><option value="ADMIN">Admin</option><option value="MEMBER">Member</option><option value="VIEWER">Viewer</option></select><button aria-label={`Remove ${member.user.name}`} disabled={busy} onClick={() => { if (window.confirm(`Remove ${member.user.name} from this project?`)) void run(async () => teamService.remove(projectId, member.id), 'Member removed.'); }} className="rounded-md p-2 text-zinc-500 hover:bg-rose-500/10 hover:text-rose-300"><Trash2 size={14}/></button></>}</div>
            </article>)}</div>
            {canManage && invitations.length > 0 && <div className="mt-6 border-t border-white/[0.07] pt-4"><h3 className="text-xs font-semibold">Pending invitations</h3><div className="mt-2 space-y-2">{invitations.map(inv => <div key={inv.id} className="flex items-center justify-between gap-2 text-[10px] text-zinc-400"><span className="flex min-w-0 items-center gap-2 truncate"><Mail size={12}/>{inv.email}</span><span>{inv.role} · expires {new Date(inv.expiresAt).toLocaleDateString()}</span></div>)}</div></div>}
            <button onClick={() => void run(async () => { await reload(projectId); }, 'Team refreshed.')} className="mt-5 text-[10px] text-violet-300"><RefreshCw size={11} className="mr-1 inline"/>Refresh</button>
          </>}
        </section>
      </>}
    </div>
  </main>;
}
