/* Which parts of the app are on the boards. */

const main = (page) => page.locator("main");
const cards = (page) => main(page).locator("ul").first().locator(":scope > li > *");
const card = (title) => (page) => page.locator('[data-slot="card"]').filter({ hasText: title });
const sidebarOf = (page) => page.locator('[class*="group/sidebar"]');
const dialog = (page) => page.getByRole("dialog");
const billing = (page) => page.locator("article").filter({ hasText: "BIL-10" });

/** A spec to point out. Labels are measured in the page, so they can't be wrong. */
const mark = (find, label, at = "t") => ({ find, label, at });
const layout = (what) => (b) => `${what}: ${b.cols} columns, ${b.gap}px apart`;
const sidebar = mark(sidebarOf, (b) => `Sidebar: ${b.w}px`, "r");
const topbar = mark(
  (p) => p.locator("header").filter({ visible: true }).first(),
  (b) => `Top bar: ${b.h}px`,
  "b",
);
const surface = (what, n = 0) =>
  mark(
    (p) => cards(p).nth(n),
    (b) => `${what}: radius ${b.radius}px, padding ${b.pad}px`,
    "bl",
  );

const dragCard = async (page) => {
  const from = await page.locator("#column-todo article").first().boundingBox();
  const to = await page.locator("#column-in_progress, #column-in-progress").first().boundingBox();
  await page.mouse.move(from.x + 40, from.y + 30);
  await page.mouse.down();
  await page.mouse.move(to.x + 60, to.y + 210, { steps: 20 });
};

const desktop = { width: 1440, height: 900 };
const laptop = { width: 1024, height: 720 };
const tablet = { width: 768, height: 1024 };
const phone = { width: 375, height: 812 };
const tall = true;

/** The same picture in both themes. */
const both = (name, spec) => ({
  [`${name}-light`]: { ...spec, theme: "light" },
  [`${name}-dark`]: { ...spec, theme: "dark" },
});
const chk = "/board?project=chk";

