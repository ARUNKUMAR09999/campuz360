import { Logo } from './Logo';
import { cn } from '../lib/cn';

export interface ModuleChromeProps {
  title: string;
  emoji: string;
  color: string;
  /** Module root (e.g. `/nexus`). */
  homeHref?: string;
  /** Shell dashboard. Prefer absolute Shell origin when MFEs run on their own ports. */
  platformHref?: string;
  nav?: { href: string; label: string }[];
  /** Current route, used to mark the active nav item. */
  currentPath?: string;
  children: React.ReactNode;
  className?: string;
}

function defaultPlatformHref() {
  const origin = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '');
  return origin && origin.length > 0 ? origin : '/';
}

function pathOnly(href: string) {
  try {
    return new URL(href, 'http://campuz.local').pathname;
  } catch {
    return href;
  }
}

function isCurrentHref(currentPath: string | undefined, href: string, candidates: string[]) {
  if (!currentPath) return false;
  const current = pathOnly(currentPath);
  const target = pathOnly(href);
  if (current === target) return true;
  const matches = candidates
    .map(pathOnly)
    .filter((candidate) => current === candidate || current.startsWith(`${candidate}/`))
    .sort((a, b) => b.length - a.length);
  return matches[0] === target;
}

export const ModuleChrome = ({
  title,
  emoji,
  color,
  homeHref = '/',
  platformHref = defaultPlatformHref(),
  nav = [],
  currentPath,
  children,
  className,
}: ModuleChromeProps) => {
  const candidates = [platformHref, homeHref, ...nav.map((item) => item.href)];
  const homeCurrent = isCurrentHref(currentPath, platformHref, candidates);

  return (
    <div className={cn('min-h-screen bg-bg', className)}>
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-4 px-4 py-3">
          <a href={homeHref} className="flex items-center gap-2 font-extrabold">
            <Logo size={28} />
            <span>
              {emoji} {title}
            </span>
          </a>
          <nav className="ml-auto flex flex-wrap items-center gap-3 text-sm font-semibold text-mut">
            <a
              href={platformHref}
              aria-current={homeCurrent ? 'page' : undefined}
              className={homeCurrent ? 'font-extrabold text-blue underline' : 'text-ink hover:text-blue'}
            >
              Home
            </a>
            {nav.map((item) => {
              const active = isCurrentHref(currentPath, item.href, candidates);
              return (
                <a
                  key={`${item.href}-${item.label}`}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={active ? 'font-extrabold text-blue underline' : 'hover:text-blue'}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>
          <span className="hidden h-2 w-2 rounded-full sm:block" style={{ background: color }} />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
};
