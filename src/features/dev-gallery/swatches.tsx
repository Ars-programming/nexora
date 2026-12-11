"use client";

import { useSyncExternalStore } from "react";
import { Example } from "./section";

const groups = [
  { title: "Surfaces", tokens: ["background", "surface-1", "surface-2", "surface-3", "overlay"] },
  { title: "Text", tokens: ["fg", "fg-muted", "fg-subtle", "fg-on-accent", "fg-on-danger"] },
  { title: "Lines", tokens: ["border", "border-strong", "ring"] },
  {
    title: "Accent",
    tokens: ["accent", "accent-hover", "accent-active", "accent-soft", "accent-fg"],
  },
  ...["Success", "Warning", "Danger", "Info"].map((title) => {
    const name = title.toLowerCase();
    return { title, tokens: [name, `${name}-soft`, `${name}-fg`] };
  }),
  {
    title: "Priority",
    tokens: ["priority-urgent", "priority-high", "priority-medium", "priority-low"],
  },
  {
    title: "Charts",
    tokens: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6"],
  },
];

const allTokens = groups.flatMap(({ tokens }) => tokens);

/** Re-reads the tokens whenever the theme or accent on <html> changes. */
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class", "data-accent"] });
  return () => observer.disconnect();
}

function readTokens() {
  // The build may rewrite a token as lab(), so ask the browser for it as OKLCH.
  const probe = document.createElement("span");
  document.body.append(probe);
  const values = allTokens.map((token) => {
    probe.style.color = `oklch(from var(--${token}) l c h / alpha)`;
    return getComputedStyle(probe).color.replace(/\d*\.\d+/g, (number) =>
      String(Number(Number(number).toFixed(3))),
    );
  });
  probe.remove();
  return values.join("|");
}

export function Swatches() {
  const values = useSyncExternalStore(subscribe, readTokens, () => "").split("|");

  return groups.map(({ title, tokens }) => (
    <Example key={title} title={title}>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {tokens.map((token) => (
          <li key={token} className="min-w-0">
            <div
              className="h-14 rounded-sm border border-border"
              style={{ backgroundColor: `var(--${token})` }}
            />
            <p className="mt-2 truncate text-sm font-medium">{token}</p>
            <p className="min-h-4 text-meta break-words text-fg-subtle">
              {values[allTokens.indexOf(token)]}
            </p>
          </li>
        ))}
      </ul>
    </Example>
  ));
}
