"use client";

import { useSyncExternalStore } from "react";
import { toDateString } from "@/lib/utils/dates";

const MINUTE = 60_000;

function subscribe(onChange: () => void) {
  const timer = setInterval(onChange, MINUTE / 2);
  return () => clearInterval(timer);
}

/** The time, to the minute. Keeps up as time passes. */
export function useNow(): number {
  return useSyncExternalStore(
    subscribe,
    () => Math.floor(Date.now() / MINUTE) * MINUTE,
    () => 0,
  );
}

/** Today's date, which changes at midnight without a reload. */
export function useToday(): string {
  return toDateString(new Date(useNow()));
}
