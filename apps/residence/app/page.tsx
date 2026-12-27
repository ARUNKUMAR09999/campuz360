import { redirect } from 'next/navigation';
import { createClient, getUser, getUserPermissions, userHasPermission } from '@campuz360/auth/server';
import { shellUrl, NEXUS_LOGIN_PATH } from '@campuz360/auth';
import { Button, Card, FormModal, Input, ModuleChrome } from '@campuz360/ui';
import { createBuildingAction, roomChangeAction } from './actions';
import { BuildingCard } from '../components/BuildingCard';
import { LandingHero } from '../components/LandingHero';
import { RESIDENCE_NAV } from '../lib/nav';

export default async function ResidenceHome() {
  const user = await getUser();
  if (!user) redirect(shellUrl(NEXUS_LOGIN_PATH));
  const isAdmin = await userHasPermission(user.id, 'residence.admin');
  const supabase = await createClient();
  const { data: buildings } = await supabase.from('residence_buildings').select('*, residence_rooms(*, residence_allocations(*))');
  const { data: myAlloc } = await supabase
    .from('residence_allocations')
    .select('*, residence_rooms(*, residence_buildings(name))')
    .eq('resident_id', user.id)
    .is('checked_out_at', null)
    .maybeSingle();
  const { data: profiles } = await supabase.from('profiles').select('id, display_name').limit(50);
  const { data: announcements } = await supabase
    .from('residence_announcements')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5);
  const permissions = await getUserPermissions(user.id);

  const assignment = myAlloc
    ? `${myAlloc.residence_rooms?.residence_buildings?.name} – ${myAlloc.residence_rooms?.room_number}`
    : 'No active assignment';

  return (
    <ModuleChrome title="Residence" emoji="🏠" color="#0284c7" homeHref="/residence" currentPath="/residence" nav={RESIDENCE_NAV} permissions={permissions}>
      <LandingHero
        kicker="Residence"
        title="Housing"
        description="See your room, request a change, and follow building alerts from housing staff."
        emoji="🏠"
        aside={
          <>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">Your room</p>
            <p className="mt-2 text-lg font-bold text-white">{assignment}</p>
            <p className="mt-2 text-sm text-white/65">
              {isAdmin ? 'Admin inventory tools are listed below.' : 'Request a room change if your assignment needs review.'}
            </p>
          </>
        }
      />
      <Card className="mb-6" accent="#0284c7">
        <h2 className="text-lg font-bold">Your room</h2>
        <p className="mt-2">{myAlloc ? `Assigned Room: ${assignment}` : 'No active assignment'}</p>
        <FormModal label="Request room change" className="group mt-4">
          <form action={roomChangeAction} className="flex flex-wrap gap-2">
            <Input name="reason" placeholder="Request room change reason" required />
            <Button type="submit" size="sm">
              Submit request
            </Button>
          </form>
        </FormModal>
      </Card>
      {(announcements ?? []).length ? (
        <Card className="mb-6">
          <h2 className="mb-2 text-lg font-bold">Building alerts</h2>
          {(announcements ?? []).map((announcement) => (
            <div key={announcement.id} className="mb-3 last:mb-0">
              <b>{announcement.title}</b>
              <p className="text-sm text-mut">{announcement.content}</p>
            </div>
          ))}
        </Card>
      ) : null}
      {isAdmin ? (
        <>
          <FormModal label="Add building">
            <Card>
              <h2 className="mb-3 text-lg font-bold">Add building</h2>
              <form action={createBuildingAction} className="flex flex-wrap gap-2">
                <Input name="name" placeholder="Building name" required />
                <Input name="rooms" type="number" placeholder="Room count" defaultValue={10} />
                <Button type="submit">Add building</Button>
              </form>
            </Card>
          </FormModal>
          {(buildings ?? []).map((building) => (
            <BuildingCard key={building.id} building={building} profiles={profiles ?? []} />
          ))}
        </>
      ) : null}
    </ModuleChrome>
  );
}
