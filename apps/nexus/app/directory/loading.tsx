import { ModuleChrome } from '@campuz360/ui';
import { getUser, getUserPermissions } from '@campuz360/auth/server';
import { loadCampusInboxPreview } from '../../lib/inbox-preview';
import { NEXUS_BASE_NAV } from '../../lib/nav';

export default async function DirectoryLoading() {
  const user = await getUser();
  const permissions = user ? await getUserPermissions(user.id) : [];
  const inbox = user ? await loadCampusInboxPreview(user.id) : { unreadCount: 0, notifications: [], signedIn: false };

  return (
    <ModuleChrome
      title="Nexus"
      moduleId="nexus"
      color="#00b3ee"
      homeHref="/nexus"
      currentPath="/nexus/directory"
      nav={NEXUS_BASE_NAV}
      permissions={permissions}
      {...inbox}
    >
      <div aria-busy="true" aria-label="Loading user directory">
        <div className="mb-4 h-9 w-56 animate-pulse rounded-xl bg-line/60" />
        <div className="mb-6 h-10 w-10 animate-pulse rounded-xl bg-line/60" />
        <div className="overflow-hidden rounded-[28px] border border-line bg-white">
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="flex gap-4 border-b border-line/70 px-4 py-3 last:border-b-0">
              <div className="h-4 w-40 animate-pulse rounded bg-line/60" />
              <div className="h-4 w-48 animate-pulse rounded bg-line/40" />
              <div className="h-4 w-20 animate-pulse rounded bg-line/40" />
            </div>
          ))}
        </div>
      </div>
    </ModuleChrome>
  );
}
