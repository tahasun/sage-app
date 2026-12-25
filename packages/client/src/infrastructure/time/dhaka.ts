const DHAKA = 'Asia/Dhaka';

function dhakaParts(date: Date): { year: number; month: number; day: number; weekday: number } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: DHAKA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
  }).formatToParts(date);

  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  const weekdayMap: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return {
    year: Number(read('year')),
    month: Number(read('month')),
    day: Number(read('day')),
    weekday: weekdayMap[read('weekday')] ?? 0,
  };
}

export function dhakaDateKey(date: Date): string {
  const { year, month, day } = dhakaParts(date);
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function dhakaDayBounds(dateKey: string): { start: Date; end: Date } {
  return {
    start: new Date(`${dateKey}T00:00:00+06:00`),
    end: new Date(`${dateKey}T23:59:59.999+06:00`),
  };
}

export function addDhakaDays(dateKey: string, days: number): string {
  const { start } = dhakaDayBounds(dateKey);
  return dhakaDateKey(new Date(start.getTime() + days * 24 * 60 * 60 * 1000));
}

export function dhakaWeekday(date: Date): number {
  return dhakaParts(date).weekday;
}

export function dhakaMonthBounds(date: Date): { startKey: string; endKey: string } {
  const { year, month } = dhakaParts(date);
  const startKey = `${year}-${String(month).padStart(2, '0')}-01`;
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;
  const nextStart = `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
  return { startKey, endKey: addDhakaDays(nextStart, -1) };
}

export function formatDhakaDateParts(date: Date): { year: number; month: number; day: number } {
  const { year, month, day } = dhakaParts(date);
  return { year, month, day };
}
