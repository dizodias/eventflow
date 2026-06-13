import { isEventEnded } from './getEventDateLabel';
import type { Event } from '../types';

export type EventStatusFilter = 'active' | 'ended' | 'all';

export function filterEventsByStatus(events: Event[], statusFilter: EventStatusFilter): Event[] {
  if (statusFilter === 'all') {
    return events;
  }

  if (statusFilter === 'ended') {
    return events.filter((event) => isEventEnded(event.eventDate, event.eventTime));
  }

  return events.filter((event) => !isEventEnded(event.eventDate, event.eventTime));
}
