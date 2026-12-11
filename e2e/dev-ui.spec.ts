import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function expectAccessible(page: Page, disabledRules: string[] = []) {
  const { violations } = await new AxeBuilder({ page }).disableRules(disabledRules).analyze();
  const blocking = violations
    .filter(({ impact }) => impact === "serious" || impact === "critical")
    .map(({ id, nodes }) => ({ id, nodes: nodes.map(({ target }) => target.join(" ")) }));
  expect(blocking).toEqual([]);
}

async function expectNoOverflow(page: Page) {
  const { scroll, client } = await page.evaluate(() => ({
    scroll: document.documentElement.scrollWidth,
    client: document.documentElement.clientWidth,
  }));
  expect(scroll).toBeLessThanOrEqual(client);
}

/**
 * An open menu hides the page behind it from screen readers and traps focus. Axe recognizes
 * that pattern for dialogs but not for menus, so it reports the page's controls as reachable.
 */
const behindMenu = ["aria-hidden-focus"];

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`UI kit (${colorScheme})`, () => {
    // Reduced motion lets axe measure settled colors instead of mid-animation ones.
    test.use({ colorScheme, contextOptions: { reducedMotion: "reduce" } });

    let errors: string[];

    test.beforeEach(async ({ page }) => {
      errors = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto("/dev/ui");
      const target = colorScheme === "dark" ? "light" : "dark";
      await expect(page.getByRole("button", { name: `Switch to ${target} theme` })).toBeVisible();
    });

    test.afterEach(() => {
      expect(errors).toEqual([]);
    });

    test("fits the screen and is accessible", async ({ page }) => {
      await expectNoOverflow(page);
      await expectAccessible(page);
    });

    test("stays accessible with every accent", async ({ page }) => {
      for (const accent of ["Ocean", "Emerald", "Amber", "Rose"]) {
        await page.getByRole("button", { name: accent, exact: true }).click();
        await expect(page.locator("html")).toHaveAttribute("data-accent", accent.toLowerCase());
        await expectAccessible(page);
      }
    });

    test("dialog is accessible and returns focus", async ({ page }) => {
      const trigger = page.getByRole("button", { name: "Open dialog" });
      await trigger.click();
      const dialog = page.getByRole("dialog", { name: "New task" });
      await expect(dialog).toBeInViewport({ ratio: 1 });
      await expectNoOverflow(page);
      await expectAccessible(page);
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
    });

    test("sheet is accessible and fits the screen", async ({ page }) => {
      await page.getByRole("button", { name: "Open sheet" }).click();
      await expect(page.getByRole("dialog", { name: "Checkout redesign" })).toBeInViewport({
        ratio: 0.99,
      });
      await expectNoOverflow(page);
      await expectAccessible(page);
    });

    test("menu and select are accessible", async ({ page }) => {
      await page.getByRole("button", { name: "Task actions" }).click();
      await expect(page.getByRole("menu")).toBeVisible();
      await expectAccessible(page, behindMenu);
      // Radix keeps Tab inside an open menu, which is what makes the exception above safe.
      await page.keyboard.press("Tab");
      await expect(
        page.getByRole("menu").locator(":focus").or(page.locator("[role=menu]:focus")),
      ).toHaveCount(1);
      await page.keyboard.press("Escape");
      await expect(page.getByRole("menu")).toBeHidden();

      await page.getByRole("combobox", { name: "Priority" }).click();
      await expect(page.getByRole("listbox")).toBeVisible();
      await expectAccessible(page, behindMenu);
      await page.keyboard.press("Tab");
      await expect(page.getByRole("listbox").locator(":focus")).toHaveCount(1);
    });

    test("toast is accessible", async ({ page }) => {
      await page.getByRole("button", { name: "Show error" }).click();
      await expect(page.getByText("Couldn’t save the project")).toBeVisible();
      await expectNoOverflow(page);
      await expectAccessible(page);
    });

    test("keyboard focus is visible", async ({ page }) => {
      await page.keyboard.press("Tab");
      const focused = page.locator(":focus-visible");
      await expect(focused).toHaveRole("button");
      await expect(focused).toHaveCSS("outline-style", "solid");
      await expect(focused).toHaveCSS("outline-width", "2px");
    });
  });
}

test("stays out of search engines", async ({ page }) => {
  await page.goto("/dev/ui");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});
