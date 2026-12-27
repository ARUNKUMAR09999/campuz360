'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { ShellHeader } from './ShellHeader';
import { ShellSidebar } from './ShellSidebar';

export interface ShellLayoutProps {
  children: React.ReactNode;
  email?: string | null;
  permissions: string[];
  unreadCount?: number;
  searchQuery?: string;
}

export function ShellLayout({
  children,
  email,
  permissions,
  unreadCount = 0,
  searchQuery,
}: ShellLayoutProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 768px)');
    const sync = () => {
      setIsDesktop(media.matches);
      if (media.matches) setOpen(false);
    };
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <div className="min-h-screen bg-bg">
      <div className="flex min-h-screen">
        <div id="shell-sidebar" className="md:self-stretch">
          <ShellSidebar
            open={open}
            pathname={pathname}
            email={email}
            permissions={permissions}
            inertWhenClosed={!isDesktop && !open}
            onNavigate={() => setOpen(false)}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col">
          <ShellHeader
            open={open}
            email={email}
            unreadCount={unreadCount}
            searchQuery={searchQuery}
            onToggleMenu={() => setOpen((value) => !value)}
          />
          <main className="flex-1 px-4 py-8">{children}</main>
          <footer className="border-t border-line px-4 py-4 text-sm text-mut">
            Campuz360 · A MentorBridge initiative
          </footer>
        </div>
      </div>
      {open ? (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          aria-label="Close menu"
          onClick={() => setOpen(false)}
        />
      ) : null}
    </div>
  );
}
