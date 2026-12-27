import Link from 'next/link';
import { shellSignOut } from '../app/actions';

interface ShellSessionActionsProps {
  email?: string | null;
  compact?: boolean;
}

export const ShellSessionActions = ({ email, compact = false }: ShellSessionActionsProps) => {
  if (!email) {
    return (
      <Link
        href="/nexus/login"
        className="rounded-xl bg-primary px-3 py-2 text-sm font-semibold text-white hover:bg-primary-dark"
      >
        Sign in
      </Link>
    );
  }

  return (
    <div className={compact ? 'flex flex-col gap-2' : 'flex items-center gap-2'}>
      <a
        href="/nexus/profile"
        title={email}
        className={
          compact
            ? 'truncate text-sm font-semibold text-white'
            : 'max-w-[7rem] truncate text-sm text-mut hover:text-blue sm:max-w-[12rem]'
        }
      >
        {email}
      </a>
      <form action={shellSignOut}>
        <button
          type="submit"
          className={
            compact
              ? 'rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-white/10'
              : 'rounded-xl border border-line px-3 py-2 text-sm font-semibold hover:border-primary'
          }
        >
          Sign out
        </button>
      </form>
    </div>
  );
};