export const captures = {
  landing: {
    ...desktop,
    path: "/",
    tall,
    marks: [
      mark(
        (p) => p.locator("h1"),
        (b) => `Headline: ${b.size}px, weight ${b.weight}`,
        "after",
      ),
      mark(
        (p) => p.getByRole("link", { name: "Open the workspace" }),
        (b) => `Button: ${b.h}px, radius ${b.radius}px`,
        "after",
      ),
      mark((p) => p.locator("main ul, section ul").first(), layout("Features"), "t"),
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
      mark((p) => main(p).locator("ul").first(), layout("Figures"), "r"),
      surface("Card"),
    ],
  },
  "dashboard-dark": { ...desktop, path: "/dashboard", theme: "dark" },
  "dashboard-phone": { ...phone, path: "/dashboard" },
  ...both("laptop-dashboard", { ...laptop, path: "/dashboard" }),
  ...both("laptop-board", { ...laptop, width: 1280, height: 900, path: chk }),
  ...both("kpi", {
    ...desktop,
    path: "/dashboard",
    scale: 3,
    clip: (p) => cards(p).nth(2),
  }),
  ...both("kpi-open", { ...desktop, path: "/dashboard", scale: 3, clip: (p) => cards(p).nth(1) }),
  ...both("work", { ...desktop, path: "/dashboard", scale: 3, clip: card("Work done") }),
  ...both("status", { ...desktop, path: "/dashboard", scale: 3, clip: card("Tasks by status") }),
  ...both("workload", {
    ...desktop,
    path: "/dashboard",
    scale: 3,
    clip: card("Open tasks, busiest"),
  }),
  ...Object.fromEntries(
    ["iris", "ocean", "emerald", "amber", "rose"].flatMap((accent) =>
      ["light", "dark"].map((theme) => [
        `accent-${accent}-${theme}`,
        {
          ...desktop,
          path: "/dashboard",
          accent,
          theme,
          scale: 3,
          clip: sidebarOf,
          clipHeight: 380,
        },
      ]),
    ),
  ),

  projects: {
    ...desktop,
    path: "/projects",
    tall,
    marks: [
      mark(
        (p) => main(p).locator("h1"),
        (b) => `Title: ${b.size}/${b.lh}px, weight ${b.weight}`,
        "after",
      ),
      mark((p) => main(p).locator("ul").first(), layout("Projects"), "r"),
      surface("Card", 3),
    ],
  },
  project: { ...desktop, path: "/projects/chk", tall },
  "projects-dark": { ...desktop, path: "/projects", theme: "dark" },
  "projects-phone": { ...phone, path: "/projects" },
  "project-phone-dark": { ...phone, path: "/projects/chk", theme: "dark" },
  ...both("project-card", {
    ...desktop,
    path: "/projects",
    scale: 3,
    clip: (p) => cards(p).nth(2),
  }),
  ...both("project-risk", {
    ...desktop,
    path: "/projects",
    scale: 3,
    clip: (p) => cards(p).nth(4),
  }),

  board: {
    ...desktop,
    path: chk,
    act: dragCard,
    marks: [
      mark(
        (p) => p.locator("#column-backlog"),
        (b) => `Column: ${b.w}px, radius ${b.radius}px`,
        "b",
      ),
    ],
  },
  "board-dark": { ...desktop, path: chk, theme: "dark" },
  "board-phone": { ...phone, path: chk },
  "board-tablet": { ...tablet, path: chk },
  drawer: { ...desktop, path: "/board?task=CHK-14", scale: 3, clip: dialog },
  "drawer-phone-dark": { ...phone, path: "/board?task=CHK-14", theme: "dark" },
  "new-task": {
    ...desktop,
    path: "/board",
    scale: 3,
    act: (p) => p.keyboard.press("c"),
    clip: dialog,
  },
  card: {
    ...desktop,
    path: "/board",
    scale: 5,
    clip: billing,
    marks: [
      mark(
        (p) => p.getByText("BIL-10"),
        (b) => `Key: Geist Mono, ${b.size}px`,
      ),
      mark(
        (p) => p.getByRole("heading", { name: "Migrate billing webhooks" }),
        (b) => `Title: ${b.size}/${b.lh}px, weight ${b.weight}`,
      ),
      mark(
        (p) => billing(p).getByText("Backend"),
        (b) => `Label: ${b.size}px, fully round`,
      ),
      mark(
        (p) => billing(p).getByText("Dec 7"),
        (b) => `Priority, due date, subtasks, and comments: ${b.size}px`,
      ),
      mark(
        (p) => billing(p).locator('[class*="ml-auto"]'),
        (b) => `Assignee: ${b.w}px`,
      ),
    ],
  },
  ...both("task", {
    ...desktop,
    path: "/board",
    scale: 4,
    clip: (p) => p.locator("article").filter({ hasText: "BIL-11" }),
  }),

  calendar: {
    ...desktop,
    path: "/calendar",
    tall,
    marks: [
      mark(
        (p) => main(p).locator("ol:visible").first(),
        (b) => `Month: ${b.cols} columns, ${b.gap}px lines`,
        "t",
      ),
    ],
  },
  "calendar-week-dark": { ...desktop, path: "/calendar?view=week", theme: "dark", tall },
  "calendar-phone": { ...phone, path: "/calendar" },
  "calendar-phone-dark": { ...phone, path: "/calendar", theme: "dark" },
  "calendar-tablet": { ...tablet, path: "/calendar" },

  team: {
    ...desktop,
    path: "/team",
    tall,
    marks: [mark((p) => main(p).locator("ul").first(), layout("People"), "r"), surface("Card", 3)],
  },
  member: { ...laptop, width: 1280, height: 900, path: "/team/member-priya" },
  "add-teammate": {
    ...desktop,
    path: "/team",
    scale: 3,
    act: (p) => p.getByRole("button", { name: "Add teammate" }).first().click(),
    clip: dialog,
  },
  ...both("person", { ...desktop, path: "/team", scale: 3, clip: (p) => cards(p).nth(10) }),
  ...both("person-away", { ...desktop, path: "/team", scale: 3, clip: (p) => cards(p).nth(1) }),
  notifications: { ...desktop, path: "/notifications", theme: "dark" },
  "team-phone-dark": { ...phone, path: "/team", theme: "dark" },
  "notifications-phone-dark": { ...phone, path: "/notifications", theme: "dark" },
};
