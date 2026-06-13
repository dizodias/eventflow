import type { Event } from '../types';
import { buildEventSortKey } from './eventSchedule';

export type EventSortOption =
  | 'dateAsc'
  | 'dateDesc'
  | 'nameAsc'
  | 'nameDesc'
  | 'availabilityDesc'
  | 'availabilityAsc'
  | 'capacityDesc'
  | 'enrolledDesc';

export function sortEvents(events: Event[], sortBy: EventSortOption): Event[] {
  const sorted = [...events];

  switch (sortBy) {
    case 'dateAsc':
      return sorted.sort((a, b) => buildEventSortKey(a.eventDate, a.eventTime).localeCompare(buildEventSortKey(b.eventDate, b.eventTime)));
    case 'dateDesc':
      return sorted.sort((a, b) => buildEventSortKey(b.eventDate, b.eventTime).localeCompare(buildEventSortKey(a.eventDate, a.eventTime)));
    case 'nameAsc':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'nameDesc':
      return sorted.sort((a, b) => b.name.localeCompare(a.name));
    case 'availabilityDesc':
      return sorted.sort((a, b) => b.availableSlots - a.availableSlots);
    case 'availabilityAsc':
      return sorted.sort((a, b) => a.availableSlots - b.availableSlots);
    case 'capacityDesc':
      return sorted.sort((a, b) => b.capacity - a.capacity);
    case 'enrolledDesc':
      return sorted.sort((a, b) => b.enrolledCount - a.enrolledCount);
    default:
      return sorted;
  }
}
