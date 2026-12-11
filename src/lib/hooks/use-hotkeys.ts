"use client";

import { useEffect, useEffectEvent } from "react";

/** "mod+k" is Command on a Mac and Control elsewhere. "g d" is G, then D. */
export type Hotkeys = Record<string, () => void>;

const SEQUENCE_TIMEOUT = 900;

function isTyping(target: EventTarget | null): boolean {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))
  );
}

/** Single keys stay quiet while someone is typing, or while a dialog or menu is open. */
export function useHotkeys(hotkeys: Hotkeys): void {
  const press = useEffectEvent((combo: string) => {
    const run = hotkeys[combo];
    run?.();
    return Boolean(run);
  });

  useEffect(() => {
    let previous = "";
    let timer: ReturnType<typeof setTimeout> | undefined;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing || event.altKey) return;
      const key = event.key.toLowerCase();

      if (event.metaKey || event.ctrlKey) {
        if (press(`mod+${key}`)) event.preventDefault();
        return;
      }
      if (
        event.defaultPrevented ||
        isTyping(event.target) ||
        document.querySelector("[role=dialog], [role=alertdialog], [role=menu], [role=listbox]")
      ) {
        return;
      }

      const sequence = previous ? `${previous} ${key}` : key;
      clearTimeout(timer);
      previous = "";
      if (press(sequence)) {
        event.preventDefault();
        return;
      }
      previous = key;
      timer = setTimeout(() => {
        previous = "";
      }, SEQUENCE_TIMEOUT);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      clearTimeout(timer);
    };
  }, []);
}
