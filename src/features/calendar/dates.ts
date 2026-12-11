import {
  addDays,
  addMonths,
  addWeeks,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isValid,
  parseISO,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import type { Task } from "@/lib/schemas";
import { toDateString } from "@/lib/utils/dates";

export type CalendarView = "month" | "week";

const monday = { weekStartsOn: 1 } as const;

/** Reads a date from the address, where it could be anything. */
export function parseDay(text: string, fallback: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text)) return fallback;
  return isValid(parseISO(text)) ? text : fallback;
}

/** Every day on show. A month is made up to whole weeks. */
export function visibleDays(day: string, view: CalendarView): string[] {
  const date = parseISO(day);
  const [start, end] = view === "month" ? [startOfMonth(date), endOfMonth(date)] : [date, date];
  return eachDayOfInterval({
    start: startOfWeek(start, monday),
    end: endOfWeek(end, monday),
  }).map(toDateString);
}

/** The same place in the next month or week, or in an earlier one. */
export function shift(day: string, view: CalendarView, by: number): string {
  const date = parseISO(day);
  return toDateString(view === "month" ? addMonths(date, by) : addWeeks(date, by));
}

/** "December 2026", or "Dec 28, 2026 – Jan 3, 2027" for a week. */
export function formatPeriod(day: string, view: CalendarView): string {
  const date = parseISO(day);
  if (view === "month") return format(date, "MMMM yyyy");
  const start = startOfWeek(date, monday);
  const end = endOfWeek(date, monday);
  const isOneYear = start.getFullYear() === end.getFullYear();
  return `${format(start, isOneYear ? "MMM d" : "MMM d, yyyy")} – ${format(end, "MMM d, yyyy")}`;
}

/** Moves a task to another day. Its start date moves too, so that it takes as long as before. */
export function reschedule(
  task: Pick<Task, "startDate" | "dueDate">,
  day: string,
): Pick<Task, "startDate" | "dueDate"> {
  if (!task.startDate || !task.dueDate) {
    const isTooLate = task.startDate !== null && task.startDate > day;
    return { startDate: isTooLate ? day : task.startDate, dueDate: day };
  }
  const by = differenceInCalendarDays(parseISO(day), parseISO(task.dueDate));
  return { startDate: toDateString(addDays(parseISO(task.startDate), by)), dueDate: day };
}
