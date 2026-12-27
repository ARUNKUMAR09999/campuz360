import { Card, ModuleChrome } from '@campuz360/ui';
import { getUser, getUserPermissions } from '@campuz360/auth/server';
import { NEXUS_BASE_NAV } from '../../lib/nav';

export default async function DirectoryLoading() {
  const user = await getUser();
  const permissions = user ? await getUserPermissions(user.id) : [];

  return (
    <ModuleChrome
      title="Nexus"
      emoji="🔐"
      color="#00b3ee"
      homeHref="/nexus"
      currentPath="/nexus/directory"
      nav={NEXUS_BASE_NAV}
      permissions={permissions}
    >
      <div aria-busy="true" aria-label="Loading user directory">
        <div className="mb-4 h-9 w-56 animate-pulse rounded-xl bg-line/60" />
        <div className="mb-6 flex gap-2">
          <div className="h-10 flex-1 animate-pulse rounded-xl bg-line/60" />
          <div className="h-10 w-24 animate-pulse rounded-xl bg-line/60" />
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, index) => (
            <Card key={index}>
              <div className="h-4 w-48 animate-pulse rounded bg-line/60" />
              <div className="mt-2 h-3 w-36 animate-pulse rounded bg-line/40" />
            </Card>
          ))}
        </div>
      </div>
    </ModuleChrome>
  );
}
