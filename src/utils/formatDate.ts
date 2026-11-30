const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

/** "26 Nov", in the device's time zone. */
export function formatDayMonth(isoDate: string): string {
  const date = new Date(isoDate);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** "26 Nov 2026", in the device's time zone. */
export function formatDate(isoDate: string): string {
  return `${formatDayMonth(isoDate)} ${new Date(isoDate).getFullYear()}`;
}
