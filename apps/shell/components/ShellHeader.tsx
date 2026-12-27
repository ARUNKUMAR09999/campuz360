'use client';

import { notificationBellLabel } from '../lib/shell-nav';
import { ShellSearchForm } from './ShellSearchForm';
import { ShellSessionActions } from './ShellSessionActions';

interface ShellHeaderProps {
  open: boolean;
  email?: string | null;
  unreadCount: number;
  searchQuery?: string;
  onToggleMenu: () => void;
}

export const ShellHeader = ({
  open,
  email,
  unreadCount,
  searchQuery,
  onToggleMenu,
}: ShellHeaderProps) => (
  <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
    <div className="flex items-center gap-3 px-4 py-3">
      <button
        type="button"
        className="rounded-lg border border-line px-3 py-1 text-sm font-semibold md:hidden"
        onClick={onToggleMenu}
        aria-expanded={open}
        aria-controls="shell-sidebar"
        aria-label={open ? 'Close menu' : 'Open menu'}
      >
        {open ? 'Close' : 'Menu'}
      </button>
      <ShellSearchForm
        id="shell-search"
        searchQuery={searchQuery}
        className="hidden min-w-0 flex-1 md:block"
      />
      <a
        href="/connect/notifications"
        className="relative ml-auto rounded-xl border border-line px-3 py-2 text-sm font-semibold md:ml-0"
        aria-label={notificationBellLabel(unreadCount)}
      >
        <span aria-hidden="true">🔔</span>
        {unreadCount > 0 ? (
          <span className="absolute -right-1 -top-1 rounded-full bg-danger px-1.5 text-[10px] text-white">
            {unreadCount}
          </span>
        ) : null}
      </a>
      <div className="hidden min-w-0 md:block">
        <ShellSessionActions email={email} />
      </div>
      <div className="md:hidden">
        <ShellSessionActions email={email} />
      </div>
    </div>
    <ShellSearchForm
      id="shell-search-mobile"
      searchQuery={searchQuery}
      className="border-t border-line px-4 py-2 md:hidden"
    />
  </header>
);
