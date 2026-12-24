import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-slate-200/80 bg-white/70 backdrop-blur-md dark:border-white/[0.08] dark:bg-[#050914]/70">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-6 text-xs text-slate-500 dark:text-slate-400 sm:flex-row sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="font-semibold tracking-tight text-slate-800 dark:text-slate-200">
            Prowider
          </span>
          <span className="text-slate-300 dark:text-slate-700">/</span>
          <span>Deterministic Lead Allocation &amp; Quota Engine</span>
        </div>
        <nav
          aria-label="Footer Navigation"
          className="flex flex-wrap items-center gap-6"
        >
          <Link
            href="/"
            className="transition-colors hover:text-blue-600 dark:hover:text-cyan-300"
          >
            Home
          </Link>
          <Link
            href="/request-service"
            className="transition-colors hover:text-blue-600 dark:hover:text-cyan-300"
          >
            Request Service
          </Link>
          <Link
            href="/dashboard"
            className="transition-colors hover:text-blue-600 dark:hover:text-cyan-300"
          >
            Dashboard
          </Link>
          <Link
            href="/test-tools"
            className="transition-colors hover:text-blue-600 dark:hover:text-cyan-300"
          >
            Test Tools
          </Link>
        </nav>
      </div>
    </footer>
  );
}
