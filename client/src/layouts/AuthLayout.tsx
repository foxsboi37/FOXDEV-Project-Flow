import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Zap, CheckCircle2 } from 'lucide-react';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
}

export default function AuthLayout({
  children,
  title,
  subtitle,
}: AuthLayoutProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#0c0c10] px-4 py-12 text-white">
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-violet-600/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-indigo-600/10 blur-3xl" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/[0.08] bg-[#111116] shadow-2xl lg:grid-cols-2">
        <section className="hidden flex-col justify-between bg-gradient-to-br from-violet-950/80 via-[#171321] to-[#111116] p-12 lg:flex">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-600 shadow-lg shadow-violet-900/40">
              <Zap size={23} fill="white" />
            </div>
            <div>
              <p className="text-lg font-extrabold tracking-tight">
                FOXDEV<span className="text-violet-400">.</span>
              </p>
              <p className="text-[10px] font-semibold tracking-[0.2em] text-zinc-500">
                PROJECTFLOW
              </p>
            </div>
          </Link>

          <div className="max-w-sm">
            <div className="mb-6 inline-flex rounded-full border border-violet-400/20 bg-violet-400/10 px-3 py-1.5 text-xs font-semibold text-violet-300">
              <CheckCircle2 size={14} className="mr-2" />
              Work smarter together
            </div>
            <h2 className="text-4xl font-bold leading-tight">
              Bring your team's best work together.
            </h2>
            <p className="mt-5 leading-7 text-zinc-400">
              Organize projects, manage tasks, and keep everyone moving
              toward the same goals.
            </p>
          </div>

          <p className="text-xs text-zinc-600">
            © 2026 FOXDEV ProjectFlow
          </p>
        </section>

        <section className="p-7 sm:p-10 lg:p-12">
          <Link to="/" className="mb-10 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-600">
              <Zap size={21} fill="white" />
            </div>
            <span className="font-extrabold">
              FOXDEV<span className="text-violet-400">.</span>
            </span>
          </Link>

          <div className="mb-8">
            <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-sm text-zinc-400">{subtitle}</p>
          </div>

          {children}
        </section>
      </div>
    </main>
  );
}
