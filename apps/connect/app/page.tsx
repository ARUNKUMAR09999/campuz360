import { redirect } from 'next/navigation';
import { createClient, getUser, getUserPermissions, userHasPermission } from '@campuz360/auth/server';
import { shellUrl, NEXUS_LOGIN_PATH } from '@campuz360/auth';
import { Button, Card, EmptyState, FormModal, Input, Label, ModuleChrome } from '@campuz360/ui';
import { publishAnnouncementAction } from './actions';
import { LandingHero } from '../components/LandingHero';
import { CONNECT_NAV } from '../lib/nav';

export default async function ConnectHome() {
  const user = await getUser();
  if (!user) redirect(shellUrl(NEXUS_LOGIN_PATH));
  const canAnnounce =
    (await userHasPermission(user.id, 'connect.announce')) ||
    (await userHasPermission(user.id, 'connect.admin'));
  const supabase = await createClient();
  const { data: announcements } = await supabase
    .from('connect_announcements')
    .select('*')
    .order('published_at', { ascending: false })
    .limit(20);
  const permissions = await getUserPermissions(user.id);

  return (
    <ModuleChrome title="Connect" emoji="📣" color="#33c2f1" homeHref="/connect" currentPath="/connect" nav={CONNECT_NAV} permissions={permissions}>
      <LandingHero
        kicker="Connect"
        title="Announcements"
        description="Campus updates for students and staff. Publishers can post a new notice from this page."
        emoji="📣"
        aside={
          <>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">Latest feed</p>
            <p className="mt-2 text-lg font-bold text-white">
              {announcements?.length ?? 0} {announcements?.length === 1 ? 'notice' : 'notices'}
            </p>
            <p className="mt-2 text-sm text-white/65">
              {canAnnounce ? 'Publish a notice when you are ready.' : 'Read the latest campus notices here.'}
            </p>
          </>
        }
      />
      {canAnnounce ? (
        <FormModal label="Publish announcement">
          <Card accent="#33c2f1">
            <h2 className="mb-3 text-lg font-bold">Publish announcement</h2>
            <form action={publishAnnouncementAction} className="space-y-3">
              <div className="space-y-1">
                <Label>Title</Label>
                <Input name="title" required />
              </div>
              <div className="space-y-1">
                <Label>Content</Label>
                <Input name="content" required />
              </div>
              <div className="space-y-1">
                <Label>Audience</Label>
                <select name="audience" className="h-10 w-full rounded-xl border border-line px-3 text-sm">
                  <option value="all">All</option>
                  <option value="students">Students</option>
                  <option value="staff">Staff</option>
                </select>
              </div>
              <Button type="submit">Publish</Button>
            </form>
          </Card>
        </FormModal>
      ) : null}
      {!announcements?.length ? (
        <EmptyState title="No announcements yet" description="New campus notices will appear here." />
      ) : (
        <div className="space-y-3">
          {announcements.map((announcement) => (
            <Card key={announcement.id} className="transition hover:shadow-md">
              <h2 className="text-lg font-bold">{announcement.title}</h2>
              <p className="mt-1 text-sm text-mut">{new Date(announcement.published_at).toLocaleString()}</p>
              <p className="mt-3">{announcement.content}</p>
            </Card>
          ))}
        </div>
      )}
    </ModuleChrome>
  );
}
