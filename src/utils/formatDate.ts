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

/** "Dec 2026", in the device's time zone. */
export function formatMonthYear(isoDate: string): string {
  const date = new Date(isoDate);
  return `${MONTHS[date.getMonth()]} ${date.getFullYear()}`;
}

/** "14 Mar 1999" from 'YYYY-MM-DD', with no time zone shift. */
export function formatBirthDate(birthDate: string): string {
  const [year = "", month = "", day = ""] = birthDate.split("-");
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}`;
}

/** "26 Nov", in the device's time zone. */
export function formatDayMonth(isoDate: string): string {
  const date = new Date(isoDate);
  return `${date.getDate()} ${MONTHS[date.getMonth()]}`;
}

/** "26 Nov 2026", in the device's time zone. */
export function formatDate(isoDate: string): string {
  return `${formatDayMonth(isoDate)} ${new Date(isoDate).getFullYear()}`;
}
