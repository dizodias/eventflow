import { isEventEnded } from './getEventDateLabel';

export function isEventOpenForRegistration(eventDate: string, eventTime?: string | null): boolean {
  return !isEventEnded(eventDate, eventTime);
}
