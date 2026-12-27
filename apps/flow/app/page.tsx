import Link from 'next/link';
import { redirect } from 'next/navigation';
import { createClient, getUser, getUserPermissions, userHasPermission } from '@campuz360/auth/server';
import { shellUrl, NEXUS_LOGIN_PATH } from '@campuz360/auth';
import { Badge, Button, Card, EmptyState, FormModal, Input, Label, ModuleChrome } from '@campuz360/ui';
import { submitLeaveAction } from './actions';
import { LandingHero } from '../components/LandingHero';
import { flowNav } from '../lib/nav';

const STATUS_FILTERS = ['', 'pending', 'completed', 'rejected'] as const;

export default async function FlowHome({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await getUser();
  if (!user) redirect(shellUrl(NEXUS_LOGIN_PATH));
  const canApprove =
    (await userHasPermission(user.id, 'flow.leave.approve')) ||
    (await userHasPermission(user.id, 'flow.admin'));
  const { status } = await searchParams;
  const supabase = await createClient();
  let q = supabase.from('flow_requests').select('*').eq('requester_id', user.id).order('created_at', { ascending: false });
  if (status) q = q.eq('status', status);
  const { data: requests } = await q;
  const permissions = await getUserPermissions(user.id);

  return (
    <ModuleChrome title="Flow" emoji="🔄" color="#0095c7" homeHref="/flow" currentPath="/flow" nav={flowNav(canApprove)} permissions={permissions}>
      <LandingHero
        kicker="Flow"
        title="Leave requests"
        description="Submit leave, follow status, and open history for each request."
        emoji="🔄"
        aside={
          <>
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/45">Your queue</p>
            <p className="mt-2 text-lg font-bold text-white">
              {requests?.length ?? 0} {requests?.length === 1 ? 'request' : 'requests'}
            </p>
            <p className="mt-2 text-sm text-white/65">
              {canApprove ? 'You can also review pending tasks.' : 'Approvers act from My tasks when assigned.'}
            </p>
          </>
        }
      />
      <FormModal label="New leave request" className="group mb-8">
        <Card accent="#0095c7">
          <h2 className="mb-3 text-lg font-bold">Submit leave request</h2>
          <form action={submitLeaveAction} className="grid gap-3 md:grid-cols-2">
            <div className="space-y-1">
              <Label>From</Label>
              <Input name="dateFrom" type="date" required />
            </div>
            <div className="space-y-1">
              <Label>To</Label>
              <Input name="dateTo" type="date" required />
            </div>
            <div className="space-y-1 md:col-span-2">
              <Label>Reason</Label>
              <Input name="reason" required placeholder="Reason is required" />
            </div>
            <Button type="submit">Submit</Button>
          </form>
        </Card>
      </FormModal>
      <div className="mb-4 flex flex-wrap gap-2">
        {STATUS_FILTERS.map((value) => (
          <Button key={value || 'all'} asChild size="sm" variant={status === value || (!status && !value) ? 'primary' : 'outline'}>
            <Link href={value ? `/?status=${value}` : '/'}>{value || 'all'}</Link>
          </Button>
        ))}
      </div>
      {!requests?.length ? (
        <EmptyState title="All caught up!" description="No requests yet." />
      ) : (
        <div className="space-y-3">
          {requests.map((request) => (
            <Card key={request.id} className="transition hover:shadow-md">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-bold">
                    {request.date_from} → {request.date_to}
                  </p>
                  <p className="text-sm text-mut">{request.reason}</p>
                </div>
                <Badge>{request.status}</Badge>
              </div>
              <Button asChild size="sm" className="mt-3" variant="ghost">
                <Link href={`/requests/${request.id}`}>History</Link>
              </Button>
            </Card>
          ))}
        </div>
      )}
    </ModuleChrome>
  );
}
