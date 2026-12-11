import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const colorScheme of ["light", "dark"] as const) {
  test.describe(`home page (${colorScheme})`, () => {
    test.use({ colorScheme });

    test("loads without console errors or horizontal overflow", async ({ page }) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));

      await page.goto("/");
      await expect(page).toHaveTitle(/NEXORA/);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const target = colorScheme === "dark" ? "light" : "dark";
      await page.getByRole("button", { name: `Switch to ${target} theme` }).click();
      await expect(page.locator("html")).toHaveClass(new RegExp(`\\b${target}\\b`));

      const fits = await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      );
      expect(fits).toBe(true);
      expect(errors).toEqual([]);
    });

    test("has no serious or critical accessibility violations", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const { violations } = await new AxeBuilder({ page }).analyze();
      const blocking = violations.filter(
        ({ impact }) => impact === "serious" || impact === "critical",
      );
      expect(blocking).toEqual([]);
    });
  });
}
