import {
  Activity,
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bell,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  Clock3,
  FolderKanban,
  LayoutDashboard,
  ListTodo,
  LogOut,
  MoreHorizontal,
  Plus,
  Search,
  Settings,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';

import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const navigation = [
  { label: 'Overview', icon: LayoutDashboard, active: true },
  { label: 'My Tasks', icon: ListTodo },
  { label: 'Projects', icon: FolderKanban },
  { label: 'Team', icon: Users },
];

const projects = [
  {
    name: 'Website Redesign',
    category: 'Design & Development',
    progress: 78,
    color: '#8b5cf6',
    tasks: '24 / 31 tasks',
    due: 'Dec 12',
  },
  {
    name: 'Mobile Application',
    category: 'Product Development',
    progress: 54,
    color: '#38bdf8',
    tasks: '15 / 28 tasks',
    due: 'Dec 18',
  },
  {
    name: 'Marketing Campaign',
    category: 'Marketing',
    progress: 32,
    color: '#34d399',
    tasks: '8 / 25 tasks',
    due: 'Dec 22',
  },
];

const activities = [
  {
    initials: 'JD',
    name: 'James',
    action: 'completed a task in',
    project: 'Website Redesign',
    time: '12 minutes ago',
    color: '#8b5cf6',
  },
  {
    initials: 'AL',
    name: 'Alex',
    action: 'created a new task in',
    project: 'Mobile Application',
    time: '45 minutes ago',
    color: '#0ea5e9',
  },
  {
    initials: 'SM',
    name: 'Sarah',
    action: 'updated the progress of',
    project: 'Marketing Campaign',
    time: '2 hours ago',
    color: '#059669',
  },
];

function App() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      navigate('/login', { replace: true });
    }
  }

  return (
    <div className="min-h-screen bg-[#0c0c10] text-white">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[250px] flex-col border-r border-white/[0.07] bg-[#111116] lg:flex">
        <div className="flex h-[76px] items-center gap-3 border-b border-white/[0.07] px-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600 shadow-glow">
            <Zap size={22} fill="white" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight">
              FOXDEV<span className="text-violet-400">.</span>
            </h1>
            <p className="text-[10px] font-semibold tracking-[0.2em] text-zinc-500">
              PROJECTFLOW
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-600">
            Workspace
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => (
              <a
                key={item.label}
                href="#"
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  item.active
                    ? 'bg-violet-500/15 text-violet-300'
                    : 'text-zinc-400 hover:bg-white/[0.04] hover:text-white'
                }`}
              >
                <item.icon size={18} />
                {item.label}
                {item.label === 'My Tasks' && (
                  <span className="ml-auto rounded-md bg-white/[0.07] px-2 py-0.5 text-[10px] text-zinc-300">
                    8
                  </span>
                )}
              </a>
            ))}
          </nav>

          <div className="mb-3 mt-10 flex items-center justify-between px-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-600">
              Your projects
            </p>
            <button
              type="button"
              aria-label="Add project"
              className="text-zinc-500 hover:text-violet-300"
            >
              <Plus size={16} />
            </button>
          </div>

          <div className="space-y-1">
            {projects.map((project) => (
              <a
                href="#projects"
                key={project.name}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-400 transition hover:bg-white/[0.04] hover:text-white"
              >
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{ backgroundColor: project.color }}
                />
                {project.name}
              </a>
            ))}
          </div>
        </div>

        <div className="space-y-1 border-t border-white/[0.07] p-4">
          <a href="#settings" className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-400 hover:bg-white/[0.04] hover:text-white">
            <Settings size={17} /> Settings
          </a>
          <a href="#help" className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm text-zinc-400 hover:bg-white/[0.04] hover:text-white">
            <CircleHelp size={17} /> Help center
          </a>
          <div className="mt-3 flex items-center gap-3 rounded-xl bg-white/[0.04] p-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-500/20 text-xs font-bold text-violet-300">
              JD
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold">James Developer</p>
              <p className="text-[10px] text-zinc-500">Workspace owner</p>
            </div>
            <ChevronDown size={15} className="text-zinc-500" />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-zinc-400 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={16} />
            Sign out
          </button>
        </div>
      </aside>

      <div className="lg:pl-[250px]">
        <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#0c0c10]/90 px-5 backdrop-blur-xl sm:px-8">
          <div>
            <p className="text-xs text-zinc-500">Workspace / Overview</p>
            <h2 className="mt-1 text-sm font-semibold">Dashboard</h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Search"
              className="hidden h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] text-zinc-400 hover:bg-white/[0.05] sm:flex"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] text-zinc-400 hover:bg-white/[0.05]"
            >
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-violet-400" />
            </button>
            <div className="hidden h-9 w-9 items-center justify-center rounded-full border border-violet-400/20 bg-violet-500/20 text-xs font-bold text-violet-300 sm:flex">
              JD
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] animate-fade-in px-5 py-8 sm:px-8 lg:px-10">
          <section className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div>
              <div className="mb-2 flex items-center gap-2 text-xs font-medium text-violet-300">
                <Sparkles size={14} />
                YOUR WORKSPACE AT A GLANCE
              </div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Good afternoon, James <span>👋</span>
              </h1>
              <p className="mt-2 text-sm text-zinc-500">
                Here's what's happening across your projects today.
              </p>
            </div>
            <button type="button" className="primary-button self-start sm:self-auto">
              <Plus size={17} />
              New project
            </button>
          </section>

          <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: 'Total projects',
                value: '12',
                change: '+2 this month',
                icon: FolderKanban,
                color: '#a78bfa',
                positive: true,
              },
              {
                title: 'Active tasks',
                value: '48',
                change: '8 due this week',
                icon: ListTodo,
                color: '#38bdf8',
                positive: true,
              },
              {
                title: 'Completed tasks',
                value: '126',
                change: '+18 this month',
                icon: CheckCircle2,
                color: '#34d399',
                positive: true,
              },
              {
                title: 'Overdue tasks',
                value: '3',
                change: 'Needs attention',
                icon: Clock3,
                color: '#fb7185',
                positive: false,
              },
            ].map((stat) => (
              <div key={stat.title} className="surface-card p-5 transition hover:-translate-y-1">
                <div className="mb-5 flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-400">{stat.title}</span>
                  <div
                    className="flex h-9 w-9 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${stat.color}18`, color: stat.color }}
                  >
                    <stat.icon size={18} />
                  </div>
                </div>
                <p className="text-3xl font-bold tracking-tight">{stat.value}</p>
                <div className="mt-3 flex items-center gap-1.5 text-[11px] text-zinc-500">
                  {stat.positive ? (
                    <ArrowUpRight size={14} className="text-emerald-400" />
                  ) : (
                    <ArrowDownRight size={14} className="text-rose-400" />
                  )}
                  {stat.change}
                </div>
              </div>
            ))}
          </section>

          <section className="mb-8 grid grid-cols-1 gap-5 xl:grid-cols-[1.5fr_1fr]">
            <div id="projects" className="surface-card p-5 sm:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Project overview</h3>
                  <p className="mt-1 text-xs text-zinc-500">Track progress across your workspace</p>
                </div>
                <button type="button" className="text-xs font-semibold text-violet-300 hover:text-violet-200">
                  View all <ArrowRight size={13} className="ml-1 inline" />
                </button>
              </div>

              <div className="space-y-6">
                {projects.map((project) => (
                  <div key={project.name}>
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h4 className="text-sm font-semibold">{project.name}</h4>
                        <p className="mt-1 text-[11px] text-zinc-500">{project.category}</p>
                      </div>
                      <button type="button" aria-label={`More options for ${project.name}`} className="text-zinc-500 hover:text-white">
                        <MoreHorizontal size={18} />
                      </button>
                    </div>
                    <div className="mb-2 flex items-center justify-between text-[11px]">
                      <span className="text-zinc-500">{project.tasks}</span>
                      <span className="font-semibold" style={{ color: project.color }}>
                        {project.progress}%
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/[0.06]">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{
                          width: `${project.progress}%`,
                          backgroundColor: project.color,
                        }}
                      />
                    </div>
                    <p className="mt-2 flex items-center gap-1 text-[10px] text-zinc-500">
                      <CalendarDays size={12} /> Due {project.due}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="surface-card p-5 sm:p-6">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold">Recent activity</h3>
                  <p className="mt-1 text-xs text-zinc-500">Latest workspace updates</p>
                </div>
                <Activity size={18} className="text-zinc-500" />
              </div>

              <div className="space-y-6">
                {activities.map((activity) => (
                  <div key={activity.name} className="flex gap-3">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[10px] font-bold"
                      style={{
                        backgroundColor: `${activity.color}22`,
                        color: activity.color,
                      }}
                    >
                      {activity.initials}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs leading-5 text-zinc-300">
                        <span className="font-semibold text-white">{activity.name}</span>{' '}
                        {activity.action}{' '}
                        <span className="font-semibold text-violet-300">{activity.project}</span>
                      </p>
                      <p className="mt-1 text-[10px] text-zinc-500">{activity.time}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-7 rounded-xl border border-violet-400/10 bg-violet-500/[0.07] p-4">
                <div className="mb-2 flex items-center gap-2 text-violet-300">
                  <Zap size={16} />
                  <span className="text-xs font-semibold">Stay productive</span>
                </div>
                <p className="text-[11px] leading-5 text-zinc-400">
                  Keep your projects moving. Break big goals into manageable tasks and celebrate
                  every milestone.
                </p>
              </div>
            </div>
          </section>

          <footer className="flex flex-col justify-between gap-2 border-t border-white/[0.06] py-6 text-[10px] text-zinc-600 sm:flex-row">
            <span>© 2026 FOXDEV ProjectFlow. All rights reserved.</span>
            <span className="flex items-center gap-2">
              Built for better teamwork <span className="text-violet-400">◆</span>
            </span>
          </footer>
        </main>
      </div>
    </div>
  );
}

export default App;
