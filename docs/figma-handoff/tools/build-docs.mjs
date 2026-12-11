/* Writes foundations.md and screens.md from the tokens and captures. */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as prettier from "prettier";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const variables = JSON.parse(readFileSync(join(root, "tokens/figma-variables.json"), "utf8"));
const color = variables.collections.find(({ name }) => name === "Color").variables;
const size = (name) => variables.collections.find((c) => c.name === name).variables;
const table = (head, rows) =>
  [head, head.map(() => "---"), ...rows].map((row) => `| ${row.join(" | ")} |`).join("\n");
const code = (text) => `\`${text}\``;
const short = (variable) => variable.name.split("/")[1];
const accents = ["Iris", "Ocean", "Emerald", "Amber", "Rose"];
const changes = color.filter(
  (v) => new Set(accents.map((a) => v.valuesByMode[`${a} Light`])).size > 1,
);

const foundations = `# Foundations

Nexora Iris: warm paper and cool ink by day, blue graphite by night, and one confident accent.

Made by \`tools/build-docs.mjs\` from the app's own tokens. Hex values are rounded from OKLCH, which
is what the app uses.

## Colors

Names say what a color is for. \`x\` is a solid fill, \`x-soft\` a tinted surface, and \`x-fg\` text on
either. \`fg-on-x\` is text on the solid fill.

${table(
  ["Token", "Light", "Dark", "Light, OKLCH", "Dark, OKLCH"],
  color.map((v) => [
    code(short(v)),
    code(v.valuesByMode["Iris Light"]),
    code(v.valuesByMode["Iris Dark"]),
    code(v.source.light),
    code(v.source.dark),
  ]),
)}

## Accents

Only these change. An accent is little more than a hue, so the rest follows.

${["Light", "Dark"]
  .map(
    (theme) =>
      `### ${theme}\n\n${table(
        ["Token", ...accents],
        changes.map((v) => [
          code(short(v)),
          ...accents.map((a) => code(v.valuesByMode[`${a} ${theme}`])),
        ]),
      )}`,
  )
  .join("\n\n")}

## Type

Geist for reading. Geist Mono for IDs and dates. Weights are 400, 500, and 600.

${table(
  ["Name", "Size", "Line height", "Letter spacing"],
  Object.entries(variables.textStyles).map(([name, t]) => [
    code(name),
    `${t.size}px`,
    `${t.lineHeight}px`,
    t.letterSpacing,
  ]),
)}

Body text is \`base\`. Page titles are \`xl\`, card titles \`md\`, and labels \`sm\` or \`xs\`.

## Spacing

Multiples of 4px: ${size("Spacing")
  .map((v) => v.valuesByMode.Value)
  .join(", ")}.

Cards have 20px of padding and tables 48px rows. In the compact density those become 14px and 38px.

## Radius

${table(
  ["Name", "Size", "For"],
  size("Radius").map((v) => [
    code(short(v)),
    `${v.valuesByMode.Value}px`,
    { sm: "Buttons and fields", md: "Cards and menus", lg: "Dialogs" }[short(v)],
  ]),
)}

Badges, avatars, and switches are fully round.

## Shadows

${table(
  ["Name", "Light", "Dark"],
  Object.keys(variables.effectStyles.light).map((name) => [
    code(name),
    code(variables.effectStyles.light[name]),
    code(variables.effectStyles.dark[name]),
  ]),
)}

In the dark theme, raised surfaces also have a faint light edge along the top.

## Focus

A 2px \`ring\` outline, 2px away. The gap shows the surface below, so it reads on any color.

## Motion

${table(
  ["Name", "Time", "For"],
  [
    ["fast", variables.motion.fast, "Hover, press, and closing"],
    ["base", variables.motion.base, "Menus and dialogs opening"],
    ["slow", variables.motion.slow, "Sheets and progress"],
  ].map(([name, time, use]) => [code(name), time, use]),
)}

Everything eases out with \`${variables.motion.easing}\`. Motion stops when the device asks for less,
or when it is switched off in settings.
`;

const titles = {
  "01-landing": "Landing page",
  "02-dashboard": "Dashboard",
  "03-projects": "Projects",
  "04-project-details": "Project details",
  "05-kanban-board": "Kanban board",
  "06-new-task-dialog": "New task dialog",
  "06-task-details": "Task details",
  "07-calendar": "Calendar",
  "08-team": "Team",
  "08-team-member": "Team member",
  "09-notifications": "Notifications",
  "10-settings-appearance": "Settings: appearance",
  "10-settings-profile": "Settings: profile",
};
const cell = (dir, file) => {
  const links = [];
  if (existsSync(join(root, `screenshots/${dir}/${file}.png`)))
    links.push(`[PNG](screenshots/${dir}/${file}.png)`);
  if (existsSync(join(root, `svg/${dir}/${file}.svg`))) links.push(`[SVG](svg/${dir}/${file}.svg)`);
  return links.join(" ");
};
const widths = [1440, 768, 375];
const screens = `# Screens

Made by \`tools/build-docs.mjs\`. PNGs are for reference; SVGs can be dragged into Figma and edited.

${["light", "dark"]
  .map(
    (theme) =>
      `## ${theme[0].toUpperCase() + theme.slice(1)}\n\n${table(
        ["Screen", "Desktop, 1440px", "Tablet, 768px", "Phone, 375px"],
        readdirSync(join(root, "screenshots"))
          .filter((dir) => titles[dir])
          .map((dir) => [titles[dir], ...widths.map((w) => cell(dir, `${w}-${theme}`))]),
      )}`,
  )
  .join("\n\n")}

## Accents

The dashboard at 1440px. Iris is above.

${table(
  ["Accent", "Light", "Dark"],
  accents
    .slice(1)
    .map((a) => [
      a,
      cell("accents", `${a.toLowerCase()}-light`),
      cell("accents", `${a.toLowerCase()}-dark`),
    ]),
)}

## UI kit

${table(["Light", "Dark"], [[cell("components", "ui-kit-light"), cell("components", "ui-kit-dark")]])}
`;

for (const [file, text] of Object.entries({ "foundations.md": foundations, "screens.md": screens }))
  writeFileSync(
    join(root, file),
    await prettier.format(text, { parser: "markdown", printWidth: 100 }),
  );
console.log("wrote foundations.md and screens.md");
