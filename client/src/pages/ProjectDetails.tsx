import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Activity, ArrowLeft, CalendarDays, CheckCircle2, Circle, Clock3, Filter, LoaderCircle, LogOut, MessageSquare, Plus, RefreshCw, Search, Send, Trash2, Users, X, Zap } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTasks } from '../hooks/useTasks';
import projectService from '../services/projectService';
import taskService from '../services/taskService';
import commentService, { type TaskComment } from '../services/commentService';
import activityService, { type ProjectActivity } from '../services/activityService';
import type { Project } from '../types/project';
import type { Task, TaskInput, TaskPriority, TaskStatus } from '../types/task';

const columns: { status: TaskStatus; label: string; icon: typeof Circle }[] = [
  { status: 'TODO', label: 'To do', icon: Circle },
  { status: 'IN_PROGRESS', label: 'In progress', icon: Clock3 },
  { status: 'IN_REVIEW', label: 'In review', icon: RefreshCw },
  { status: 'DONE', label: 'Done', icon: CheckCircle2 },
];
const priorityStyles: Record<TaskPriority, string> = {
  LOW: 'border-zinc-500/20 bg-zinc-500/10 text-zinc-400',
  MEDIUM: 'border-sky-400/20 bg-sky-400/10 text-sky-300',
  HIGH: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
  URGENT: 'border-rose-400/20 bg-rose-400/10 text-rose-300',
};
const emptyForm: TaskInput = { title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '', assigneeId: '' };
const inputClass = 'h-10 w-full rounded-lg border border-white/10 bg-[#101016] px-3 text-sm text-white outline-none focus:border-violet-500';
function dateLabel(value: string | null) {
  if (!value) return 'No due date';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'No due date' : new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}
function initials(name: string) { return name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(); }

