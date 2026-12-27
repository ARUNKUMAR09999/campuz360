import Link from 'next/link';
import { MODULES } from '@campuz360/contracts';
import { Logo } from '@campuz360/ui';

interface ShellFooterProps {
  email?: string | null;
  permissions: string[];
}

const footerLink = 'text-sm text-white/70 hover:text-white';

export const ShellFooter = ({ email, permissions }: ShellFooterProps) => {
  const modules = MODULES.filter((module) => permissions.includes(module.permission));

  return (
    <footer className="mt-auto border-t border-line bg-ink text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4 md:px-6">
        <div className="sm:col-span-2 lg:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2 text-white">
            <Logo size={28} />
            <span className="text-base font-extrabold tracking-tight">Campuz360</span>
          </Link>
          <p className="mt-3 max-w-xs text-sm text-white/65">
            One platform for identity, workflows, communication, community, housing, and events.
          </p>
          <p className="mt-3 text-sm text-white/45">A MentorBridge initiative</p>
        </div>
        <div>
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
            Platform
          </p>
          <ul className="space-y-2">
            <li>
              <Link href="/" className={footerLink}>
                Dashboard
              </Link>
            </li>
            <li>
              <Link href="/handbook" className={footerLink}>
                Handbook
              </Link>
            </li>
            {email ? (
              <li>
                <Link href="/search" className={footerLink}>
                  Search
                </Link>
              </li>
            ) : null}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
            Modules
          </p>
          <ul className="space-y-2">
            {modules.map((module) => (
              <li key={module.id}>
                <a href={module.path} className={footerLink}>
                  {module.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
            Account
          </p>
          <ul className="space-y-2">
            {email ? (
              <>
                <li>
                  <a href="/nexus/profile" className={footerLink}>
                    Profile
                  </a>
                </li>
                <li>
                  <a href="/connect/notifications" className={footerLink}>
                    Notifications
                  </a>
                </li>
              </>
            ) : (
              <li>
                <Link href="/nexus/login" className={footerLink}>
                  Sign in
                </Link>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-4 text-sm text-white/45 sm:flex-row sm:items-center sm:justify-between md:px-6">
          <p>© {new Date().getFullYear()} Campuz360</p>
          <p>Built for connected campus experiences</p>
        </div>
      </div>
    </footer>
  );
};
