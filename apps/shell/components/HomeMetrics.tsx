import { Card } from '@campuz360/ui';

interface HomeMetricsProps {
  unread: number;
  pendingApprovals: number | null;
}

export const HomeMetrics = ({ unread, pendingApprovals }: HomeMetricsProps) => (
  <div className={pendingApprovals !== null ? 'mb-8 grid gap-4 sm:grid-cols-2' : 'mb-8 grid gap-4'}>
    {pendingApprovals !== null ? (
      <a href="/flow/tasks" className="block text-ink">
        <Card accent="#0095c7" className="h-full transition hover:shadow-md">
          <p className="text-sm text-mut">Pending approvals</p>
          <b className="mt-2 block text-3xl font-extrabold tracking-tight">{pendingApprovals}</b>
          <p className="mt-2 text-sm text-mut">Open Flow tasks</p>
        </Card>
      </a>
    ) : null}
    <a href="/connect/notifications" className="block text-ink">
      <Card accent="#33c2f1" className="h-full transition hover:shadow-md">
        <p className="text-sm text-mut">Unread notifications</p>
        <b className="mt-2 block text-3xl font-extrabold tracking-tight">{unread}</b>
        <p className="mt-2 text-sm text-mut">Open Connect inbox</p>
      </Card>
    </a>
  </div>
);