export default function ProjectDetails() {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { tasks, isLoading: tasksLoading, error: tasksError, refreshTasks, createTask, updateTask, deleteTask } = useTasks(projectId);
  const [project, setProject] = useState<Project | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [pageError, setPageError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [form, setForm] = useState<TaskInput>(emptyForm);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [comments, setComments] = useState<TaskComment[]>([]);
  const [commentText, setCommentText] = useState('');
  const [commentsLoading, setCommentsLoading] = useState(false);
  const [commentError, setCommentError] = useState('');
  const [commentSaving, setCommentSaving] = useState(false);
  const [activity, setActivity] = useState<ProjectActivity[]>([]);
  const [activityError, setActivityError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  const [activePanel, setActivePanel] = useState<'board' | 'activity' | 'team'>('board');

  useEffect(() => {
    let active = true;
    if (!projectId) { setPageError('Missing project ID.'); setPageLoading(false); return; }
    setPageLoading(true);
    projectService.getProject(projectId).then((value) => { if (active) setProject(value); })
      .catch((error: unknown) => { if (active) setPageError(error instanceof Error ? error.message : 'Unable to load project.'); })
      .finally(() => { if (active) setPageLoading(false); });
    activityService.getProjectActivity(projectId).then((items) => { if (active) setActivity(items); })
      .catch((error: unknown) => { if (active) setActivityError(error instanceof Error ? error.message : 'Unable to load activity.'); });
    return () => { active = false; };
  }, [projectId]);

  const filteredTasks = useMemo(() => tasks.filter((task) => {
    const matchesSearch = `${task.title} ${task.description ?? ''} ${task.assignee?.name ?? ''}`.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (statusFilter === 'ALL' || task.status === statusFilter)
      && (priorityFilter === 'ALL' || task.priority === priorityFilter)
      && (assigneeFilter === 'ALL' || (assigneeFilter === 'UNASSIGNED' ? !task.assigneeId : task.assigneeId === assigneeFilter));
  }), [tasks, search, statusFilter, priorityFilter, assigneeFilter]);
  const completed = tasks.filter((task) => task.status === 'DONE').length;
  const progress = tasks.length ? Math.round(completed / tasks.length * 100) : 0;

  async function signOut() { try { await logout(); } finally { navigate('/login', { replace: true }); } }
  function openCreate(status: TaskStatus = 'TODO') { setEditing(null); setForm({ ...emptyForm, status }); setFormError(''); setModalOpen(true); }
  function openEdit(task: Task) {
    setEditing(task);
    setForm({ title: task.title, description: task.description ?? '', status: task.status, priority: task.priority, dueDate: task.dueDate?.slice(0, 10) ?? '', assigneeId: task.assigneeId ?? '' });
    setFormError(''); setModalOpen(true);
  }
  async function submitTask(event: FormEvent) {
    event.preventDefault();
    if (!form.title?.trim()) { setFormError('A task title is required.'); return; }
    setSaving(true); setFormError('');
    const payload: TaskInput = { title: form.title.trim(), description: form.description?.trim() || null, status: form.status, priority: form.priority, dueDate: form.dueDate || null, assigneeId: form.assigneeId || null };
    try {
      if (editing) await updateTask(editing.id, payload); else await createTask(payload);
      setModalOpen(false); setForm(emptyForm);
      if (selectedTask && editing?.id === selectedTask.id) setSelectedTask(await taskService.getTask(projectId!, editing.id));
      void activityService.getProjectActivity(projectId!).then(setActivity).catch(() => undefined);
    } catch (error) { setFormError(error instanceof Error ? error.message : 'Unable to save task.'); }
    finally { setSaving(false); }
  }
  async function changeStatus(task: Task, status: TaskStatus) {
    try { await updateTask(task.id, { status }); void activityService.getProjectActivity(projectId!).then(setActivity).catch(() => undefined); }
    catch (error) { window.alert(error instanceof Error ? error.message : 'Unable to update task.'); }
  }
  async function removeTask(task: Task) {
    if (!window.confirm(`Delete "${task.title}"?`)) return;
    try { await deleteTask(task.id); if (selectedTask?.id === task.id) setSelectedTask(null); void activityService.getProjectActivity(projectId!).then(setActivity).catch(() => undefined); }
    catch (error) { window.alert(error instanceof Error ? error.message : 'Unable to delete task.'); }
  }
  async function openTaskDetails(task: Task) {
    setSelectedTask(task); setCommentError(''); setCommentsLoading(true); setComments([]);
    try { setComments(await commentService.getComments(projectId!, task.id)); }
    catch (error) { setCommentError(error instanceof Error ? error.message : 'Unable to load comments.'); }
    finally { setCommentsLoading(false); }
  }
  async function submitComment(event: FormEvent) {
    event.preventDefault();
    if (!selectedTask || !commentText.trim()) return;
    setCommentSaving(true); setCommentError('');
    try {
      const created = await commentService.createComment(projectId!, selectedTask.id, commentText.trim());
      setComments((current) => [...current, created]); setCommentText('');
      void activityService.getProjectActivity(projectId!).then(setActivity).catch(() => undefined);
      await refreshTasks().catch(() => undefined);
    } catch (error) { setCommentError(error instanceof Error ? error.message : 'Unable to post comment.'); }
    finally { setCommentSaving(false); }
  }
  async function removeComment(comment: TaskComment) {
    if (!selectedTask || !window.confirm('Delete this comment?')) return;
    try { await commentService.deleteComment(projectId!, selectedTask.id, comment.id); setComments((current) => current.filter((item) => item.id !== comment.id)); }
    catch (error) { setCommentError(error instanceof Error ? error.message : 'Unable to delete comment.'); }
  }

  if (pageLoading) return <div className="flex min-h-screen items-center justify-center gap-3 bg-[#0c0c10] text-sm text-zinc-400"><LoaderCircle className="animate-spin text-violet-400" /> Loading project...</div>;
  if (pageError || !project) return <div className="flex min-h-screen flex-col items-center justify-center bg-[#0c0c10] text-white"><p className="text-lg font-semibold">Project unavailable</p><p className="mt-2 text-sm text-zinc-500">{pageError || 'Project not found.'}</p><Link className="mt-5 text-sm text-violet-300" to="/projects">Back to projects</Link></div>;

  return <div className="min-h-screen bg-[#0c0c10] text-white">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] flex-col border-r border-white/[0.07] bg-[#111116] lg:flex">
      <div className="flex h-[76px] items-center gap-3 border-b border-white/[0.07] px-6"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600"><Zap size={22} fill="white" /></div><div><b>FOXDEV.</b><p className="text-[10px] tracking-[0.2em] text-zinc-500">PROJECTFLOW</p></div></div>
      <nav className="flex-1 space-y-1 p-4"><Link to="/" className="block rounded-xl px-3 py-3 text-sm text-zinc-400 hover:bg-white/5">Overview</Link><Link to="/projects" className="block rounded-xl px-3 py-3 text-sm text-violet-300 hover:bg-white/5">Projects</Link><Link to="/team" className="block rounded-xl px-3 py-3 text-sm text-zinc-400 hover:bg-white/5">Team</Link><Link to="/settings" className="block rounded-xl px-3 py-3 text-sm text-zinc-400 hover:bg-white/5">Profile & settings</Link></nav>
      <div className="border-t border-white/[0.07] p-4"><p className="truncate text-xs font-semibold">{user?.name}</p><p className="truncate text-[10px] text-zinc-500">{user?.email}</p><button onClick={signOut} className="mt-4 flex items-center gap-2 text-xs text-zinc-400 hover:text-rose-300"><LogOut size={14}/> Sign out</button></div>
    </aside>
    <div className="lg:pl-[250px]">
      <header className="sticky top-0 z-20 flex min-h-[76px] items-center justify-between gap-3 border-b border-white/[0.07] bg-[#0c0c10]/90 px-4 backdrop-blur-xl sm:px-8"><div className="min-w-0"><p className="text-xs text-zinc-500"><Link to="/projects">Projects</Link> / {project.name}</p><h1 className="truncate text-sm font-semibold">{project.name}</h1></div><div className="flex items-center gap-2"><Link to="/notifications" className="rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-400">Notifications</Link><Link to="/projects" className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-400"><ArrowLeft size={14}/> Projects</Link><span className="hidden text-xs text-zinc-400 sm:inline">{user?.name}</span></div></header>
      <main className="mx-auto max-w-[1600px] px-4 py-7 sm:px-8 lg:px-10">
        <section className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-start"><div className="min-w-0"><p className="mb-2 text-xs font-semibold tracking-widest text-violet-300">PROJECT WORKSPACE</p><div className="flex items-center gap-3"><span className="h-9 w-1.5 rounded-full" style={{backgroundColor:project.color}}/><h2 className="break-words text-2xl font-bold">{project.name}</h2></div><p className="mt-2 max-w-3xl text-sm text-zinc-500">{project.description || 'No description added.'}</p><div className="mt-3 flex flex-wrap gap-4 text-xs text-zinc-500"><span><CalendarDays className="mr-1 inline" size={13}/>Due {dateLabel(project.dueDate)}</span><span><Users className="mr-1 inline" size={13}/>{project.members.length} members</span><span>{project.status.replace('_',' ')}</span></div></div><button onClick={()=>openCreate()} className="primary-button self-start"><Plus size={15}/> Add task</button></section>
        <section className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3"><div className="surface-card p-4"><p className="text-xs text-zinc-500">Total tasks</p><p className="mt-2 text-2xl font-bold">{tasks.length}</p></div><div className="surface-card p-4"><p className="text-xs text-zinc-500">Completed</p><p className="mt-2 text-2xl font-bold text-emerald-300">{completed}</p></div><div className="surface-card p-4"><div className="flex justify-between text-xs text-zinc-500"><span>Progress</span><b className="text-violet-300">{progress}%</b></div><div className="mt-3 h-2 rounded-full bg-white/10"><div className="h-2 rounded-full bg-violet-500" style={{width:`${progress}%`}}/></div></div></section>
        <div className="mb-5 flex flex-wrap gap-2 border-b border-white/[0.07] pb-3">{(['board','activity','team'] as const).map((panel)=><button key={panel} onClick={()=>setActivePanel(panel)} className={`rounded-lg px-4 py-2 text-xs font-semibold capitalize ${activePanel===panel?'bg-violet-500/15 text-violet-300':'text-zinc-500 hover:bg-white/5'}`}>{panel==='activity'?'Activity timeline':panel==='team'?'Team members':'Task board'}</button>)}</div>
        {activePanel==='board' && <>
          <div className="mb-4 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4"><label className="relative"><Search className="absolute left-3 top-3 text-zinc-500" size={15}/><input className={`${inputClass} pl-9`} placeholder="Search tasks..." value={search} onChange={e=>setSearch(e.target.value)}/></label><label className="relative"><Filter className="absolute left-3 top-3 text-zinc-500" size={15}/><select className={`${inputClass} pl-9`} value={statusFilter} onChange={e=>setStatusFilter(e.target.value)}><option value="ALL">All statuses</option>{columns.map(c=><option key={c.status} value={c.status}>{c.label}</option>)}</select></label><select className={inputClass} value={priorityFilter} onChange={e=>setPriorityFilter(e.target.value)}><option value="ALL">All priorities</option>{(['LOW','MEDIUM','HIGH','URGENT'] as TaskPriority[]).map(p=><option key={p} value={p}>{p}</option>)}</select><select className={inputClass} value={assigneeFilter} onChange={e=>setAssigneeFilter(e.target.value)}><option value="ALL">All assignees</option><option value="UNASSIGNED">Unassigned</option>{project.members.map(m=><option key={m.userId} value={m.userId}>{m.user.name}</option>)}</select></div>
          {tasksError&&<p role="alert" className="mb-3 text-sm text-rose-300">{tasksError}</p>}
          {tasksLoading?<div className="surface-card flex min-h-48 items-center justify-center gap-2 text-sm text-zinc-400"><LoaderCircle className="animate-spin"/>Loading tasks...</div>:<div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 2xl:grid-cols-4">{columns.map(column=>{const Icon=column.icon;const list=filteredTasks.filter(t=>t.status===column.status).sort((a,b)=>a.position-b.position);return <section key={column.status} className="min-w-0 rounded-xl border border-white/[0.07] bg-[#111116] p-3"><div className="mb-3 flex items-center justify-between"><h3 className="flex items-center gap-2 text-xs font-semibold"><Icon size={15} className="text-violet-300"/>{column.label}<span className="text-zinc-500">{list.length}</span></h3><button onClick={()=>openCreate(column.status)} className="rounded-md p-1 text-zinc-400 hover:bg-white/5"><Plus size={15}/></button></div><div className="space-y-2">{list.map(task=><article key={task.id} className="rounded-lg border border-white/[0.07] bg-[#191920] p-3"><div className="flex items-start justify-between gap-2"><button onClick={()=>void openTaskDetails(task)} className="text-left text-xs font-semibold leading-5 hover:text-violet-300">{task.title}</button><button onClick={()=>void removeTask(task)} aria-label={`Delete ${task.title}`} className="text-zinc-600 hover:text-rose-300"><Trash2 size={13}/></button></div>{task.description&&<p className="mt-2 line-clamp-2 text-[11px] text-zinc-500">{task.description}</p>}<div className="mt-3 flex flex-wrap items-center gap-2"><span className={`rounded-full border px-2 py-1 text-[9px] ${priorityStyles[task.priority]}`}>{task.priority}</span>{task.dueDate&&<span className="text-[10px] text-zinc-500">{dateLabel(task.dueDate)}</span>}</div><div className="mt-3 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2"><button onClick={()=>void openTaskDetails(task)} className="flex items-center gap-1 text-[10px] text-zinc-500 hover:text-violet-300"><MessageSquare size={12}/>{task._count.comments} comments</button><select aria-label={`Status for ${task.title}`} value={task.status} onChange={e=>void changeStatus(task,e.target.value as TaskStatus)} className="max-w-[110px] rounded-md border border-white/10 bg-[#101016] px-1 py-1 text-[9px] text-zinc-300">{columns.map(c=><option key={c.status} value={c.status}>{c.label}</option>)}</select></div><p className="mt-2 truncate text-[10px] text-zinc-500">{task.assignee?.name??'Unassigned'}</p><button onClick={()=>openEdit(task)} className="mt-2 text-[10px] font-semibold text-violet-300 hover:text-violet-200">Edit task</button></article>)}{!list.length&&<p className="rounded-lg border border-dashed border-white/10 py-6 text-center text-[10px] text-zinc-600">{filteredTasks.length?'No matching tasks':'No tasks yet'}</p>}</div></section>})}</div>}
        </>}
        {activePanel==='activity'&&<section className="surface-card p-5"><div className="mb-5 flex items-center gap-2"><Activity size={17} className="text-violet-300"/><h3 className="text-sm font-semibold">Project activity</h3></div>{activityError&&<p className="mb-3 text-xs text-rose-300">{activityError}</p>}{activity.length?<div className="space-y-4">{activity.map(item=><div key={item.id} className="flex gap-3 border-b border-white/[0.06] pb-4"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-[10px] font-bold text-violet-300">{initials(item.actor.name)}</span><div className="min-w-0"><p className="text-xs text-zinc-300"><b>{item.actor.name}</b> · {item.details||item.action}</p><p className="mt-1 text-[10px] text-zinc-600">{dateLabel(item.createdAt)}</p></div></div>)}</div>:<p className="text-xs text-zinc-500">No activity has been recorded yet.</p>}</section>}
        {activePanel==='team'&&<section className="surface-card p-5"><div className="mb-4 flex items-center justify-between"><div><h3 className="text-sm font-semibold">Project members</h3><p className="mt-1 text-xs text-zinc-500">Current members and their project roles</p></div><span className="text-xs text-zinc-500">{project.members.length} members</span></div><div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">{project.members.map(member=><div key={member.id} className="flex items-center gap-3 rounded-xl border border-white/[0.07] bg-[#111116] p-4"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-violet-500/15 text-xs font-bold text-violet-300">{initials(member.user.name)}</span><div className="min-w-0 flex-1"><p className="truncate text-xs font-semibold">{member.user.name}</p><p className="truncate text-[10px] text-zinc-500">{member.user.email}</p></div><span className="rounded-full bg-white/[0.06] px-2 py-1 text-[9px] text-zinc-300">{member.role}</span></div>)}</div><p className="mt-4 text-[10px] text-zinc-600">Invitations and role changes are not enabled yet; this view reflects existing project membership.</p></section>}
        <footer className="mt-8 border-t border-white/[0.06] py-5 text-[10px] text-zinc-600">FOXDEV ProjectFlow · Project workspace</footer>
      </main>
    </div>
    {modalOpen&&<div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4"><form onSubmit={submitTask} className="my-6 w-full max-w-xl space-y-4 rounded-2xl border border-white/10 bg-[#18181f] p-5 sm:p-6"><div className="flex items-center justify-between"><div><h2 className="text-lg font-semibold">{editing?'Edit task':'Create task'}</h2><p className="mt-1 text-xs text-zinc-500">Task details and assignment</p></div><button type="button" onClick={()=>setModalOpen(false)}><X size={18}/></button></div><label className="block text-xs text-zinc-300">Title<input required maxLength={160} className={`${inputClass} mt-2`} value={form.title??''} onChange={e=>setForm(v=>({...v,title:e.target.value}))}/></label><label className="block text-xs text-zinc-300">Description<textarea rows={3} className="mt-2 w-full rounded-lg border border-white/10 bg-[#101016] p-3 text-sm text-white outline-none focus:border-violet-500" value={form.description??''} onChange={e=>setForm(v=>({...v,description:e.target.value}))}/></label><div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="text-xs text-zinc-300">Status<select className={`${inputClass} mt-2`} value={form.status??'TODO'} onChange={e=>setForm(v=>({...v,status:e.target.value as TaskStatus}))}>{columns.map(c=><option key={c.status} value={c.status}>{c.label}</option>)}</select></label><label className="text-xs text-zinc-300">Priority<select className={`${inputClass} mt-2`} value={form.priority??'MEDIUM'} onChange={e=>setForm(v=>({...v,priority:e.target.value as TaskPriority}))}>{(['LOW','MEDIUM','HIGH','URGENT'] as TaskPriority[]).map(p=><option key={p} value={p}>{p}</option>)}</select></label><label className="text-xs text-zinc-300">Due date<input type="date" className={`${inputClass} mt-2`} value={form.dueDate??''} onChange={e=>setForm(v=>({...v,dueDate:e.target.value}))}/></label><label className="text-xs text-zinc-300">Assignee<select className={`${inputClass} mt-2`} value={form.assigneeId??''} onChange={e=>setForm(v=>({...v,assigneeId:e.target.value}))}><option value="">Unassigned</option>{project.members.map(m=><option key={m.userId} value={m.userId}>{m.user.name}</option>)}</select></label></div>{formError&&<p role="alert" className="text-xs text-rose-300">{formError}</p>}<div className="flex justify-end gap-2 border-t border-white/10 pt-4"><button type="button" onClick={()=>setModalOpen(false)} className="rounded-lg px-4 py-2 text-xs text-zinc-400 hover:bg-white/5">Cancel</button><button disabled={saving} className="primary-button disabled:opacity-50">{saving?<LoaderCircle size={14} className="animate-spin"/>:<Plus size={14}/>} {saving?'Saving...':'Save task'}</button></div></form></div>}
    {selectedTask&&<div className="fixed inset-0 z-50 flex justify-end bg-black/65" onMouseDown={e=>{if(e.target===e.currentTarget)setSelectedTask(null)}}><aside className="h-full w-full max-w-xl overflow-y-auto border-l border-white/10 bg-[#14141b] p-5 sm:p-7"><div className="mb-6 flex items-start justify-between gap-3"><div><p className="text-[10px] font-semibold tracking-widest text-violet-300">TASK DETAILS</p><h2 className="mt-2 text-xl font-bold">{selectedTask.title}</h2></div><button onClick={()=>setSelectedTask(null)} className="rounded-lg p-2 text-zinc-400 hover:bg-white/5"><X size={18}/></button></div><p className="whitespace-pre-wrap text-sm leading-6 text-zinc-400">{selectedTask.description||'No description provided.'}</p><div className="mt-5 flex flex-wrap gap-2"><span className={`rounded-full border px-3 py-1 text-[10px] ${priorityStyles[selectedTask.priority]}`}>{selectedTask.priority}</span><span className="rounded-full bg-white/5 px-3 py-1 text-[10px] text-zinc-400">{selectedTask.status.replace('_',' ')}</span><span className="rounded-full bg-white/5 px-3 py-1 text-[10px] text-zinc-400">{dateLabel(selectedTask.dueDate)}</span></div><button onClick={()=>openEdit(selectedTask)} className="mt-5 text-xs font-semibold text-violet-300">Edit task</button><div className="mt-8 border-t border-white/10 pt-5"><h3 className="mb-4 flex items-center gap-2 text-sm font-semibold"><MessageSquare size={16}/> Comments ({comments.length})</h3>{commentsLoading?<p className="text-xs text-zinc-500">Loading comments...</p>:<div className="space-y-3">{comments.map(comment=><article key={comment.id} className="rounded-xl border border-white/[0.07] bg-[#1b1b23] p-3"><div className="flex items-center justify-between gap-2"><div><b className="text-xs">{comment.author.name}</b><p className="text-[10px] text-zinc-600">{dateLabel(comment.createdAt)}</p></div>{(comment.authorId===user?.id||project.members.some(m=>m.userId===user?.id&&['OWNER','ADMIN'].includes(m.role)))&&<button onClick={()=>void removeComment(comment)} aria-label="Delete comment" className="text-zinc-600 hover:text-rose-300"><Trash2 size={13}/></button>}</div><p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-zinc-300">{comment.content}</p></article>)}{!comments.length&&!commentError&&<p className="text-xs text-zinc-600">No comments yet. Start the conversation.</p>}</div>}{commentError&&<p role="alert" className="mt-3 text-xs text-rose-300">{commentError}</p>}<form onSubmit={submitComment} className="mt-4 flex gap-2"><textarea rows={2} value={commentText} onChange={e=>setCommentText(e.target.value)} placeholder="Write a comment..." className="min-w-0 flex-1 resize-none rounded-lg border border-white/10 bg-[#101016] p-3 text-xs text-white outline-none focus:border-violet-500"/><button disabled={commentSaving||!commentText.trim()} aria-label="Post comment" className="self-end rounded-lg bg-violet-600 p-3 text-white disabled:opacity-40"><Send size={15}/></button></form></div></aside></div>}
  </div>;
}
