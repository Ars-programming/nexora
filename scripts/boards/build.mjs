/*
 * Makes the portfolio boards in public/portfolio/nexora/figma-boards from the running app.
 * Usage: npm run build && npx next start -p 3100, then in another terminal: npm run boards
 * Add --layout to reuse the last pictures, and a name to make only some boards.
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { boards } from "./boards.mjs";
import { capture } from "./capture.mjs";
import { captures } from "./captures.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const work = join(here, ".captures");
const out = join(root, "public/portfolio/nexora/figma-boards");
const base = process.env.BASE_URL ?? "http://localhost:3100";
const args = process.argv.slice(2);
const only = args.find((arg) => !arg.startsWith("--"));
mkdirSync(work, { recursive: true });
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const index = join(work, "shots.json");
if (!args.includes("--layout")) {
  const shots = {};
  const queue = Object.entries(captures);
  await Promise.all(
    Array.from({ length: 4 }, async () => {
      for (let next; (next = queue.shift());) {
        const [name, spec] = next;
        shots[name] = await capture(browser, base, name, spec, join(work, `${name}.png`)).catch(
          (error) => {
            throw new Error(`${name}: ${error.message}`);
          },
        );
      }
    }),
  );
  writeFileSync(index, JSON.stringify(shots));
}
const shots = JSON.parse(readFileSync(index, "utf8"));
const tokens = JSON.parse(
  readFileSync(join(root, "docs/figma-handoff/tokens/figma-variables.json"), "utf8"),
);

const font = (path) => pathToFileURL(join(root, "node_modules/geist/dist/fonts", path)).href;
const css = `
@font-face { font-family: Geist; src: url(${font("geist-sans/Geist-Variable.woff2")}); font-weight: 100 900 }
@font-face { font-family: "Geist Mono"; src: url(${font("geist-mono/GeistMono-Variable.woff2")}); font-weight: 100 900 }
${readFileSync(join(here, "board.css"), "utf8")}`;

const all = boards(shots, tokens);
const page = await browser.newPage({
  viewport: { width: 1440, height: 1800 },
  deviceScaleFactor: 2,
});
for (const [i, board] of all.entries()) {
  if (only && !board.file.includes(only)) continue;
  const number = (n) => String(n).padStart(2, "0");
  const html = `<!doctype html><meta charset="utf-8"><style>${css}</style>
<header><div class="top"><span class="logo"><svg viewBox="0 0 32 32" width="28" fill="none"><rect width="32" height="32" rx="9" fill="#5252d8"/><path d="M10 22V10l12 12V10" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>NEXORA</span><code>${number(i + 1)} / ${number(all.length)}</code></div><div class="intro"><h1>${board.title}</h1><p>${board.text}</p></div></header>
<main>${board.body.join("")}</main>
<footer><span>NEXORA, a portfolio project</span><span>Pictures of the working app. The people and companies in it are made up.</span></footer>`;
  const file = join(work, "board.html");
  writeFileSync(file, html);
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((image) => image.decode()));
  });
  const path = join(out, `${board.file}.png`);
  await page.screenshot({ path, fullPage: true });
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  console.log(
    `${board.file}.png  2880 x ${height * 2}  ${(statSync(path).size / 1e6).toFixed(1)} MB`,
  );
}
await browser.close();
