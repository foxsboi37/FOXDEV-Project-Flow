import { useEffect, useMemo, useState } from 'react';
import { Activity, Bell, CalendarDays, CheckCircle2, Clock3, FolderKanban, ListTodo, LogOut, Plus, Search, Settings, Users, Zap } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import projectService from '../services/projectService';
import taskService from '../services/taskService';
import activityService, { type ProjectActivity } from '../services/activityService';
import type { Project } from '../types/project';
import type { Task } from '../types/task';

function dateLabel(value: string | null) {
  if (!value) return 'No due date';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'No due date' : new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric'}).format(date);
}
export default function Dashboard() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [projects,setProjects]=useState<Project[]>([]);
  const [tasks,setTasks]=useState<Task[]>([]);
  const [activity,setActivity]=useState<ProjectActivity[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState('');
  const [search,setSearch]=useState('');
  useEffect(()=>{
    let active=true;
    async function load(){
      setLoading(true);setError('');
      try{
        const projectRows=await projectService.getProjects();
        const taskGroups=await Promise.all(projectRows.map(p=>taskService.getTasks(p.id).catch(()=>[] as Task[])));
        const activityGroups=await Promise.all(projectRows.map(p=>activityService.getProjectActivity(p.id).catch(()=>[] as ProjectActivity[])));
        if(active){setProjects(projectRows);setTasks(taskGroups.flat());setActivity(activityGroups.flat().sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime()).slice(0,8));}
      }catch(e){if(active)setError(e instanceof Error?e.message:'Unable to load workspace data.');}
      finally{if(active)setLoading(false);}
    }
    void load();return()=>{active=false};
  },[]);
  const visibleProjects=useMemo(()=>projects.filter(p=>p.name.toLowerCase().includes(search.toLowerCase())),[projects,search]);
  const activeTasks=tasks.filter(t=>t.status!=='DONE').length;
  const doneTasks=tasks.filter(t=>t.status==='DONE').length;
  const overdue=tasks.filter(t=>t.dueDate&&new Date(t.dueDate)<new Date()&&t.status!=='DONE').length;
  const dueSoon=tasks.filter(t=>t.dueDate&&new Date(t.dueDate)>=new Date()&&new Date(t.dueDate).getTime()-Date.now()<7*86400000&&t.status!=='DONE').length;
  async function signOut(){try{await logout()}finally{navigate('/login',{replace:true})}}
  return <div className="min-h-screen bg-[#0c0c10] text-white">
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] flex-col border-r border-white/[0.07] bg-[#111116] lg:flex"><div className="flex h-[76px] items-center gap-3 border-b border-white/[0.07] px-6"><div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600"><Zap size={22} fill="white"/></div><div><b>FOXDEV.</b><p className="text-[10px] tracking-[0.2em] text-zinc-500">PROJECTFLOW</p></div></div><nav className="flex-1 space-y-1 p-4"><Link to="/" className="block rounded-xl bg-violet-500/15 px-3 py-3 text-sm text-violet-300">Overview</Link><Link to="/projects" className="block rounded-xl px-3 py-3 text-sm text-zinc-400 hover:bg-white/5">Projects</Link><Link to="/team" className="block rounded-xl px-3 py-3 text-sm text-zinc-400 hover:bg-white/5">Team</Link><Link to="/notifications" className="block rounded-xl px-3 py-3 text-sm text-zinc-400 hover:bg-white/5">Notifications</Link><Link to="/settings" className="block rounded-xl px-3 py-3 text-sm text-zinc-400 hover:bg-white/5">Settings</Link></nav><div className="border-t border-white/[0.07] p-4"><p className="truncate text-xs font-semibold">{user?.name}</p><p className="truncate text-[10px] text-zinc-500">{user?.email}</p><button onClick={signOut} className="mt-4 flex items-center gap-2 text-xs text-zinc-400 hover:text-rose-300"><LogOut size={14}/>Sign out</button></div></aside>
    <div className="lg:pl-[250px]"><header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#0c0c10]/90 px-5 backdrop-blur-xl sm:px-8"><div><p className="text-xs text-zinc-500">Workspace / Overview</p><h1 className="mt-1 text-sm font-semibold">Dashboard</h1></div><div className="flex items-center gap-2"><Link to="/notifications" aria-label="Notifications" className="relative rounded-xl border border-white/10 p-2.5 text-zinc-400 hover:text-white"><Bell size={17}/>{activity.length>0&&<span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-violet-400"/>}</Link><Link to="/settings" className="rounded-xl border border-white/10 p-2.5 text-zinc-400 hover:text-white"><Settings size={17}/></Link></div></header>
    <main className="mx-auto max-w-[1500px] px-5 py-8 sm:px-8 lg:px-10"><section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="mb-2 text-xs font-semibold tracking-widest text-violet-300">YOUR WORKSPACE AT A GLANCE</p><h2 className="text-2xl font-bold sm:text-3xl">Welcome back, {user?.name?.split(' ')[0]||'there'} 👋</h2><p className="mt-2 text-sm text-zinc-500">A live overview of your projects and tasks.</p></div><Link to="/projects" className="primary-button self-start"><Plus size={16}/> Manage projects</Link></section>
    {error&&<div role="alert" className="mb-4 rounded-xl border border-rose-400/20 bg-rose-400/10 p-3 text-xs text-rose-300">{error}</div>}
    <section className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">{[{label:'Projects',value:projects.length,icon:FolderKanban},{label:'Active tasks',value:activeTasks,icon:ListTodo},{label:'Completed tasks',value:doneTasks,icon:CheckCircle2},{label:'Overdue tasks',value:overdue,icon:Clock3}].map(stat=><div key={stat.label} className="surface-card p-5"><div className="flex items-center justify-between"><span className="text-xs text-zinc-400">{stat.label}</span><stat.icon size={18} className="text-violet-300"/></div><p className="mt-3 text-3xl font-bold">{loading?'—':stat.value}</p><p className="mt-2 text-[10px] text-zinc-600">{stat.label==='Active tasks'?`${dueSoon} due within 7 days`:stat.label==='Overdue tasks'?'Needs attention':'Live workspace total'}</p></div>)}</section>
    <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]"><div className="surface-card p-5 sm:p-6"><div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h3 className="text-sm font-semibold">Your projects</h3><p className="mt-1 text-xs text-zinc-500">Progress calculated from live task data</p></div><label className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2"><Search size={14} className="text-zinc-500"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Find project..." className="w-full bg-transparent text-xs outline-none sm:w-36"/></label></div>{loading?<p className="py-8 text-center text-xs text-zinc-500">Loading workspace...</p>:visibleProjects.length?<div className="space-y-5">{visibleProjects.map(project=>{const rows=tasks.filter(t=>t.projectId===project.id);const done=rows.filter(t=>t.status==='DONE').length;const pct=rows.length?Math.round(done/rows.length*100):0;return <Link key={project.id} to={`/projects/${project.id}`} className="block rounded-xl border border-white/[0.06] p-4 transition hover:border-violet-400/20"><div className="flex items-start justify-between gap-3"><div className="min-w-0"><h4 className="truncate text-sm font-semibold">{project.name}</h4><p className="mt-1 line-clamp-1 text-[11px] text-zinc-500">{project.description||'No description'}</p></div><span className="text-xs font-semibold text-violet-300">{pct}%</span></div><div className="mt-3 h-2 rounded-full bg-white/[0.06]"><div className="h-2 rounded-full" style={{width:`${pct}%`,backgroundColor:project.color}}/></div><div className="mt-2 flex justify-between text-[10px] text-zinc-500"><span>{done}/{rows.length} tasks</span><span>Due {dateLabel(project.dueDate)}</span></div></Link>})}</div>:<div className="py-10 text-center text-xs text-zinc-500">No projects yet. <Link to="/projects" className="text-violet-300">Create your first project</Link>.</div>}</div>
    <div className="surface-card p-5 sm:p-6"><div className="mb-5 flex items-center justify-between"><div><h3 className="text-sm font-semibold">Recent activity</h3><p className="mt-1 text-xs text-zinc-500">Latest project updates</p></div><Activity size={17} className="text-violet-300"/></div>{activity.length?<div className="space-y-4">{activity.slice(0,6).map(item=><div key={item.id} className="flex gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-violet-500/15 text-[10px] font-bold text-violet-300">{item.actor.name.split(' ').map(x=>x[0]).join('').slice(0,2).toUpperCase()}</span><div className="min-w-0"><p className="text-xs text-zinc-300"><b>{item.actor.name}</b> · {item.details||item.action}</p><p className="mt-1 text-[10px] text-zinc-600">{dateLabel(item.createdAt)}</p></div></div>)}</div>:<p className="text-xs text-zinc-500">No recent activity to show.</p>}<Link to="/notifications" className="mt-5 inline-block text-xs font-semibold text-violet-300">View all activity →</Link></div></section>
    <footer className="mt-8 border-t border-white/[0.06] py-5 text-[10px] text-zinc-600">FOXDEV ProjectFlow · Built for better teamwork</footer></main></div></div>;
}
