import { Badge, CampusDateStamp, formatCampusTime, richTextToPlain } from '@campuz360/ui';
import {
  eventExcerpt,
  eventFillPercent,
  eventSeatsLeft,
  eventStatus,
  eventStatusLabel,
  eventStatusTone,
} from '../lib/event-display';
import type { PulseEventCardData } from './EventCard';

export const EventTitleCell = ({ event }: { event: PulseEventCardData }) => {
  const excerpt = eventExcerpt(richTextToPlain(event.description ?? ''), 90);
  return (
    <div className="max-w-xs">
      <p className="font-semibold text-ink">{event.title}</p>
      {excerpt ? <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-mut">{excerpt}</p> : null}
    </div>
  );
};

export const EventWhenCell = ({ event }: { event: PulseEventCardData }) => (
  <div className="space-y-1">
    <CampusDateStamp value={event.starts_at} variant="compact" />
    <p className="text-xs text-mut">Until {formatCampusTime(event.ends_at)}</p>
  </div>
);

export const EventSeatCell = ({ registered, capacity }: { registered: number; capacity: number }) => {
  const seatsLeft = eventSeatsLeft(registered, capacity);
  const percent = eventFillPercent(registered, capacity);
  return (
    <div className="min-w-[7.5rem]">
      <p className="font-semibold text-ink">
        {registered}/{capacity}
      </p>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
      <p className="mt-1 text-xs text-mut">
        {seatsLeft === 1 ? '1 seat left' : `${seatsLeft} seats left`}
      </p>
    </div>
  );
};

export const EventStatusCell = ({
  event,
  registered,
}: {
  event: PulseEventCardData;
  registered: number;
}) => {
  const status = eventStatus(event.starts_at, event.ends_at, registered, event.capacity);
  return <Badge tone={eventStatusTone(status)}>{eventStatusLabel(status)}</Badge>;
};