/*
 * Captures the running app: a PNG, an SVG with editable text, and a tree of layers for the Figma plugin.
 * Usage: npm run build && npx next start -p 3100, then: node docs/figma-handoff/tools/capture.mjs
 */
import { chromium } from "@playwright/test";
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const base = process.env.BASE_URL ?? "http://localhost:3100";
const only = process.argv[2];
const now = new Date("2026-12-11T10:00:00");

const screens = [
  ["01-landing", "/"],
  ["02-dashboard", "/dashboard"],
  ["03-projects", "/projects"],
  ["04-project-details", "/projects/chk"],
  ["05-kanban-board", "/board"],
  ["06-task-details", "/board?task=CHK-14"],
  ["06-new-task-dialog", "/board", (page) => page.keyboard.press("c")],
  ["07-calendar", "/calendar"],
  ["08-team", "/team"],
  ["08-team-member", "/team/member-priya"],
  ["09-notifications", "/notifications"],
  ["10-settings-profile", "/settings"],
  ["10-settings-appearance", "/settings/appearance"],
];
const heights = { 1440: 900, 768: 1024, 375: 812 };
const accents = ["iris", "ocean", "emerald", "amber", "rose"];

const jobs = [];
for (const [name, path, act] of screens)
  for (const width of [1440, 768, 375])
    for (const theme of ["light", "dark"])
      jobs.push({ dir: name, file: `${width}-${theme}`, path, act, width, theme, accent: "iris" });
for (const accent of accents.slice(1))
  for (const theme of ["light", "dark"])
    jobs.push({
      dir: "accents",
      file: `${accent}-${theme}`,
      path: "/dashboard",
      width: 1440,
      theme,
      accent,
    });
for (const theme of ["light", "dark"])
  jobs.push({
    dir: "components",
    file: `ui-kit-${theme}`,
    path: "/dev/ui",
    width: 1440,
    theme,
    accent: "iris",
    noScene: true,
  });

const escape = (s) =>
  s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const split = (c) => [
  c.slice(0, 7),
  c.length === 9 ? Math.round((parseInt(c.slice(7), 16) / 255) * 100) / 100 : 1,
];

