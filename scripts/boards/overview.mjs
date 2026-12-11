/*
 * Makes the overviews of every page in public/portfolio/nexora/figma-boards/overview.
 * Usage: the same as build.mjs. Add --layout to reuse the last pictures.
 */
import { copyFileSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "@playwright/test";
import { capture } from "./capture.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "../..");
const work = join(here, ".captures/overview");
const out = join(root, "public/portfolio/nexora/figma-boards/overview");
const base = process.env.BASE_URL ?? "http://localhost:3100";

const pages = [
  ["landing", "Landing", "/"],
  ["dashboard", "Dashboard", "/dashboard"],
  ["projects", "Projects", "/projects"],
  ["project-details", "Project details", "/projects/chk"],
  ["board", "Board", "/board"],
  ["tasks", "Tasks", "/tasks"],
  ["calendar", "Calendar", "/calendar"],
  ["team", "Team", "/team"],
  ["notifications", "Notifications", "/notifications"],
  ["settings", "Settings", "/settings"],
  ["search", "Search", "/search?q=checkout"],
  ["not-found", "Not found", "/404"],
].map(([id, title, path], i) => {
  const number = String(i + 1).padStart(2, "0");
  return { number, title, path, file: `${number}-${id}` };
});
const sizes = {
  desktop: { label: "Desktop", width: 1440, height: 900, card: 220, columns: 5 },
  tablet: { label: "Tablet", width: 768, height: 1024, card: 220, columns: 5 },
  mobile: { label: "Mobile", width: 375, height: 812, card: 184, columns: 5 },
};

const browser = await chromium.launch();
const index = join(work, "shots.json");
if (!process.argv.includes("--layout")) {
  const shots = {};
  const queue = Object.keys(sizes).flatMap((size) =>
    ["light", "dark"].flatMap((theme) => pages.map((page) => ({ size, theme, page }))),
  );
  await Promise.all(
    Array.from({ length: 6 }, async () => {
      for (let next; (next = queue.shift());) {
        const { size, theme, page } = next;
        const { width, height } = sizes[size];
        const name = `${size}-${theme}/${page.file}`;
        mkdirSync(join(work, `${size}-${theme}`), { recursive: true });
        const spec = { width, height, theme, path: page.path, tall: true };
        const { w, h } = await capture(browser, base, name, spec, join(work, `${name}.png`));
        shots[name] = { w, h };
      }
    }),
  );
  writeFileSync(index, JSON.stringify(shots));
}
const shots = JSON.parse(readFileSync(index, "utf8"));

const font = (path) => pathToFileURL(join(root, "node_modules/geist/dist/fonts", path)).href;
const css = `
@font-face { font-family: Geist; src: url(${font("geist-sans/Geist-Variable.woff2")}); font-weight: 100 900 }
@font-face { font-family: "Geist Mono"; src: url(${font("geist-mono/GeistMono-Variable.woff2")}); font-weight: 100 900 }
* { box-sizing: border-box; margin: 0 }
body { background: #f5f4f0; color: #171a26; font: 400 14px/1.5 Geist; -webkit-font-smoothing: antialiased }
img { display: block; width: 100% }
.brand { font-weight: 600; letter-spacing: .32em }
.meta { color: #636571; letter-spacing: .14em }

.strip { width: max-content; padding: 72px 64px }
.strip header { display: flex; align-items: baseline; padding-bottom: 28px; border-bottom: 1px solid #d6d4cd }
.strip .brand { font-size: 18px }
.strip h1 { margin-left: 28px; font-size: 48px; line-height: 1; font-weight: 600; letter-spacing: -.04em }
.strip .meta { margin-left: auto; padding-left: 48px; font-size: 13px }
.strip main { display: flex; align-items: flex-start; gap: 24px; margin-top: 40px }
.card { flex: none; padding: 8px; border: 1px solid #dfddd6; border-radius: 10px; background: #fff; box-shadow: 0 12px 32px -16px #1b1d4a2e }
.card img { border-radius: 5px; box-shadow: 0 0 0 1px #171a2612 }
.card p { display: flex; justify-content: space-between; padding: 10px 4px 2px; font-size: 13px; white-space: nowrap }
.card b { font-weight: 600 }
.card span { color: #636571 }

.sheet { width: 1540px; padding: 80px 64px 64px }
.sheet header { display: grid; grid-template-columns: 1fr auto; align-items: end; padding-bottom: 36px }
.sheet .brand { font-size: 14px }
.sheet h1 { margin: 20px 0 18px -3px; font-size: 76px; line-height: 1; font-weight: 600; letter-spacing: -.045em }
.sheet header p { max-width: 620px; font-size: 16px; line-height: 1.55; color: #4f525f }
dl { display: flex; gap: 56px }
dt { font-size: 11px; letter-spacing: .14em; color: #636571 }
dd { margin-top: 4px; font-size: 22px; font-weight: 500; letter-spacing: -.02em; white-space: nowrap }
nav { display: flex; justify-content: space-between; padding: 18px 0; border: solid #d6d4cd; border-width: 1px 0; font-size: 13px; font-weight: 500 }
nav i { margin-right: 7px; font-style: normal; color: #5252d8 }
.grid { display: grid; gap: 28px; align-items: start; margin-top: 40px }
.grid > div { display: grid; grid-template-columns: minmax(0, 1fr); gap: 44px }
.item p { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; white-space: nowrap }
.item .head { margin-bottom: 10px; font-size: 15px; font-weight: 600 }
.item .head i { margin-right: 8px; font-style: normal; color: #5252d8 }
.item .head code { font: 400 11px "Geist Mono"; color: #636571 }
.item img { border-radius: 8px; box-shadow: 0 0 0 1px #171a261f, 0 16px 40px -20px #1b1d4a40 }
.item .foot { margin-top: 10px; font-size: 10.5px; color: #636571 }
.sheet footer { display: flex; justify-content: space-between; margin-top: 64px; padding-top: 22px; border-top: 1px solid #d6d4cd; font-size: 13px; color: #636571 }
`;

const image = (name) => `<img src="${name}.png" alt="">`;

function strip(size, theme) {
  const { label, width, card } = sizes[size];
  const cards = pages.map(
    ({ number, title, file }) =>
      `<div class="card" style="width:${card}px">${image(`${size}-${theme}/${file}`)}<p><b>${number} ${title}</b><span>${label}</span></p></div>`,
  );
  return `<div class="strip"><header><span class="brand">NEXORA</span><h1>${label} overview</h1><span class="meta">FULL PAGES · ${width}PX VIEWPORT · PRODUCTION BUILD</span></header><main>${cards.join("")}</main></div>`;
}

function sheet(size) {
  const { label, width, columns } = sizes[size];
  const stacks = Array.from({ length: columns }, () => ({ height: 0, items: [] }));
  for (const { number, title, path, file } of pages) {
    const { w, h } = shots[`${size}-light/${file}`];
    const stack = stacks.reduce((a, b) => (b.height < a.height ? b : a));
    // The picture, and the same text around every one.
    stack.height += h / w + 0.4;
    const route = path === "/404" ? "any other" : path.split("?")[0];
    stack.items.push(
      `<div class="item"><p class="head"><span><i>${number}</i>${title}</span><code>${route}</code></p>${image(`${size}-light/${file}`)}<p class="foot"><span>${size}/${file}.png</span><span>${w} × ${h} @2x</span></p></div>`,
    );
  }
  const stat = (name, value) => `<div><dt>${name}</dt><dd>${value}</dd></div>`;
  return `<div class="sheet"><header><div><div class="brand">NEXORA</div><h1>${label} overview</h1><p>Every page of the NEXORA workspace as a full-length capture from the production build. Pages 01 to ${String(columns).padStart(2, "0")} run across the top, and the rest continue beneath them.</p></div><dl>${stat("PAGES", pages.length)}${stat("VIEWPORT", `${width} px`)}${stat("CAPTURE", "Full page")}</dl></header><nav>${pages.map(({ number, title }) => `<span><i>${number}</i>${title}</span>`).join("")}</nav><div class="grid" style="grid-template-columns:repeat(${columns},minmax(0,1fr))">${stacks.map(({ items }) => `<div>${items.join("")}</div>`).join("")}</div><footer><span>NEXORA · project management platform · portfolio demonstration</span><span>Source: production build · screenshots unaltered, aspect ratios preserved</span></footer></div>`;
}

const boards = [
  ["nexora-desktop-overview", strip("desktop", "light"), 2],
  ["nexora-desktop-overview-dark", strip("desktop", "dark"), 2],
  ["nexora-tablet-overview", strip("tablet", "light"), 2],
  ["nexora-mobile-overview", strip("mobile", "light"), 2],
  ["nexora-mobile-overview-dark", strip("mobile", "dark"), 2],
  ["nexora-desktop-overview-hd", sheet("desktop"), 3],
  ["nexora-mobile-overview-hd", sheet("mobile"), 2],
];
mkdirSync(out, { recursive: true });
for (const size of ["desktop", "mobile"]) {
  mkdirSync(join(out, size), { recursive: true });
  for (const { file } of pages)
    copyFileSync(join(work, `${size}-light`, `${file}.png`), join(out, size, `${file}.png`));
}
for (const [name, body, scale] of boards) {
  const page = await browser.newPage({
    viewport: { width: 1540, height: 1000 },
    deviceScaleFactor: scale,
  });
  const file = join(work, "overview.html");
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><style>${css}</style>${body}`);
  await page.goto(pathToFileURL(file).href);
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((picture) => picture.decode()));
  });
  const { width, height } = await page.locator("body > div").boundingBox();
  await page.setViewportSize({ width: Math.ceil(width), height: Math.round(height) });
  const path = join(out, `${name}.png`);
  await page.screenshot({ path, fullPage: true });
  const bytes = statSync(path).size;
  console.log(
    `| ${name}.png | ${Math.ceil(width) * scale} x ${Math.round(height * scale)} | ${(bytes / 1e6).toFixed(1)} MB |`,
  );
  await page.close();
}
await browser.close();
