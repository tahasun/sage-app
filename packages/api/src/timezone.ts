const DHAKA = 'Asia/Dhaka';

function dhakaParts(date: Date): { year: string; month: string; day: string } {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: DHAKA,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  return { year: read('year'), month: read('month'), day: read('day') };
}

export function dhakaDateKey(date: Date): string {
  const { year, month, day } = dhakaParts(date);
  return `${year}-${month}-${day}`;
}

export function dhakaDayBounds(dateKey: string): { start: string; end: string } {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)) {
    throw new Error('date must be YYYY-MM-DD');
  }
  return {
    start: new Date(`${dateKey}T00:00:00+06:00`).toISOString(),
    end: new Date(`${dateKey}T23:59:59.999+06:00`).toISOString(),
  };
}

export function resolveDhakaDay(input: string): { start: string; end: string } {
  if (/^\d{4}-\d{2}-\d{2}$/.test(input)) {
    return dhakaDayBounds(input);
  }

  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    throw new Error('date must be a valid date');
  }
  return dhakaDayBounds(dhakaDateKey(parsed));
}
