import { ModuleChrome } from '@campuz360/ui';
import { getUser, getUserPermissions } from '@campuz360/auth/server';
import { loadCampusInboxPreview } from '../../lib/inbox-preview';
import { CONNECT_NAV } from '../../lib/nav';

export default async function NotificationsLoading() {
  const user = await getUser();
  const permissions = user ? await getUserPermissions(user.id) : [];
  const inbox = user ? await loadCampusInboxPreview(user.id) : { unreadCount: 0, notifications: [], signedIn: false };

  return (
    <ModuleChrome
      title="Connect"
      moduleId="connect"
      color="#33c2f1"
      homeHref="/connect"
      currentPath="/connect/notifications"
      nav={CONNECT_NAV}
      permissions={permissions}
      {...inbox}
    >
      <div aria-busy="true" aria-label="Loading inbox">
        <div className="mb-5 h-28 animate-pulse rounded-[24px] bg-ink/80" />
        <div className="mb-5 flex gap-2">
          <div className="h-9 w-20 animate-pulse rounded-full bg-line/60" />
          <div className="h-9 w-24 animate-pulse rounded-full bg-line/50" />
          <div className="h-9 w-20 animate-pulse rounded-full bg-line/50" />
        </div>
        <div className="h-72 animate-pulse rounded-[28px] border border-line bg-white" />
      </div>
    </ModuleChrome>
  );
}
