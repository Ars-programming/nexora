/* The pictures of the running app that the boards are made from. */

const layout = (b) => `${b.cols} columns, ${b.gap}px apart`;
const main = (page) => page.locator("main");

/** A spec to point out. Labels are measured in the page, so they can't be wrong. */
const mark = (find, label, at = "tl", out = 0) => ({ find, label, at, out });
const sidebar = mark(
  (page) => page.locator('[class*="group/sidebar"]'),
  (b) => `Sidebar ${b.w}px`,
  "bl",
);
const topbar = mark(
  (page) => page.locator("header").filter({ visible: true }).first(),
  (b) => `Top bar ${b.h}px`,
  "bl",
);

const dragCard = async (page) => {
  const card = page.locator("#column-todo article").first();
  const target = page.locator("#column-in_progress, #column-in-progress").first();
  const from = await card.boundingBox();
  const to = await target.boundingBox();
  await page.mouse.move(from.x + 40, from.y + 30);
  await page.mouse.down();
  await page.mouse.move(to.x + 60, to.y + 210, { steps: 20 });
};

const desktop = { width: 1440, height: 900 };
const tablet = { width: 768, height: 1024 };
const phone = { width: 375, height: 812 };
const tall = true;

export const captures = {
  landing: {
    ...desktop,
    path: "/",
    tall,
    marks: [
      mark(
        (p) => p.locator("h1"),
        (b) => `${b.size}px, weight ${b.weight}`,
        "tr",
        10,
      ),
      mark(
        (p) => p.getByRole("link", { name: "Open the workspace" }),
        (b) => `${b.h}px tall, radius ${b.radius}`,
        "r",
      ),
      mark((p) => p.locator("main ul, section ul").first(), layout, "tr", 14),
    ],
  },
  "landing-dark": { ...desktop, path: "/", theme: "dark" },
  "landing-tablet": { ...tablet, path: "/", tall },
  "landing-phone": { ...phone, path: "/", tall },

  dashboard: {
    ...desktop,
    path: "/dashboard",
    tall,
    marks: [
      sidebar,
      topbar,
      mark((p) => main(p).locator("ul").first(), layout, "tr"),
      mark(
        (p) => main(p).locator("ul").first().locator(":scope > li > *").first(),
        (b) => `Radius ${b.radius}, padding ${b.pad}`,
        "bl",
      ),
    ],
  },
  "dashboard-dark": { ...desktop, path: "/dashboard", theme: "dark" },
  "dashboard-light": { ...desktop, path: "/dashboard" },
  "dashboard-tablet": { ...tablet, path: "/dashboard" },
  "dashboard-phone": { ...phone, path: "/dashboard" },
  ...Object.fromEntries(
    ["iris", "ocean", "emerald", "amber", "rose"].flatMap((accent) =>
      ["light", "dark"].map((theme) => [
        `accent-${accent}-${theme}`,
        { width: 1280, height: 800, path: "/dashboard", accent, theme },
      ]),
    ),
  ),

  projects: {
    ...desktop,
    path: "/projects",
    tall,
    marks: [
      mark((p) => main(p).locator("ul").first(), layout, "tr"),
      mark(
        (p) => main(p).locator("ul").first().locator(":scope > li > *").nth(3),
        (b) => `Radius ${b.radius}, padding ${b.pad}`,
        "bl",
      ),
      mark(
        (p) => main(p).locator("h1"),
        (b) => `${b.size}/${b.lh}, weight ${b.weight}`,
        "r",
        4,
      ),
    ],
  },
  project: {
    ...desktop,
    path: "/projects/chk",
    tall,
    marks: [
      mark(
        (p) => p.getByRole("tablist").first(),
        (b) => `Tabs ${b.h}px`,
        "tr",
      ),
    ],
  },
  "projects-dark": { ...desktop, path: "/projects", theme: "dark" },
  "projects-phone": { ...phone, path: "/projects" },
  "project-phone": { ...phone, path: "/projects/chk" },

  board: {
    ...desktop,
    path: "/board?project=chk",
    act: dragCard,
    marks: [
      mark(
        (p) => p.locator("#column-backlog"),
        (b) => `Column ${b.w}px, radius ${b.radius}`,
        "bl",
      ),
    ],
  },
  "board-dark": { ...desktop, path: "/board?project=chk", theme: "dark" },
  "board-light": { ...desktop, path: "/board?project=chk" },
  "board-phone": { ...phone, path: "/board?project=chk" },
  "board-tablet": { ...tablet, path: "/board?project=chk" },
  drawer: {
    ...desktop,
    path: "/board?task=CHK-14",
    marks: [
      mark(
        (p) => p.getByRole("dialog"),
        (b) => `Sheet ${b.w}px`,
        "l",
      ),
    ],
  },
  "drawer-phone": { ...phone, path: "/board?task=CHK-14" },
  "new-task": {
    ...desktop,
    path: "/board",
    act: (p) => p.keyboard.press("c"),
    marks: [
      mark(
        (p) => p.getByRole("dialog"),
        (b) => `${b.w}px wide, radius ${b.radius}`,
        "tr",
      ),
    ],
  },
  card: {
    ...desktop,
    path: "/board",
    scale: 4,
    clip: (p) => p.locator("article").filter({ hasText: "BIL-10" }),
    pad: 7,
    marks: [
      mark(
        (p) => p.getByText("BIL-10"),
        (b) => `Key: Geist Mono, ${b.size}px`,
      ),
      mark(
        (p) => p.getByRole("heading", { name: "Migrate billing webhooks" }),
        (b) => `Title: ${b.size}/${b.lh}, weight ${b.weight}`,
      ),
      mark(
        (p) => p.locator("article").filter({ hasText: "BIL-10" }).getByText("Backend"),
        (b) => `Label: ${b.size}px, fully round`,
      ),
      mark(
        (p) => p.locator("article").filter({ hasText: "BIL-10" }).locator("div").last(),
        (b) => `Priority, due date, subtasks, and comments: ${b.size}px`,
      ),
      mark(
        (p) => p.locator("article").filter({ hasText: "BIL-10" }).locator('[class*="ml-auto"]'),
        (b) => `Assignee: ${b.w}px`,
      ),
    ],
  },

  calendar: {
    ...desktop,
    path: "/calendar",
    tall,
    marks: [
      mark(
        (p) => main(p).locator("ol:visible").first(),
        (b) => `${b.cols} columns, 1px lines`,
        "br",
      ),
    ],
  },
  "calendar-week": { ...desktop, path: "/calendar?view=week" },
  "calendar-dark": { ...desktop, tall, path: "/calendar", theme: "dark" },
  "calendar-phone": { ...phone, path: "/calendar" },

  team: {
    ...desktop,
    path: "/team",
    tall,
    marks: [mark((p) => main(p).locator("ul").first(), layout, "tr")],
  },
  member: { ...desktop, path: "/team/member-priya" },
  "add-teammate": {
    ...desktop,
    path: "/team",
    act: (p) => p.getByRole("button", { name: "Add teammate" }).first().click(),
    marks: [
      mark(
        (p) => p.getByRole("dialog"),
        (b) => `${b.w}px wide, radius ${b.radius}`,
        "tr",
      ),
    ],
  },
  notifications: {
    ...desktop,
    path: "/notifications",
    marks: [
      mark(
        (p) => main(p).locator(".max-w-3xl").first(),
        (b) => `Up to ${b.w}px`,
        "tr",
      ),
    ],
  },
  "team-phone": { ...phone, path: "/team" },
  "settings-phone": { ...phone, path: "/settings/appearance" },
  "notifications-phone": { ...phone, path: "/notifications" },
};

