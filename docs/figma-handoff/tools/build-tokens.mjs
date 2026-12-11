/* Reads the design tokens from the running app and src/app/globals.css, and writes tokens/. */
import { chromium } from "@playwright/test";
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const cssPath = join(root, "../../src/app/globals.css");
const css = readFileSync(cssPath, "utf8");
const block = (start) => css.slice(css.indexOf(start), css.indexOf("\n}", css.indexOf(start)));
const light = block(":root {");
const dark = block("\n.dark {");
const source = (text, name) =>
  new RegExp(`--${name}:\\s*([^;]+);`).exec(text)?.[1].replace(/\s+/g, " ");
const names = [...light.matchAll(/--([a-z0-9-]+):\s*(oklch|var\(--accent\))/g)].map((m) => m[1]);

const accents = ["iris", "ocean", "emerald", "amber", "rose"];
const themes = ["light", "dark"];
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto((process.env.BASE_URL ?? "http://localhost:3100") + "/dashboard");
await page.locator("h1:visible").first().waitFor();
await page.evaluate(readFileSync(join(root, "tools/extract.js"), "utf8"));
await page.evaluate(() => window.__extract());
const modes = {};
for (const accent of accents)
  for (const theme of themes)
    modes[`${accent}-${theme}`] = await page.evaluate(
      ([accent, theme, names]) => {
        const html = document.documentElement;
        html.classList.toggle("dark", theme === "dark");
        html.dataset.accent = accent;
        const probe = document.createElement("i");
        probe.style.transition = "none";
        document.body.append(probe);
        const out = {};
        for (const name of names) {
          probe.style.color = `var(--${name})`;
          out[name] = window.__color(getComputedStyle(probe).color);
        }
        probe.remove();
        return out;
      },
      [accent, theme, names],
    );
await browser.close();

const px = (rem) => (/rem$/.test(rem) ? parseFloat(rem) * 16 : parseFloat(rem));
const type = Object.fromEntries(
  ["xs", "sm", "base", "md", "lg", "xl", "2xl", "3xl"].map((k) => [
    k,
    {
      size: px(source(css, `text-${k}`)),
      lineHeight: px(source(css, `text-${k}--line-height`)),
      letterSpacing: source(css, `text-${k}--letter-spacing`) ?? "0",
    },
  ]),
);
const radius = Object.fromEntries(
  ["sm", "md", "lg"].map((k) => [k, px(source(css, `radius-${k}`))]),
);
const spacing = Object.fromEntries([1, 2, 3, 4, 5, 6, 8, 10, 12, 16].map((n) => [n, n * 4]));
const motion = Object.fromEntries(
  ["fast", "base", "slow"].map((k) => [k, source(css, `duration-${k}`)]),
);
const shadow = Object.fromEntries(
  themes.map((t) => [
    t,
    Object.fromEntries(
      ["sm", "md", "lg"].map((k) => [k, source(t === "dark" ? dark : light, `elevation-${k}`)]),
    ),
  ]),
);

const group = (n) =>
  /^(background|surface|overlay)/.test(n)
    ? "surface"
    : /^fg/.test(n)
      ? "text"
      : /^(border|ring)/.test(n)
        ? "line"
        : n.split("-")[0];
const color = (hex) => ({
  colorSpace: "srgb",
  components: [1, 3, 5].map(
    (i) => Math.round((parseInt(hex.slice(i, i + 2), 16) / 255) * 10000) / 10000,
  ),
  alpha: hex.length === 9 ? Math.round((parseInt(hex.slice(7), 16) / 255) * 100) / 100 : 1,
  hex: hex.slice(0, 7),
});
const oklch = (name, theme) => source(theme === "dark" ? dark : light, name) ?? source(light, name);
const colors = (mode) => {
  const out = { $type: "color" };
  for (const name of names)
    (out[group(name)] ??= {})[name] = {
      $value: color(modes[mode][name]),
      $description: `CSS --${name}: ${oklch(name, mode.split("-")[1])}`,
    };
  return out;
};
const dimension = (value) => ({ $type: "dimension", $value: { value, unit: "px" } });
const shared = {
  spacing: Object.fromEntries(Object.entries(spacing).map(([k, v]) => [k, dimension(v)])),
  radius: Object.fromEntries(Object.entries(radius).map(([k, v]) => [k, dimension(v)])),
  typography: Object.fromEntries(
    Object.entries(type).map(([k, v]) => [
      k,
      {
        $type: "typography",
        $value: {
          fontFamily: "Geist",
          fontSize: { value: v.size, unit: "px" },
          lineHeight: v.lineHeight / v.size,
          letterSpacing: { value: (parseFloat(v.letterSpacing) || 0) * v.size, unit: "px" },
          fontWeight: 400,
        },
      },
    ]),
  ),
  duration: Object.fromEntries(
    Object.entries(motion).map(([k, v]) => [
      k,
      { $type: "duration", $value: { value: parseFloat(v), unit: "ms" } },
    ]),
  ),
  easing: { out: { $type: "cubicBezier", $value: [0.16, 1, 0.3, 1] } },
};

const write = (path, data) => {
  mkdirSync(dirname(join(root, "tokens", path)), { recursive: true });
  writeFileSync(join(root, "tokens", path), JSON.stringify(data, null, 2) + "\n");
};
write("tokens.dtcg.json", {
  color: Object.fromEntries(Object.keys(modes).map((m) => [m, colors(m)])),
  ...shared,
});
for (const mode of Object.keys(modes)) write(`modes/${mode}.tokens.json`, colors(mode));
const label = (m) =>
  m
    .split("-")
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(" ");
write("figma-variables.json", {
  collections: [
    {
      name: "Color",
      modes: Object.keys(modes).map(label),
      variables: names.map((name) => ({
        name: `${group(name)}/${name}`,
        type: "COLOR",
        valuesByMode: Object.fromEntries(Object.keys(modes).map((m) => [label(m), modes[m][name]])),
        source: { light: oklch(name, "light"), dark: oklch(name, "dark") },
      })),
    },
    {
      name: "Spacing",
      modes: ["Value"],
      variables: Object.entries(spacing).map(([k, v]) => ({
        name: `spacing/${k}`,
        type: "FLOAT",
        valuesByMode: { Value: v },
      })),
    },
    {
      name: "Radius",
      modes: ["Value"],
      variables: Object.entries(radius).map(([k, v]) => ({
        name: `radius/${k}`,
        type: "FLOAT",
        valuesByMode: { Value: v },
      })),
    },
  ],
  textStyles: type,
  effectStyles: shadow,
  motion: { ...motion, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
});
writeFileSync(
  join(root, "tools/.scenes/_tokens.json"),
  JSON.stringify({
    modes,
    type,
    radius,
    spacing,
    names,
    groups: Object.fromEntries(names.map((n) => [n, group(n)])),
    oklch: Object.fromEntries(names.map((n) => [n, [oklch(n, "light"), oklch(n, "dark")]])),
  }),
);
copyFileSync(cssPath, join(root, "tokens/tokens.css"));
console.log(
  names.length,
  "colors in",
  Object.keys(modes).length,
  "modes",
  JSON.stringify(type.lg),
  JSON.stringify(radius),
);
