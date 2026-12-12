import { expect, test } from "@playwright/test";
import { collectErrors, expectAccessible, expectNoOverflow, open } from "./helpers";

test("the dashboard shows figures, charts, and activity", async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, "/dashboard");
  for (const name of ["Work done", "Tasks by status", "Workload"]) {
    await expect(page.getByRole("table", { name })).toBeAttached();
  }
  await expect(page.locator(".recharts-surface").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recent activity" })).toBeVisible();
  await page.getByRole("link", { name: "View all projects" }).click();
  await expect(page).toHaveURL(/\/projects$/);
  expect(errors).toEqual([]);
});

test("creates a project, then edits it", async ({ page }) => {
  await open(page, "/projects");
  await page.getByRole("button", { name: "New project" }).click();
  const dialog = page.getByRole("dialog", { name: "New project" });

  // Empty fields are explained, and nothing is saved.
  await dialog.getByRole("button", { name: "Create project" }).click();
  await expect(dialog.getByLabel("Name", { exact: true })).toHaveAttribute("aria-invalid", "true");
  await expect(dialog.getByText("Choose a date.")).toBeVisible();

  await dialog.getByLabel("Name", { exact: true }).fill("Design system");
  await expect(dialog.getByLabel("Key")).toHaveAttribute("placeholder", "DS");
  await dialog.getByLabel("Due date").fill("2030-06-30");
  await dialog.getByRole("button", { name: "Create project" }).click();
  await expect(page).toHaveURL(/\/projects\/ds$/);
  await expect(page.getByRole("heading", { level: 1, name: "Design system" })).toBeVisible();

  await page.getByRole("button", { name: "Edit project" }).click();
  const edit = page.getByRole("dialog", { name: "Edit project" });
  await edit.getByLabel("Name", { exact: true }).fill("Design language");
  await edit.getByRole("button", { name: "Save changes" }).click();
  await expect(edit).toBeHidden();

  // It's still there after a reload, at an address that wasn't built ahead of time.
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Design language" })).toBeVisible();
  await expect(page).toHaveTitle("Design language — NEXORA");
});

test("finds projects, and keeps the filters in the address", async ({ page }) => {
  await open(page, "/projects");
  await page.getByRole("searchbox", { name: "Search projects" }).fill("billing");
  const cards = page.getByRole("main").getByRole("heading", { level: 2 });
  await expect(cards).toHaveText(["Billing migration"]);
  await expect(page).toHaveURL(/q=billing/);

  await page.getByRole("searchbox", { name: "Search projects" }).fill("zzz");
  await expect(page.getByText("No projects match")).toBeVisible();
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(cards).toHaveCount(8);

  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "Completed" }).click();
  await expect(cards).toHaveText(["Marketing site refresh"]);
  await page.reload();
  await expect(cards).toHaveText(["Marketing site refresh"]);
});

test("switches to a table", async ({ page }) => {
  await open(page, "/projects");
  await page.getByRole("button", { name: "Table" }).click();
  await expect(page.getByRole("region", { name: "Projects" }).getByRole("row")).toHaveCount(9);
  await expectNoOverflow(page);
  await expectAccessible(page);
});

test("archives a project and brings it back", async ({ page }) => {
  await open(page, "/projects");
  await page.getByRole("button", { name: "Actions for Checkout redesign" }).click();
  await page.getByRole("menuitem", { name: "Archive" }).click();
  const heading = page.getByRole("heading", { level: 2, name: "Checkout redesign" });
  await expect(heading).toBeHidden();

  await page.getByRole("button", { name: "Archived", exact: true }).click();
  await expect(heading).toBeVisible();
  await page.getByRole("button", { name: "Actions for Checkout redesign" }).click();
  await page.getByRole("menuitem", { name: "Restore" }).click();
  await expect(page.getByText("Nothing is archived")).toBeVisible();
});

test("deletes a project, and undoes it", async ({ page }) => {
  await open(page, "/projects/chk");
  await page.getByRole("button", { name: "Actions for Checkout redesign" }).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await page
    .getByRole("alertdialog", { name: "Delete Checkout redesign?" })
    .getByRole("button", { name: "Delete project" })
    .click();
  await expect(page).toHaveURL(/\/projects$/);
  const heading = page.getByRole("heading", { level: 2, name: "Checkout redesign" });
  await expect(page.getByText("Checkout redesign deleted")).toBeVisible();
  await expect(heading).toBeHidden();

  await page.getByRole("button", { name: "Undo" }).click();
  await expect(heading).toBeVisible();
  await page.reload();
  await expect(heading).toBeVisible();
});

test("a project has tabs that the address remembers", async ({ page }) => {
  await open(page, "/projects/chk");
  await page.getByRole("tab", { name: "Activity" }).click();
  await expect(page).toHaveURL(/view=activity/);
  await page.reload();
  await expect(page.getByRole("tab", { name: "Activity" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
});

test("names the tab after the project", async ({ page }) => {
  await open(page, "/projects/chk");
  await expect(page).toHaveTitle("Checkout redesign — NEXORA");
  await page
    .getByRole("link", { name: "Projects", exact: true })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveTitle("Projects — NEXORA");
});

test("answers 404 for an address no project could have", async ({ page }) => {
  const response = await page.goto("/projects/not-a-project");
  expect(response?.status()).toBe(404);
  await expect(page.getByText("This page doesn’t exist")).toBeVisible();
});

test("explains a project that doesn't exist", async ({ page }) => {
  // Any 2 to 5 letters could be a project made in this browser, so the page is served.
  await page.goto("/projects/nope");
  await expect(page.getByText("This project doesn’t exist")).toBeVisible();
  await expect(page.locator('meta[name="robots"][content="noindex"]')).toBeAttached();
  await page.getByRole("link", { name: "See all projects" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Projects" })).toBeVisible();
});
