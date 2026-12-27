import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient, getUser, getUserPermissions } from '@campuz360/auth/server';
import { shellUrl, NEXUS_LOGIN_PATH } from '@campuz360/auth';
import { Badge, Button, Card, EmptyState, FormModal, Input, Label, ModuleChrome } from '@campuz360/ui';
import { createCommunityAction, joinCommunityAction } from './actions';
import { LandingHero } from '../components/LandingHero';
import { SPHERE_NAV } from '../lib/nav';

export default async function SphereHome({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await getUser();
  if (!user) redirect(shellUrl(NEXUS_LOGIN_PATH));
  const { q } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from('sphere_communities').select('*, sphere_memberships(count)').order('created_at', { ascending: false });
  if (q) query = query.ilike('name', `%${q}%`);
  const { data: communities } = await query;
  const permissions = await getUserPermissions(user.id);

  return (
    <ModuleChrome title="Sphere" emoji="🌐" color="#0ea5a4" homeHref="/sphere" currentPath="/sphere" nav={SPHERE_NAV} permissions={permissions}>
      <LandingHero
        kicker="Sphere"
        title="Communities"
        description="Find a campus group, create a new space, or request to join a private community."
        emoji="🌐"
        aside={
          <>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">Directory</p>
            <p className="mt-2 text-lg font-bold text-white">
              {communities?.length ?? 0} {communities?.length === 1 ? 'community' : 'communities'}
            </p>
            <p className="mt-2 text-sm text-white/65">Search by name, then open a community to post.</p>
          </>
        }
      />
      <form className="mb-4 flex gap-2">
        <Input name="q" placeholder="Search communities" defaultValue={q} />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>
      <FormModal label="Create community">
        <Card accent="#0ea5a4">
          <h2 className="mb-3 text-lg font-bold">Create community</h2>
          <form action={createCommunityAction} className="space-y-3">
            <div className="space-y-1">
              <Label>Name</Label>
              <Input name="name" required />
            </div>
            <div className="space-y-1">
              <Label>Description</Label>
              <Input name="description" />
            </div>
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" name="isPrivate" /> Private
            </label>
            <Button type="submit">Create community</Button>
          </form>
        </Card>
      </FormModal>
      {!communities?.length ? (
        <EmptyState title="No communities found" description="Create one or try a different search." />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {communities.map((community: { id: string; name: string; description: string | null; is_private: boolean; sphere_memberships?: { count: number }[] }) => (
            <Card key={community.id} className="flex h-full flex-col transition hover:shadow-md">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold">{community.name}</h2>
                <Badge>Members: {community.sphere_memberships?.[0]?.count ?? 0}</Badge>
              </div>
              <p className="mt-2 flex-1 text-sm text-mut">{community.description}</p>
              <div className="mt-3">
                {community.is_private ? <Badge tone="warn">Private</Badge> : <Badge tone="success">Public</Badge>}
              </div>
              <div className="mt-4 flex gap-2">
                <Button asChild size="sm">
                  <Link href={`/communities/${community.id}`}>Open</Link>
                </Button>
                <form action={joinCommunityAction}>
                  <input type="hidden" name="communityId" value={community.id} />
                  <input type="hidden" name="isPrivate" value={String(community.is_private)} />
                  <Button type="submit" size="sm" variant="outline">
                    {community.is_private ? 'Request to join' : 'Join'}
                  </Button>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </ModuleChrome>
  );
}