export function toSvg(scene, imageData) {
  let id = 0;
  const defs = [];
  const rect = (n, attrs, inset = 0) => {
    const r = n.rad ? Math.max(...n.rad) : 0;
    return `<rect x="${n.x + inset}" y="${n.y + inset}" width="${Math.max(n.w - inset * 2, 0)}" height="${Math.max(n.h - inset * 2, 0)}"${r ? ` rx="${Math.max(r - inset, 0)}"` : ""}${attrs}/>`;
  };
  const paint = (attr, c) => {
    const [hex, a] = split(c);
    return ` ${attr}="${hex}"${a < 1 ? ` ${attr}-opacity="${a}"` : ""}`;
  };
  function draw(n) {
    if (n.k === "t") {
      const deco = n.d ? ` text-decoration="${n.d === "s" ? "line-through" : "underline"}"` : "";
      return n.L.map(
        (l) =>
          `<text x="${l.x}" y="${l.b}" font-family="${n.f}" font-size="${n.z}" font-weight="${n.wt}"${n.ls ? ` letter-spacing="${n.ls}"` : ""}${paint("fill", n.c)}${deco} xml:space="preserve">${escape(l.q ?? l.t)}</text>`,
      ).join("");
    }
    if (n.k === "s") {
      const own = id++;
      const inner = n.s
        .replace(/\bid="([^"]+)"/g, `id="$1-${own}"`)
        .replace(/url\(#([^)]+)\)/g, `url(#$1-${own})`);
      return inner.replace("<svg", `<svg x="${n.x}" y="${n.y}"`);
    }
    if (n.k === "i")
      return `<image x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" href="${imageData[n.img] ?? ""}"/>`;
    let out = "";
    const outer = (n.sh ?? []).filter((s) => !s.i);
    for (const s of outer.filter((s) => !s.b && s.s))
      out += rect(
        {
          ...n,
          x: n.x - s.s,
          y: n.y - s.s,
          w: n.w + s.s * 2,
          h: n.h + s.s * 2,
          rad: n.rad && n.rad.map((v) => v + s.s),
        },
        paint("fill", s.c),
      );
    const soft = outer.filter((s) => s.b >= 1);
    if (soft.length && n.bg) {
      const f = `sh${id++}`;
      const s = soft[0];
      const [hex, a] = split(s.c);
      defs.push(
        `<filter id="${f}" color-interpolation-filters="sRGB" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="${s.x}" dy="${s.y}" stdDeviation="${s.b / 2}" flood-color="${hex}" flood-opacity="${a}"/></filter>`,
      );
      out += rect(n, paint("fill", n.bg) + ` filter="url(#${f})"`);
    } else if (n.bg) out += rect(n, paint("fill", n.bg));
    if (n.glow) {
      const g = `gl${id++}`;
      const c = split(n.glow)[0];
      defs.push(
        `<radialGradient id="${g}" cx="0.5" cy="0.4" r="0.6"><stop offset="0" stop-color="${c}" stop-opacity="0.18"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`,
      );
      out += rect(n, ` fill="url(#${g})"`);
    }
    let body = n.ch.map(draw).join("");
    if (n.clip && body) {
      const c = `cl${id++}`;
      defs.push(`<clipPath id="${c}">${rect(n, "")}</clipPath>`);
      body = `<g clip-path="url(#${c})">${body}</g>`;
    }
    out += body;
    if (n.bw) {
      const [t, r, b, l] = n.bw;
      if (t === r && r === b && b === l)
        out += rect(
          n,
          ` fill="none"${paint("stroke", n.bc)} stroke-width="${t}"${n.dash ? ' stroke-dasharray="4 3"' : ""}`,
          t / 2,
        );
      else {
        const bar = (x, y, w, h) =>
          `<rect x="${x}" y="${y}" width="${w}" height="${h}"${paint("fill", n.bc)}/>`;
        if (t) out += bar(n.x, n.y, n.w, t);
        if (b) out += bar(n.x, n.y + n.h - b, n.w, b);
        if (l) out += bar(n.x, n.y, l, n.h);
        if (r) out += bar(n.x + n.w - r, n.y, r, n.h);
      }
    }
    return `<g id="${escape(n.n)}-${id++}"${n.o ? ` opacity="${n.o}"` : ""}>${out}</g>`;
  }
  const body = scene.ch.map(draw).join("\n");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${scene.w}" height="${scene.h}" viewBox="0 0 ${scene.w} ${scene.h}" fill="none"><defs>${defs.join("")}</defs><rect width="${scene.w}" height="${scene.h}" fill="${scene.bg}"/>${body}</svg>\n`;
}

const extractor = readFileSync(join(root, "tools/extract.js"), "utf8");
const browser = await chromium.launch();

async function run(job) {
  const height = heights[job.width];
  const context = await browser.newContext({
    viewport: { width: job.width, height },
    colorScheme: job.theme,
    reducedMotion: job.noScene ? "no-preference" : "reduce",
    hasTouch: job.width < 1440,
    locale: "en-US",
  });
  await context.addInitScript(
    ([accent, noScene]) =>
      localStorage.setItem(
        "nexora:preferences",
        JSON.stringify({
          state: { accent, networkSpeed: "instant", reduceMotion: !noScene },
          version: 1,
        }),
      ),
    [job.accent, Boolean(job.noScene)],
  );
  const page = await context.newPage();
  await page.clock.setFixedTime(now);
  await page.goto(base + job.path);
  await page.locator("h1:visible").first().waitFor();
  await page.getByText("Loading the page").first().waitFor({ state: "detached" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1800);
  // As tall as its content, so the sidebar and bottom bar sit where they would on a tall screen.
  const tall = await page.evaluate(() => document.documentElement.scrollHeight);
  if (tall > height) {
    await page.setViewportSize({ width: job.width, height: tall });
    await page.waitForTimeout(800);
  }
  if (job.act) {
    await job.act(page);
    await page.waitForTimeout(900);
  }
  await page.evaluate(() => document.activeElement?.blur());
  await page.mouse.move(0, 0);
  for (const kind of ["screenshots", "svg"])
    mkdirSync(join(root, kind, job.dir), { recursive: true });
  await page.evaluate(extractor);
  const scene = job.noScene ? null : await page.evaluate(() => window.__extract());
  await page.screenshot({
    path: join(root, "screenshots", job.dir, `${job.file}.png`),
    animations: "disabled",
  });
  if (scene) {
    const images = [];
    for (let i = 0; i < scene.images; i++) {
      const el = page.locator(`[data-handoff-img="${i}"]`);
      const box = await el.boundingBox();
      images.push(
        box
          ? "data:image/jpeg;base64," +
              (await el.screenshot({ type: "jpeg", quality: 82 })).toString("base64")
          : null,
      );
    }
    if (scene.pseudo.length)
      console.log("  unread pseudo-elements", job.dir, job.file, scene.pseudo.slice(0, 2));
    writeFileSync(join(root, "svg", job.dir, `${job.file}.svg`), toSvg(scene, images));
    writeFileSync(
      join(root, "tools/.scenes", `${job.dir}__${job.file}.json`),
      JSON.stringify({ ...job, act: undefined, scene, images }),
    );
  }
  await context.close();
}

if (!only) rmSync(join(root, "tools/.scenes"), { recursive: true, force: true });
mkdirSync(join(root, "tools/.scenes"), { recursive: true });
const queue = jobs.filter((job) => !only || `${job.dir}/${job.file}`.includes(only));
const total = queue.length;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    for (let job; (job = queue.shift());) {
      await run(job).catch((error) => {
        console.log("FAILED", job.dir, job.file, error.message.slice(0, 300));
        process.exitCode = 1;
      });
    }
  }),
);
console.log("captured", total);
await browser.close();
