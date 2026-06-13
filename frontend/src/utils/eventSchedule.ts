export function normalizeEventTime(eventTime?: string | null): string | null {
  if (!eventTime) {
    return null;
  }

  const [hours, minutes] = eventTime.split(':');
  if (!hours || !minutes) {
    return null;
  }

  return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}`;
}

export function parseEventStart(eventDate: string, eventTime?: string | null): Date {
  const normalizedTime = normalizeEventTime(eventTime);

  if (normalizedTime) {
    return new Date(`${eventDate}T${normalizedTime}:00`);
  }

  return new Date(`${eventDate}T23:59:59`);
}

export function buildEventSortKey(eventDate: string, eventTime?: string | null): string {
  const normalizedTime = normalizeEventTime(eventTime) ?? '23:59';
  return `${eventDate}T${normalizedTime}`;
}
