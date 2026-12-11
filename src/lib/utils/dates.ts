import { format } from "date-fns";

/** The calendar day in the viewer's time zone: "2026-12-11". */
export function toDateString(date: Date): string {
  return format(date, "yyyy-MM-dd");
}

export function nowTimestamp(): string {
  return new Date().toISOString();
}
