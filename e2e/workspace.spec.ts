import { expect, test } from "@playwright/test";
import { expectAccessible, open } from "./helpers";

test("the calendar moves between months and weeks", async ({ page }) => {
  await open(page, "/calendar?date=2026-12-11");
  const title = page.getByRole("main").getByRole("heading", { level: 2 });
  await expect(title).toHaveText("December 2026");
  await page.getByRole("button", { name: "Next month" }).click();
  await expect(title).toHaveText("January 2027");
  await page.getByRole("button", { name: "Week", exact: true }).click();
  await expect(title).toHaveText("Jan 11 – Jan 17, 2027");
  await page.getByRole("button", { name: "Previous week" }).click();
  await expect(page).toHaveURL(/date=2027-01-04/);
  await page.reload();
  await expect(title).toHaveText("Jan 4 – Jan 10, 2027");
});

test("dragging a task to another day reschedules it", async ({ page, isMobile }) => {
  test.skip(isMobile, "Small screens have a list instead of a grid");
  await open(page, "/calendar?view=week");
  const days = page.getByRole("main").locator("ol > li[aria-label]");
  await expect(days).toHaveCount(7);

  // The first day with a task, and any other day.
  const counts = await days.evaluateAll((items) =>
    items.map((item) => item.querySelectorAll("a").length),
  );
  const source = counts.findIndex((count) => count > 0);
  const target = source === 0 ? 1 : source - 1;
  const link = days.nth(source).getByRole("link").first();
  const name = (await link.locator("span.flex-1").textContent()) ?? "";
  const from = await link.boundingBox();
  const to = await days.nth(target).boundingBox();
  if (!from || !to) throw new Error("The calendar isn't on screen");

  await page.mouse.move(from.x + 20, from.y + 10);
  await page.mouse.down();
  await page.mouse.move(to.x + to.width / 2, to.y + 200, { steps: 12 });
  await page.mouse.up();
  await expect(page.getByText(/^Now due/)).toBeVisible();
  await expect(days.nth(target).getByRole("link", { name })).toBeVisible();

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(days.nth(source).getByRole("link", { name })).toBeVisible();
});

test("a day in the calendar starts a task due then", async ({ page, isMobile }) => {
  test.skip(isMobile, "Small screens have a list instead of a grid");
  await open(page, "/calendar?date=2030-06-15");
  await page.getByRole("button", { name: "Add a task due Saturday, June 15" }).click();
  const dialog = page.getByRole("dialog", { name: "New task" });
  await expect(dialog.getByLabel("Due date")).toHaveValue("2030-06-15");
  await dialog.getByLabel("Title").fill("Summer party");
  await dialog.getByRole("button", { name: "Create task" }).click();
  await expect(
    page
      .getByRole("listitem", { name: "Saturday, June 15" })
      .getByRole("link", { name: "Summer party" }),
  ).toBeVisible();
});

test("adds a teammate, edits them, and removes them", async ({ page }) => {
  await open(page, "/team");
  await page.getByRole("button", { name: "Add teammate" }).click();
  const dialog = page.getByRole("dialog", { name: "Add teammate" });
  await dialog.getByRole("button", { name: "Add teammate" }).click();
  await expect(dialog.getByLabel("Name")).toHaveAttribute("aria-invalid", "true");
  await dialog.getByLabel("Name").fill("Robin Park");
  await dialog.getByLabel("Email").fill("maya.lindqvist@nexora.example");
  await dialog.getByLabel("Job title").fill("Support Engineer");
  await dialog.getByRole("button", { name: "Add teammate" }).click();
  await expect(dialog.getByText(/already uses this email/)).toBeVisible();
  await dialog.getByLabel("Email").fill("robin.park@nexora.example");
  await dialog.getByRole("button", { name: "Add teammate" }).click();
  await expect(dialog).toBeHidden();

  await page.getByRole("searchbox", { name: "Search people" }).fill("robin");
  await page.getByRole("link", { name: "Robin Park" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Robin Park" })).toBeVisible();

  await page.getByRole("button", { name: "Edit profile" }).click();
  const edit = page.getByRole("dialog", { name: "Edit profile" });
  await edit.getByLabel("Job title").fill("Support Lead");
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Support Lead, Engineering")).toBeVisible();

  await page.getByRole("button", { name: "Remove" }).click();
  await page
    .getByRole("alertdialog", { name: "Remove Robin Park?" })
    .getByRole("button", { name: "Remove from team" })
    .click();
  await expect(page).toHaveURL(/\/team$/);
  await expect(page.getByText("14 people")).toBeVisible();
});

test("explains a person who doesn't exist", async ({ page }) => {
  await page.goto("/team/nobody");
  await expect(page.getByText("Nobody here by that name")).toBeVisible();
  await expect(page.locator('meta[name="robots"][content="noindex"]')).toBeAttached();

  const response = await page.goto("/team/not%20a%20person");
  expect(response?.status()).toBe(404);
});

test("names the tab after the person", async ({ page }) => {
  await open(page, "/team/member-maya");
  await expect(page).toHaveTitle("Maya Lindqvist — NEXORA");
});

test("reads, deletes, and restores notifications", async ({ page }) => {
  await open(page, "/notifications");
  const main = page.getByRole("main");
  await expect(main.getByText("8 unread")).toBeVisible();
  await expectAccessible(page);

  // Opening one reads it.
  await main
    .getByRole("link", { name: /mentioned you in/ })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(main.getByText("7 unread")).toBeVisible();

  await main
    .getByRole("button", { name: /^Mark as unread/ })
    .first()
    .click();
  await expect(main.getByText("8 unread")).toBeVisible();

  const items = main.getByRole("button", { name: /^Delete notification/ });
  const count = await items.count();
  await items.first().click();
  await expect(items).toHaveCount(count - 1);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(items).toHaveCount(count);

  await main.getByRole("button", { name: "Mark all read" }).click();
  await expect(main.getByText("You’re all caught up")).toBeVisible();
  await page.waitForTimeout(800);
  await page.reload();
  await expect(main.getByText("You’re all caught up")).toBeVisible();
});

test("shows the latest notifications from the top of any page", async ({ page }) => {
  await open(page, "/dashboard");
  await page.getByRole("button", { name: "Notifications, 8 unread" }).click();
  const panel = page.getByRole("dialog", { name: "Notifications" });
  await expectAccessible(page, ["aria-hidden-focus"]);
  await panel
    .getByRole("link", { name: /mentioned you in/ })
    .first()
    .click();
  await expect(panel).toBeHidden();
  await expect(page.getByRole("dialog", { name: /^CHK-16/ })).toBeVisible();
});

test("searches everything", async ({ page }) => {
  await open(page, "/dashboard");
  await page.keyboard.press("Control+k");
  await page.keyboard.type("checkout");
  await page.getByRole("option", { name: /See all results/ }).click();
  await expect(page).toHaveURL(/\/search\?q=checkout/);
  const main = page.getByRole("main");
  await expect(main.getByRole("region", { name: "Projects" }).locator("mark").first()).toHaveText(
    "Checkout",
  );
  await expect(main.getByRole("searchbox")).toHaveValue("checkout");

  await main.getByRole("searchbox").fill("zebra");
  await expect(page.getByText("Nothing matches “zebra”")).toBeVisible();
});