/** Opens each page and takes its picture, along with where its marks are. */
export async function capture(browser, base, name, spec, file) {
  const { width, height, theme = "light", accent = "iris", marks = [] } = spec;
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: spec.scale ?? 2,
    colorScheme: theme,
    reducedMotion: "reduce",
    hasTouch: width < 1440,
    locale: "en-US",
  });
  await context.addInitScript((accent) => {
    const state = { accent, networkSpeed: "instant", reduceMotion: true };
    localStorage.setItem("nexora:preferences", JSON.stringify({ state, version: 1 }));
  }, accent);
  const page = await context.newPage();
  await page.clock.setFixedTime(new Date("2026-12-11T10:00:00"));
  await page.goto(base + spec.path);
  await page.locator("h1:visible").first().waitFor();
  await page.getByText("Loading the page").first().waitFor({ state: "detached" });
  await page.waitForTimeout(1800);

  let size = { width, height };
  if (spec.tall) {
    size = { width, height: await page.evaluate(() => document.documentElement.scrollHeight) };
    await page.setViewportSize(size);
    await page.waitForTimeout(600);
  }
  if (spec.act) {
    await spec.act(page);
    await page.waitForTimeout(900);
  }

  let clip = { x: 0, y: 0, ...size };
  if (spec.clip) {
    const box = await spec.clip(page).boundingBox();
    const pad = spec.pad ?? 0;
    clip = {
      x: box.x - pad,
      y: box.y - pad,
      width: box.width + pad * 2,
      height: box.height + pad * 2,
    };
  }
  const found = [];
  for (const { find, label, at, out } of marks) {
    const b = await find(page)
      .first()
      .evaluate((el) => {
        const r = el.getBoundingClientRect();
        const cs = getComputedStyle(el);
        const round = (v) => Math.round(parseFloat(v)) || 0;
        // A card's padding can be on the part inside it.
        let pad = round(cs.paddingLeft);
        if (!pad && el.firstElementChild)
          pad = round(getComputedStyle(el.firstElementChild).paddingLeft);
        return {
          x: r.x,
          y: r.y,
          w: Math.round(r.width),
          // A line along the bottom isn't part of a bar's height.
          h: Math.round(
            r.height -
              (cs.borderTopStyle === "none" || !parseFloat(cs.borderTopWidth)
                ? parseFloat(cs.borderBottomWidth)
                : 0),
          ),
          cols: cs.gridTemplateColumns.split(" ").length,
          gap: round(cs.columnGap),
          size: round(cs.fontSize),
          lh: round(cs.lineHeight),
          weight: cs.fontWeight,
          radius: round(cs.borderTopLeftRadius),
          pad,
        };
      });
    found.push({ x: b.x - clip.x, y: b.y - clip.y, w: b.w, h: b.h, text: label(b), at, out });
  }
  await page.screenshot({ path: file, clip, animations: "disabled" });
  await context.close();
  return { name, w: clip.width, h: clip.height, marks: found };
}
