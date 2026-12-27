import { MODULES } from '@campuz360/contracts';
import { createClient, getUser, getUserPermissions, hasSupabaseEnv } from '@campuz360/auth/server';
import { EmptyState } from '@campuz360/ui';
import { HomeHero } from '../components/HomeHero';
import { HomeMetrics } from '../components/HomeMetrics';
import { HomeModules } from '../components/HomeModules';
import { ShellLayout } from '../components/ShellLayout';
import { getPendingApprovalsCount } from '../lib/pending-approvals';
import { getRecentNotifications, getUnreadNotificationCount } from '../lib/unread-notifications';

export default async function HomePage() {
  const configured = hasSupabaseEnv();
  const user = configured ? await getUser() : null;
  const permissions = user ? await getUserPermissions(user.id) : [];
  let unread = 0;
  let pendingApprovals: number | null = null;
  let notifications: Awaited<ReturnType<typeof getRecentNotifications>> = [];

  if (user) {
    const supabase = await createClient();
    [unread, notifications] = await Promise.all([
      getUnreadNotificationCount(supabase, user.id),
      getRecentNotifications(supabase, user.id),
    ]);
    pendingApprovals = await getPendingApprovalsCount(supabase, permissions);
  }

  const tiles = MODULES.filter((m) => !user || permissions.includes(m.permission));

  return (
    <ShellLayout
      email={user?.email}
      permissions={user ? permissions : MODULES.map((m) => m.permission)}
      unreadCount={unread}
      notifications={notifications}
    >
      <HomeHero email={user?.email} />

      {user ? <HomeMetrics unread={unread} pendingApprovals={pendingApprovals} /> : null}

      {!configured ? (
        <EmptyState
          className="mb-8"
          title="Supabase not configured"
          description="Copy .env.example to .env.local and set NEXT_PUBLIC_SUPABASE_URL / ANON_KEY (or start Docker + supabase start)."
        />
      ) : null}

      <HomeModules tiles={tiles} />
    </ShellLayout>
  );
}
