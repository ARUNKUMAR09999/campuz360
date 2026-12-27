'use client';

import Link from 'next/link';
import { MODULES } from '@campuz360/contracts';
import { Logo, cn } from '@campuz360/ui';
import { isShellNavActive } from '../lib/shell-nav';
import { ShellSessionActions } from './ShellSessionActions';

interface ShellSidebarProps {
  open: boolean;
  pathname: string;
  email?: string | null;
  permissions: string[];
  inertWhenClosed: boolean;
  onNavigate: () => void;
}

const linkClass = (active: boolean) =>
  cn(
    'block rounded-xl px-3 py-2 text-sm font-semibold hover:bg-white/10',
    active ? 'bg-white/15 text-white' : 'text-white',
  );

export const ShellSidebar = ({
  open,
  pathname,
  email,
  permissions,
  inertWhenClosed,
  onNavigate,
}: ShellSidebarProps) => {
  const links = MODULES.filter((module) => permissions.includes(module.permission));

  return (
    <aside
      className={cn(
        'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-ink text-white transition md:static md:min-h-full md:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full',
      )}
      inert={inertWhenClosed ? true : undefined}
    >
      <Link href="/" className="flex items-center gap-2 px-4 py-5 font-extrabold" onClick={onNavigate}>
        <Logo size={28} /> Campuz360
      </Link>
      <nav className="flex-1 space-y-1 px-3" aria-label="Platform">
        <Link
          className={linkClass(isShellNavActive(pathname, '/'))}
          href="/"
          aria-current={isShellNavActive(pathname, '/') ? 'page' : undefined}
          onClick={onNavigate}
        >
          Dashboard
        </Link>
        <Link
          className={linkClass(isShellNavActive(pathname, '/handbook'))}
          href="/handbook"
          aria-current={isShellNavActive(pathname, '/handbook') ? 'page' : undefined}
          onClick={onNavigate}
        >
          Handbook
        </Link>
        {links.map((module) => (
          <a
            key={module.id}
            className={linkClass(isShellNavActive(pathname, module.path))}
            href={module.path}
            aria-current={isShellNavActive(pathname, module.path) ? 'page' : undefined}
            onClick={onNavigate}
          >
            {module.emoji} {module.name}
          </a>
        ))}
      </nav>
      <div className="border-t border-white/10 px-3 py-4 md:hidden">
        <ShellSessionActions email={email} compact />
      </div>
    </aside>
  );
};
