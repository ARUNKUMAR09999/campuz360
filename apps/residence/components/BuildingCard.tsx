import { Badge, Button, Card, FormModal, Input } from '@campuz360/ui';
import {
  allocateAction,
  buildingAnnouncementAction,
  checkInAction,
  checkOutAction,
  setRoomStatusAction,
} from '../app/actions';

interface ProfileOption {
  id: string;
  display_name: string | null;
}

interface AllocationRow {
  id: string;
  checked_out_at: string | null;
}

interface RoomRow {
  id: string;
  room_number: string;
  status: string;
  capacity: number;
  residence_allocations?: AllocationRow[];
}

interface BuildingCardProps {
  building: {
    id: string;
    name: string;
    residence_rooms?: RoomRow[];
  };
  profiles: ProfileOption[];
}

export const BuildingCard = ({ building, profiles }: BuildingCardProps) => (
  <Card className="mb-4">
    <h2 className="mb-3 text-xl font-bold">{building.name}</h2>
    <FormModal label="Announce" className="group mb-4">
      <form action={buildingAnnouncementAction} className="flex flex-wrap gap-2">
        <input type="hidden" name="buildingId" value={building.id} />
        <Input name="title" placeholder="Alert title" required />
        <Input name="content" placeholder="Message" required />
        <Button type="submit" size="sm" variant="outline">
          Publish alert
        </Button>
      </form>
    </FormModal>
    <div className="grid gap-2 md:grid-cols-2">
      {(building.residence_rooms ?? []).map((room) => (
        <div key={room.id} className="rounded-xl border border-line bg-bg/60 p-3">
          <div className="flex items-center justify-between">
            <b>Room {room.room_number}</b>
            <Badge>{room.status}</Badge>
          </div>
          <p className="text-xs text-mut">
            Capacity {room.capacity} · Allocated {room.residence_allocations?.length ?? 0}
          </p>
          <FormModal label="Manage room" className="group mt-2">
            <form action={setRoomStatusAction} className="flex gap-2">
              <input type="hidden" name="roomId" value={room.id} />
              <select name="status" className="rounded-lg border border-line px-2 text-sm">
                <option value="available">available</option>
                <option value="maintenance">maintenance</option>
                <option value="occupied">occupied</option>
              </select>
              <Button size="sm" variant="outline">
                Set
              </Button>
            </form>
            <form action={allocateAction} className="mt-2 flex gap-2">
              <input type="hidden" name="roomId" value={room.id} />
              <select name="residentId" className="rounded-lg border border-line px-2 text-sm">
                {profiles.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.display_name}
                  </option>
                ))}
              </select>
              <Button size="sm">Assign</Button>
            </form>
          </FormModal>
          {(room.residence_allocations ?? [])
            .filter((allocation) => !allocation.checked_out_at)
            .map((allocation) => (
              <div key={allocation.id} className="mt-2 flex gap-2">
                <form action={checkInAction}>
                  <input type="hidden" name="allocationId" value={allocation.id} />
                  <Button size="sm" variant="outline">
                    Check in
                  </Button>
                </form>
                <form action={checkOutAction}>
                  <input type="hidden" name="allocationId" value={allocation.id} />
                  <Button size="sm" variant="danger">
                    Check out
                  </Button>
                </form>
              </div>
            ))}
        </div>
      ))}
    </div>
  </Card>
);
