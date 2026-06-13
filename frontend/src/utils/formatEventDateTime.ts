import { formatDate } from './formatDate';
import { normalizeEventTime } from './eventSchedule';

export function formatEventDateTime(eventDate: string, eventTime?: string | null): string {
  const datePart = formatDate(eventDate);
  const normalizedTime = normalizeEventTime(eventTime);

  if (!normalizedTime) {
    return datePart;
  }

  return `${datePart} · ${normalizedTime}`;
}
