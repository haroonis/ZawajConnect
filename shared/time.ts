/** Convert a UK (Europe/London) wall-clock date and "HH:MM" time to a UTC Date. */
export function ukDateTimeToUtc(year: number, month: number, day: number, hhmm: string): Date {
  const [h, m] = hhmm.split(':').map(Number);
  const guess = Date.UTC(year, month, day, h, m);
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
    }).formatToParts(new Date(guess)).map((p) => [p.type, p.value]),
  );
  const shown = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute);
  return new Date(guess - (shown - guess)); // subtract the UK offset (0 or 1 hour)
}

export const formatUk = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', {
    timeZone: 'Europe/London', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
    hour: 'numeric', minute: '2-digit', timeZoneName: 'short',
  });
