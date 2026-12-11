import { expect, test } from "@playwright/test";
import { collectErrors, expectAccessible, expectNoOverflow, open } from "./helpers";

test("opens the workspace from the home page", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await page.getByRole("link", { name: "Open the workspace" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("link", { name: "Dashboard" }).first()).toHaveAttribute(
    "aria-current",
    "page",
  );
  expect(errors).toEqual([]);
});

test("the home page doesn't load demo data", async ({ page }) => {
  await page.goto("/");
  await page.waitForTimeout(1000);
  expect(await page.evaluate(() => localStorage.getItem("nexora:workspace"))).toBeNull();
});

test("shows a branded page for a bad address", async ({ page }) => {
  await open(page, "/nothing/here");
  await expect(page.getByRole("heading", { name: "This page doesn’t exist" })).toBeVisible();
  await expectAccessible(page);
  await page.getByRole("link", { name: "Open the dashboard" }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
});

test("skips to the content", async ({ page }) => {
  await open(page, "/dashboard");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("main")).toBeFocused();
});

test("runs commands from the palette", async ({ page }) => {
  await open(page, "/dashboard");
  await page.keyboard.press("Control+k");
  const palette = page.getByRole("dialog", { name: "Command palette" });
  await expect(palette.getByPlaceholder("Search or jump to…")).toBeFocused();

  await page.keyboard.type("rose");
  await page.keyboard.press("Enter");
  await expect(palette).toBeHidden();
  await expect(page.locator("html")).toHaveAttribute("data-accent", "rose");

  // The choice is kept, and applied before anything is drawn.
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-accent", "rose");
});

test("says so when the palette finds nothing", async ({ page }) => {
  await open(page, "/dashboard");
  await page.getByRole("button", { name: "Search" }).click();
  await page.keyboard.type("zzzzzz");
  await expect(page.getByText("Nothing matches that.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("lists the keyboard shortcuts", async ({ page }) => {
  await open(page, "/dashboard");
  await page.keyboard.press("?");
  const dialog = page.getByRole("dialog", { name: "Keyboard shortcuts" });
  await expect(dialog).toBeVisible();
  await expectAccessible(page);
});

test("resets the demo data, after asking", async ({ page }) => {
  await open(page, "/dashboard");
  await page.getByRole("button", { name: "Account menu for Maya Lindqvist" }).click();
  await page.getByRole("menuitem", { name: "Reset demo data" }).click();
  const dialog = page.getByRole("alertdialog", { name: "Reset demo data?" });
  await dialog.getByRole("button", { name: "Reset demo data" }).click();
  await expect(page.getByText("Demo data restored")).toBeVisible();
  await expect(dialog).toBeHidden();
});

test("collapses the sidebar and remembers", async ({ page, isMobile }) => {
  test.skip(isMobile, "There is no sidebar on a small screen");
  await open(page, "/dashboard");
  await page.getByRole("button", { name: "Collapse sidebar" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Expand sidebar" })).toBeVisible();
});

test("has a menu on small screens", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Only small screens have this menu");
  await open(page, "/dashboard");
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await menu.getByRole("link", { name: "Dashboard" }).click();
  await expect(menu).toBeHidden();
});

const pages = [
  "/dashboard",
  "/projects",
  "/projects/chk",
  "/projects/chk?view=list",
  "/board",
  "/board?project=all",
  "/tasks",
  "/tasks?task=CHK-14",
  "/calendar",
  "/calendar?view=week",
  "/team",
  "/team/member-priya",
  "/notifications",
  "/search?q=design",
  "/settings",
  "/settings/appearance",
  "/settings/notifications",
  "/settings/data",
  "/settings/shortcuts",
];

for (const path of pages) {
  for (const colorScheme of ["light", "dark"] as const) {
    for (const width of [375, 768, 1440]) {
      test(`${path} fits and is accessible at ${width}px (${colorScheme})`, async ({
        page,
        isMobile,
      }) => {
        test.skip(isMobile && width !== 375, "The desktop browser covers the larger sizes");
        await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
        await page.setViewportSize({ width, height: 900 });
        const errors = collectErrors(page);
        await open(page, path);
        await expectNoOverflow(page);
        await expectAccessible(page);
        expect(errors).toEqual([]);
      });
    }
  }
}
