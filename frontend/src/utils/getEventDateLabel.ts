import { parseEventStart } from './eventSchedule';

export type EventDateLabel = 'ended' | 'today' | 'tomorrow';

function parseLocalDate(dateString: string): { year: number; month: number; day: number } {
  const [year, month, day] = dateString.split('-').map(Number);
  return { year, month, day };
}

function getTodayParts(): { year: number; month: number; day: number } {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

function addDays(parts: { year: number; month: number; day: number }, days: number): { year: number; month: number; day: number } {
  const date = new Date(parts.year, parts.month - 1, parts.day + days);
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  };
}

function isSameDay(
  a: { year: number; month: number; day: number },
  b: { year: number; month: number; day: number },
): boolean {
  return a.year === b.year && a.month === b.month && a.day === b.day;
}

export function isEventEnded(eventDate: string, eventTime?: string | null): boolean {
  return parseEventStart(eventDate, eventTime).getTime() < Date.now();
}

export function getEventDateLabel(eventDate: string, eventTime?: string | null): EventDateLabel | null {
  if (isEventEnded(eventDate, eventTime)) {
    return 'ended';
  }

  const eventParts = parseLocalDate(eventDate);
  const today = getTodayParts();
  const tomorrow = addDays(today, 1);

  if (isSameDay(eventParts, today)) {
    return 'today';
  }

  if (isSameDay(eventParts, tomorrow)) {
    return 'tomorrow';
  }

  return null;
}
