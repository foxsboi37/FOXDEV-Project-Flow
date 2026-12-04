import { Link } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#0c0c10] px-4 text-white">
      <div className="max-w-md text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-violet-400/20 bg-violet-500/10 text-violet-400">
          <SearchX size={30} />
        </div>

        <p className="text-sm font-bold tracking-[0.25em] text-violet-400">
          ERROR 404
        </p>

        <h1 className="mt-3 text-4xl font-extrabold">
          Page not found
        </h1>

        <p className="mt-4 text-sm leading-6 text-zinc-400">
          The page you're looking for doesn't exist or may have been moved.
        </p>

        <Link
          to="/"
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-500"
        >
          <ArrowLeft size={16} />
          Return to ProjectFlow
        </Link>
      </div>
    </main>
  );
}
