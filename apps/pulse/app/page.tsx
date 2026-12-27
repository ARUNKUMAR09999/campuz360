import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient, getUser, getUserPermissions, userHasPermission } from '@campuz360/auth/server';
import { shellUrl, NEXUS_LOGIN_PATH } from '@campuz360/auth';
import { Badge, Button, Card, EmptyState, FormModal, Input, Label, ModuleChrome } from '@campuz360/ui';
import { createEventAction, registerAction } from './actions';
import { LandingHero } from '../components/LandingHero';
import { PULSE_NAV } from '../lib/nav';

export default async function PulseHome({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await getUser();
  if (!user) redirect(shellUrl(NEXUS_LOGIN_PATH));
  const canOrganize =
    (await userHasPermission(user.id, 'pulse.organize')) || (await userHasPermission(user.id, 'pulse.admin'));
  const { q } = await searchParams;
  const supabase = await createClient();
  let query = supabase.from('pulse_events').select('*, pulse_registrations(count)').order('starts_at');
  if (q) query = query.or(`title.ilike.%${q}%,description.ilike.%${q}%`);
  const { data: events } = await query;
  const permissions = await getUserPermissions(user.id);

  return (
    <ModuleChrome title="Pulse" emoji="🎟️" color="#0369a1" homeHref="/pulse" currentPath="/pulse" nav={PULSE_NAV} permissions={permissions}>
      <LandingHero
        kicker="Pulse"
        title="Events"
        description="Browse campus events, register, and join the waiting list when a session is full."
        emoji="🎟️"
        aside={
          <>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">Calendar</p>
            <p className="mt-2 text-lg font-bold text-white">
              {events?.length ?? 0} {events?.length === 1 ? 'event' : 'events'}
            </p>
            <p className="mt-2 text-sm text-white/65">
              {canOrganize ? 'Create an event when you are ready.' : 'Open an event for details and registration.'}
            </p>
          </>
        }
      />
      <form className="mb-4 flex gap-2">
        <Input name="q" defaultValue={q} placeholder="Search events" />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>
      {canOrganize ? (
        <FormModal label="Create event">
          <Card accent="#0369a1">
            <h2 className="mb-3 text-lg font-bold">Create event</h2>
            <form action={createEventAction} className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1 md:col-span-2">
                <Label>Title</Label>
                <Input name="title" required />
              </div>
              <div className="space-y-1 md:col-span-2">
                <Label>Description</Label>
                <Input name="description" required />
              </div>
              <div className="space-y-1">
                <Label>Location</Label>
                <Input name="location" required />
              </div>
              <div className="space-y-1">
                <Label>Capacity</Label>
                <Input name="capacity" type="number" defaultValue={50} required />
              </div>
              <div className="space-y-1">
                <Label>Starts</Label>
                <Input name="startsAt" type="datetime-local" required />
              </div>
              <div className="space-y-1">
                <Label>Ends</Label>
                <Input name="endsAt" type="datetime-local" required />
              </div>
              <Button type="submit">Create event</Button>
            </form>
          </Card>
        </FormModal>
      ) : null}
      {!events?.length ? (
        <EmptyState title="No events found" description="Try another search or check back later." />
      ) : (
        <div className="space-y-3">
          {events.map((event: { id: string; title: string; starts_at: string; location: string; capacity: number; pulse_registrations?: { count: number }[] }) => {
            const count = event.pulse_registrations?.[0]?.count ?? 0;
            const full = count >= event.capacity;
            return (
              <Card key={event.id} className="transition hover:shadow-md">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="text-xl font-bold">{event.title}</h2>
                    <p className="text-sm text-mut">
                      {new Date(event.starts_at).toLocaleString()} · {event.location}
                    </p>
                    <Badge className="mt-2">
                      {count}/{event.capacity}
                    </Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button asChild size="sm" variant="outline">
                      <Link href={`/events/${event.id}`}>Details</Link>
                    </Button>
                    <form action={registerAction}>
                      <input type="hidden" name="eventId" value={event.id} />
                      <Button type="submit" size="sm">
                        {full ? 'Join waiting list' : 'Register'}
                      </Button>
                    </form>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </ModuleChrome>
  );
}
