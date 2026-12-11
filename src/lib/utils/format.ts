import { differenceInCalendarDays, format, parseISO } from "date-fns";

/** "Dec 11", or "Dec 11, 2025" in another year. */
export function formatDay(day: string, today: string): string {
  const isThisYear = day.slice(0, 4) === today.slice(0, 4);
  return format(parseISO(day), isThisYear ? "MMM d" : "MMM d, yyyy");
}

/** "Today", "Tomorrow", "Yesterday", or the date. */
export function formatDue(day: string, today: string): string {
  const days = differenceInCalendarDays(parseISO(day), parseISO(today));
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  return formatDay(day, today);
}

/** "Just now", "5m ago", "3h ago", "2d ago", then the date. */
export function formatAgo(timestamp: string, now: number): string {
  const minutes = Math.floor((now - Date.parse(timestamp)) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ago`;
  if (minutes < 7 * 24 * 60) return `${Math.floor(minutes / (24 * 60))}d ago`;
  const isThisYear = new Date(timestamp).getFullYear() === new Date(now).getFullYear();
  return format(parseISO(timestamp), isThisYear ? "MMM d" : "MMM d, yyyy");
}

/** "1 task", "2 tasks". */
export function plural(count: number, one: string, many = `${one}s`): string {
  return `${count} ${count === 1 ? one : many}`;
}
