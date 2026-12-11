// @vitest-environment node
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { accents } from "./accents";
import { contrastRatio, type Oklch } from "./color";

const css = readFileSync("src/app/globals.css", "utf8").replace(/\/\*[\s\S]*?\*\//g, "");

type Tokens = Record<string, string>;

function block(selector: string): Tokens {
  const start = css.indexOf(`\n${selector} {`);
  if (start === -1) return {};
  const body = css.slice(css.indexOf("{", start) + 1, css.indexOf("}", start));
  const tokens: Tokens = {};
  for (const [, name, value] of body.matchAll(/--([\w-]+):\s*([^;]+);/g)) {
    if (name && value) tokens[name] = value.trim();
  }
  return tokens;
}

function theme(mode: "light" | "dark", accent: string): Tokens {
  return {
    ...block(":root"),
    ...(mode === "dark" ? block(".dark") : {}),
    ...block(`[data-accent="${accent}"]`),
    ...(mode === "light" ? block(`[data-accent="${accent}"]:not(.dark)`) : {}),
  };
}

function resolve(tokens: Tokens, value: string): string {
  return value.replace(/var\(--([\w-]+)\)/g, (_, name: string) => {
    const next = tokens[name];
    if (next === undefined) throw new Error(`Unknown token --${name}`);
    return resolve(tokens, next);
  });
}

function parse(value: string): Oklch {
  const flat = value.replace(/calc\(([\d.]+) \* ([\d.]+)\)/g, (_, a: string, b: string) =>
    String(Number(a) * Number(b)),
  );
  const match = /^oklch\(([\d.]+) ([\d.]+) ([\d.]+)\)$/.exec(flat);
  if (!match) throw new Error(`Not an opaque OKLCH color: ${value}`);
  return { l: Number(match[1]), c: Number(match[2]), h: Number(match[3]) };
}

const color = (tokens: Tokens, name: string) => parse(resolve(tokens, `var(--${name})`));

const surfaces = ["background", "surface-1", "surface-2", "surface-3"];
const statuses = ["success", "warning", "danger", "info"];

// [foreground, background, minimum ratio]
const basePairs: [string, string, number][] = [
  ...surfaces.flatMap((surface): [string, string, number][] => [
    ["fg", surface, 7],
    ["fg-muted", surface, 4.5],
    ["fg-subtle", surface, 4.5],
    ...statuses.map((status): [string, string, number] => [`${status}-fg`, surface, 4.5]),
  ]),
  ...statuses.map((status): [string, string, number] => [`${status}-fg`, `${status}-soft`, 4.5]),
  ["fg-on-danger", "danger", 4.5],
  ["fg-on-danger", "danger-hover", 4.5],
  ["fg-on-danger", "danger-active", 4.5],
  // Control outlines, icons, and chart marks: 3:1 for non-text elements.
  ["border-strong", "background", 3],
  ["border-strong", "surface-1", 3],
  ...["urgent", "high", "medium", "low"].map((level): [string, string, number] => [
    `priority-${level}`,
    "surface-1",
    3,
  ]),
  ...[1, 2, 3, 4, 5, 6].map((n): [string, string, number] => [`chart-${n}`, "surface-1", 3]),
];

const accentPairs: [string, string, number][] = [
  ["fg-on-accent", "accent", 4.5],
  ["fg-on-accent", "accent-hover", 4.5],
  ["fg-on-accent", "accent-active", 4.5],
  ["accent-fg", "accent-soft", 4.5],
  ...surfaces.map((surface): [string, string, number] => ["accent-fg", surface, 4.5]),
  ["ring", "background", 3],
  ["ring", "surface-1", 3],
];

describe("contrastRatio", () => {
  it("is 21 for black on white", () => {
    expect(contrastRatio({ l: 0, c: 0, h: 0 }, { l: 1, c: 0, h: 0 })).toBeCloseTo(21, 1);
  });
});

describe.each(["light", "dark"] as const)("%s theme", (mode) => {
  it.each(basePairs)("%s on %s is at least %d:1", (foreground, background, minimum) => {
    const tokens = theme(mode, "iris");
    expect(
      contrastRatio(color(tokens, foreground), color(tokens, background)),
    ).toBeGreaterThanOrEqual(minimum);
  });

  it.each(accents.map(({ name }) => name))("%s accent meets its contrast minimums", (accent) => {
    const tokens = theme(mode, accent);
    const failures = accentPairs.flatMap(([foreground, background, minimum]) => {
      const ratio = contrastRatio(color(tokens, foreground), color(tokens, background));
      return ratio < minimum ? [`${foreground} on ${background}: ${ratio.toFixed(2)}`] : [];
    });
    expect(failures).toEqual([]);
  });

  it("keeps avatar initials readable at every hue", () => {
    const tokens = theme(mode, "iris");
    const part = (name: string) => Number(tokens[name]);
    for (let h = 0; h < 360; h += 15) {
      const ratio = contrastRatio(
        { l: part("avatar-fg-l"), c: part("avatar-fg-c"), h },
        { l: part("avatar-bg-l"), c: part("avatar-bg-c"), h },
      );
      expect(ratio).toBeGreaterThanOrEqual(4.5);
    }
  });
});
