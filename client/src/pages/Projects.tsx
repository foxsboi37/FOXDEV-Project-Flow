import { useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  CalendarDays,
  Check,
  FolderKanban,
  LayoutDashboard,
  LoaderCircle,
  LogOut,
  Plus,
  Search,
  Trash2,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProjects } from '../hooks/useProjects';
import type { ProjectInput, ProjectStatus } from '../types/project';

const statusLabels: Record<ProjectStatus, string> = {
  PLANNING: 'Planning',
  ACTIVE: 'Active',
  ON_HOLD: 'On hold',
  COMPLETED: 'Completed',
  ARCHIVED: 'Archived',
};

const statusStyles: Record<ProjectStatus, string> = {
  PLANNING: 'border-sky-400/20 bg-sky-400/10 text-sky-300',
  ACTIVE: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
  ON_HOLD: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
  COMPLETED: 'border-violet-400/20 bg-violet-400/10 text-violet-300',
  ARCHIVED: 'border-zinc-400/20 bg-zinc-400/10 text-zinc-400',
};

const colors = ['#8b5cf6', '#38bdf8', '#34d399', '#f59e0b', '#f472b6', '#fb7185'];

function displayDate(value: string | null) {
  if (!value) return 'No due date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'No due date';
  return new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
}

export default function Projects() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { projects, isLoading, error, refreshProjects, createProject, deleteProject } = useProjects();
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProjectInput>({
    name: '',
    description: '',
    color: colors[0],
    status: 'ACTIVE',
    startDate: '',
    dueDate: '',
  });

  const filteredProjects = projects.filter((project) => {
    const query = search.trim().toLowerCase();
    return !query || project.name.toLowerCase().includes(query) ||
      (project.description ?? '').toLowerCase().includes(query);
  });

  async function handleLogout() {
    try {
      await logout();
    } finally {
      navigate('/login', { replace: true });
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError('');
    if (!form.name.trim()) {
      setFormError('Enter a project name.');
      return;
    }

    setIsSaving(true);
    try {
      await createProject({
        ...form,
        name: form.name.trim(),
        description: form.description?.trim() || null,
        startDate: form.startDate || null,
        dueDate: form.dueDate || null,
      });
      setForm({
        name: '',
        description: '',
        color: colors[0],
        status: 'ACTIVE',
        startDate: '',
        dueDate: '',
      });
      setIsModalOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to create this project.');
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete "${name}"? This action cannot be undone.`)) return;
    setDeletingId(id);
    try {
      await deleteProject(id);
    } catch (err) {
      window.alert(err instanceof Error ? err.message : 'Unable to delete this project.');
    } finally {
      setDeletingId(null);
    }
  }

  const initials = user?.name
    ? user.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase()
    : 'U';

  return (
    <div className="min-h-screen bg-[#0c0c10] text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] flex-col border-r border-white/[0.07] bg-[#111116] lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-white/[0.07] px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 shadow-glow">
            <Zap size={22} fill="white" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight">FOXDEV<span className="text-violet-400">.</span></h1>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-zinc-500">PROJECTFLOW</p>
          </div>
        </div>
        <div className="flex-1 px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-600">Workspace</p>
          <nav className="space-y-1">
            <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-zinc-400 transition hover:bg-white/[0.04] hover:text-white">
              <LayoutDashboard size={18} /> Overview
            </Link>
            <Link to="/projects" className="flex items-center gap-3 rounded-xl bg-violet-500/15 px-3 py-3 text-sm font-medium text-violet-300">
              <FolderKanban size={18} /> Projects
              <span className="ml-auto rounded-md bg-violet-500/15 px-2 py-0.5 text-[10px]">{projects.length}</span>
            </Link>
          </nav>
        </div>
        <div className="space-y-3 border-t border-white/[0.07] p-4">
          <div className="flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/20 text-xs font-bold text-violet-300">{initials}</div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">{user?.name ?? 'Your account'}</p>
              <p className="truncate text-[10px] text-zinc-500">{user?.email ?? 'Workspace member'}</p>
            </div>
          </div>
          <button type="button" onClick={handleLogout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-400 transition hover:bg-red-500/10 hover:text-red-300">
            <LogOut size={16} /> Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-[250px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#0c0c10]/90 px-5 backdrop-blur-xl sm:px-8">
          <div>
            <p className="text-xs text-zinc-500">Workspace / Projects</p>
            <h2 className="mt-1 text-sm font-semibold">Projects</h2>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/" aria-label="Back to dashboard" className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.08] px-3 text-xs text-zinc-400 transition hover:bg-white/[0.05] hover:text-white">
              <ArrowLeft size={15} /> <span className="hidden sm:inline">Dashboard</span>
            </Link>
            <div className="flex h-9 w-9 items-center justify-center rounded-full border border-violet-400/20 bg-violet-500/20 text-xs font-bold text-violet-300">{initials}</div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] animate-fade-in px-5 py-8 sm:px-8 lg:px-10">
          <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet-300">
                <FolderKanban size={14} /> WORKSPACE MANAGEMENT
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Your projects</h1>
              <p className="mt-2 text-sm text-zinc-500">Organize work, track progress, and keep every initiative moving.</p>
            </div>
            <button type="button" onClick={() => { setFormError(''); setIsModalOpen(true); }} className="primary-button self-start sm:self-auto">
              <Plus size={17} /> New project
            </button>
          </section>

          <section className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="surface-card p-5">
              <p className="text-xs font-medium text-zinc-400">Total projects</p>
              <p className="mt-3 text-3xl font-bold">{projects.length}</p>
            </div>
            <div className="surface-card p-5">
              <p className="text-xs font-medium text-zinc-400">Active projects</p>
              <p className="mt-3 text-3xl font-bold text-emerald-300">{projects.filter((project) => project.status === 'ACTIVE').length}</p>
            </div>
            <div className="surface-card p-5">
              <p className="text-xs font-medium text-zinc-400">Tasks across projects</p>
              <p className="mt-3 text-3xl font-bold text-violet-300">{projects.reduce((total, project) => total + project._count.tasks, 0)}</p>
            </div>
          </section>

          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold">All projects</h2>
              <p className="mt-1 text-xs text-zinc-500">{filteredProjects.length} of {projects.length} projects</p>
            </div>
            <label className="flex h-11 w-full items-center gap-2 rounded-xl border border-white/[0.08] bg-[#15151c] px-3 text-zinc-500 sm:max-w-xs">
              <Search size={16} />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search projects..." className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-600" />
            </label>
          </div>

          {isLoading ? (
            <div className="surface-card flex min-h-56 items-center justify-center gap-3 text-sm text-zinc-400">
              <LoaderCircle size={20} className="animate-spin text-violet-400" /> Loading your projects...
            </div>
          ) : error ? (
            <div className="surface-card flex flex-col items-center px-6 py-12 text-center">
              <p className="text-sm font-semibold text-white">We couldn't load your projects</p>
              <p className="mt-2 max-w-md text-xs text-zinc-500">{error}</p>
              <button type="button" onClick={() => void refreshProjects().catch(() => undefined)} className="primary-button mt-5">Try again</button>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300"><FolderKanban size={25} /></div>
              <h3 className="mt-5 text-base font-semibold">{search ? 'No matching projects' : 'Start your first project'}</h3>
              <p className="mt-2 max-w-md text-xs leading-5 text-zinc-500">{search ? 'Try another search term.' : 'Create a project to bring tasks, deadlines, and teammates together in one place.'}</p>
              {!search && <button type="button" onClick={() => setIsModalOpen(true)} className="primary-button mt-5"><Plus size={16} /> Create project</button>}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              {filteredProjects.map((project) => (
                <article key={project.id} className="surface-card min-w-0 p-5 transition hover:-translate-y-0.5 sm:p-6">
                  <div className="mb-5 flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" style={{ backgroundColor: `${project.color}20`, color: project.color }}>
                        <FolderKanban size={20} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold">{project.name}</h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-zinc-500">{project.description || 'No description added yet.'}</p>
                      </div>
                    </div>
                    <button type="button" disabled={deletingId === project.id} onClick={() => void handleDelete(project.id, project.name)} aria-label={`Delete ${project.name}`} className="rounded-lg p-2 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-300 disabled:opacity-50">
                      {deletingId === project.id ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />}
                    </button>
                  </div>
                  <div className="mb-5 flex flex-wrap items-center gap-2">
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusStyles[project.status]}`}>{statusLabels[project.status]}</span>
                    <span className="flex items-center gap-1.5 text-[10px] text-zinc-500"><CalendarDays size={12} /> Due {displayDate(project.dueDate)}</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/[0.06] pt-4">
                    <div className="flex items-center gap-4 text-[11px] text-zinc-400">
                      <span className="flex items-center gap-1.5"><Check size={13} className="text-emerald-400" /> {project._count.tasks} tasks</span>
                      <span className="flex items-center gap-1.5"><Users size={13} className="text-violet-300" /> {project._count.members} members</span>
                    </div>
                    <span className="text-[10px] text-zinc-600">Created {displayDate(project.createdAt)}</span>
                  </div>
                  <div className="mt-4 border-t border-white/[0.06] pt-3">
                    <Link to={`/projects/${project.id}`} className="inline-flex items-center gap-2 text-xs font-semibold text-violet-300 transition hover:text-violet-200">
                      Open project <ArrowLeft size={13} className="rotate-180" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}

          <footer className="mt-10 flex flex-col justify-between gap-2 border-t border-white/[0.06] py-6 text-[10px] text-zinc-600 sm:flex-row">
            <span>© 2026 FOXDEV ProjectFlow. All rights reserved.</span>
            <span>Built for better teamwork <span className="text-violet-400">◆</span></span>
          </footer>
        </main>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm" onMouseDown={(event) => { if (event.target === event.currentTarget && !isSaving) setIsModalOpen(false); }}>
          <div role="dialog" aria-modal="true" aria-labelledby="new-project-title" className="my-8 w-full max-w-lg rounded-2xl border border-white/[0.1] bg-[#18181f] p-6 shadow-2xl">
            <div className="mb-6 flex items-start justify-between">
              <div>
                <h2 id="new-project-title" className="text-lg font-semibold">Create a project</h2>
                <p className="mt-1 text-xs text-zinc-500">Set up a new space for your team's work.</p>
              </div>
              <button type="button" disabled={isSaving} onClick={() => setIsModalOpen(false)} aria-label="Close dialog" className="rounded-lg p-2 text-zinc-500 hover:bg-white/[0.06] hover:text-white"><X size={18} /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-4">
              <label className="block">
                <span className="mb-2 block text-xs font-medium text-zinc-300">Project name <span className="text-rose-400">*</span></span>
                <input autoFocus required maxLength={100} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="e.g. Website redesign" className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#101016] px-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500" />
              </label>
              <label className="block">
                <span className="mb-2 block text-xs font-medium text-zinc-300">Description</span>
                <textarea rows={3} maxLength={1000} value={form.description ?? ''} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="What is this project about?" className="w-full resize-y rounded-xl border border-white/[0.1] bg-[#101016] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-violet-500" />
              </label>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-xs font-medium text-zinc-300">Status</span>
                  <select value={form.status} onChange={(event) => setForm((current) => ({ ...current, status: event.target.value as ProjectStatus }))} className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#101016] px-3 text-sm text-white outline-none focus:border-violet-500">
                    {Object.entries(statusLabels).filter(([value]) => value !== 'ARCHIVED').map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <div>
                  <span className="mb-2 block text-xs font-medium text-zinc-300">Project color</span>
                  <div className="flex h-11 items-center gap-2 rounded-xl border border-white/[0.1] bg-[#101016] px-3">
                    {colors.map((color) => <button key={color} type="button" aria-label={`Choose ${color} project color`} aria-pressed={form.color === color} onClick={() => setForm((current) => ({ ...current, color }))} className={`h-6 w-6 rounded-full transition ${form.color === color ? 'ring-2 ring-white ring-offset-2 ring-offset-[#101016]' : 'hover:scale-110'}`} style={{ backgroundColor: color }} />)}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-2 block text-xs font-medium text-zinc-300">Start date</span>
                  <input type="date" value={form.startDate ?? ''} onChange={(event) => setForm((current) => ({ ...current, startDate: event.target.value }))} className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#101016] px-3 text-sm text-white outline-none focus:border-violet-500" />
                </label>
                <label className="block">
                  <span className="mb-2 block text-xs font-medium text-zinc-300">Due date</span>
                  <input type="date" min={form.startDate || undefined} value={form.dueDate ?? ''} onChange={(event) => setForm((current) => ({ ...current, dueDate: event.target.value }))} className="h-11 w-full rounded-xl border border-white/[0.1] bg-[#101016] px-3 text-sm text-white outline-none focus:border-violet-500" />
                </label>
              </div>
              {formError && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/10 px-3 py-2 text-xs text-rose-300">{formError}</p>}
              <div className="flex justify-end gap-3 border-t border-white/[0.07] pt-4">
                <button type="button" disabled={isSaving} onClick={() => setIsModalOpen(false)} className="rounded-lg px-4 py-2.5 text-xs font-semibold text-zinc-400 transition hover:bg-white/[0.05] hover:text-white">Cancel</button>
                <button type="submit" disabled={isSaving || !form.name.trim()} className="primary-button disabled:cursor-not-allowed disabled:opacity-50">
                  {isSaving ? <LoaderCircle size={15} className="animate-spin" /> : <Plus size={15} />}
                  {isSaving ? 'Creating...' : 'Create project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
