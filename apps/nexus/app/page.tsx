import { MODULES } from '@campuz360/contracts';
import { createClient, getUser, getUserPermissions } from '@campuz360/auth/server';
import { Badge, Button, Card, EmptyState, ModuleChrome } from '@campuz360/ui';
import { redirect } from 'next/navigation';
import { signOutAction } from './actions';
import { LandingHero } from '../components/LandingHero';
import { nexusNav } from '../lib/nav';

export default async function NexusHome() {
  const user = await getUser();
  if (!user) redirect('/login');

  const supabase = await createClient();
  const permissions = await getUserPermissions(user.id);
  const { count: userCount } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })
    .eq('is_active', true);

  const isAdmin = permissions.includes('nexus.admin');
  const accessible = MODULES.filter((module) => permissions.includes(module.permission));

  return (
    <ModuleChrome
      title="Nexus"
      emoji="🔐"
      color="#00b3ee"
      homeHref="/nexus"
      currentPath="/nexus"
      nav={nexusNav(permissions)}
      permissions={permissions}
    >
      <LandingHero
        kicker="Nexus"
        title="Identity dashboard"
        description="Profiles, roles, and campus access live here. Open a module you can reach from the cards below."
        emoji="🔐"
        aside={
          <>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">Signed in</p>
            <p className="mt-2 text-lg font-bold text-white">{user.email}</p>
            <p className="mt-2 text-sm text-white/65">
              {isAdmin ? 'Admin access across identity tools.' : 'Standard campus access for your role.'}
            </p>
            <form action={signOutAction} className="mt-5">
              <button
                type="submit"
                className="rounded-full border border-white/20 px-3 py-2 text-sm font-semibold text-white hover:bg-white/10"
              >
                Sign out
              </button>
            </form>
          </>
        }
      />
      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <Card accent="#00b3ee" className="transition hover:shadow-md">
          <p className="text-sm text-mut">Active users</p>
          <b className="mt-2 block text-3xl font-extrabold tracking-tight">{userCount ?? 0}</b>
        </Card>
        <Card accent="#00b3ee" className="transition hover:shadow-md">
          <p className="text-sm text-mut">Your permissions</p>
          <b className="mt-2 block text-3xl font-extrabold tracking-tight">{permissions.length}</b>
        </Card>
        <Card accent="#33c2f1" className="transition hover:shadow-md">
          <p className="text-sm text-mut">Access level</p>
          <b className="mt-2 block text-3xl font-extrabold tracking-tight">{isAdmin ? 'Admin' : 'User'}</b>
        </Card>
      </div>
      <div className="mb-5">
        <h2 className="text-2xl font-extrabold tracking-tight">Module access</h2>
        <p className="mt-1 text-sm text-mut">Services assigned to your current role.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {accessible.map((module) => (
          <Card
            key={module.id}
            accent={module.color}
            className="flex h-full flex-col transition hover:-translate-y-0.5 hover:shadow-md"
          >
            <div className="mb-3 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-bg text-2xl">
                {module.emoji}
              </span>
              <Badge>{module.name}</Badge>
            </div>
            <p className="flex-1 text-sm text-mut">{module.description}</p>
            <Button asChild className="mt-5 self-start" size="sm">
              {/* Plain <a>: Next Link would prefix Nexus basePath onto other MFE paths */}
              <a href={module.path}>Open {module.name}</a>
            </Button>
          </Card>
        ))}
      </div>
      {!permissions.length ? (
        <EmptyState className="mt-6" title="All up to date" description="No pending identity approvals." />
      ) : null}
    </ModuleChrome>
  );
}
