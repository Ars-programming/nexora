import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { open } from "./helpers";

test("saves your profile", async ({ page }) => {
  await open(page, "/settings");
  await page.getByLabel("Name").fill("");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByLabel("Name")).toHaveAttribute("aria-invalid", "true");
  await page.getByLabel("Name").fill("Maya Berg");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByText("Profile saved")).toBeVisible();
  await expect(page.getByRole("button", { name: "Account menu for Maya Berg" })).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Name")).toHaveValue("Maya Berg");
});

test("remembers how it should look", async ({ page }) => {
  await open(page, "/settings/appearance");
  const html = page.locator("html");
  await page.getByText("Dark", { exact: true }).click();
  await expect(html).toHaveClass(/dark/);
  await page.getByRole("radio", { name: "Iris" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio", { name: "Ocean" })).toBeChecked();
  await page.getByText("Compact", { exact: true }).click();
  await page.getByRole("switch", { name: "Reduce motion" }).click();
  await page.reload();
  await expect(html).toHaveClass(/dark/);
  await expect(html).toHaveAttribute("data-accent", "ocean");
  await expect(html).toHaveAttribute("data-density", "compact");
  await expect(html).toHaveAttribute("data-motion", "reduced");
  await expect(page.getByRole("radio", { name: "Compact" })).toBeChecked();
});

test("hides the notifications you switch off", async ({ page }) => {
  await open(page, "/settings/notifications");
  await page.getByRole("switch", { name: "Mentions" }).click();
  await open(page, "/notifications");
  const main = page.getByRole("main");
  await expect(main.getByText(/\d unread/)).toBeVisible();
  await expect(main.getByRole("link", { name: /mentioned you/ })).toHaveCount(0);
});

test("exports your data and imports it again", async ({ page }) => {
  await open(page, "/settings/data");
  const downloading = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toMatch(/^nexora-\d{4}-\d{2}-\d{2}\.json$/);
  const exported = readFileSync(await download.path(), "utf8");
  const importFile = (text: string) =>
    page.getByLabel("Choose a file to import").setInputFiles({
      name: "data.json",
      mimeType: "application/json",
      buffer: Buffer.from(text),
    });

  await importFile("not a NEXORA file");
  await expect(page.getByText("That file isn’t a NEXORA export.")).toBeVisible();

  await importFile(exported.replaceAll("Maya Lindqvist", "Maya Imported"));
  await page
    .getByRole("alertdialog", { name: "Replace everything?" })
    .getByRole("button", { name: "Replace everything" })
    .click();
  await expect(page.getByText("Data imported")).toBeVisible();
  await expect(page.getByRole("button", { name: "Account menu for Maya Imported" })).toBeVisible();
});

test("shows failures when asked to", async ({ page }) => {
  await open(page, "/settings/data");
  await page.getByText("Instant", { exact: true }).click();
  await page.getByRole("switch", { name: "Make some requests fail" }).click();
  await page.getByRole("switch", { name: "Make some requests fail" }).blur();
  await page.getByRole("link", { name: "Profile", exact: true }).click();
  // One in four fails, so one of these surely will.
  const failed = page.getByText(/Couldn’t reach the server/).first();
  for (let attempt = 0; attempt < 40 && !(await failed.isVisible()); attempt++) {
    await page.getByLabel("Job title").fill(`Job ${attempt}`);
    // Not a click, since the last message can cover the button on a phone.
    await page.getByLabel("Job title").press("Enter");
    await page.waitForTimeout(150);
  }
  await expect(failed).toBeVisible();
});

test("the account menu leads to settings", async ({ page }) => {
  await open(page, "/dashboard");
  await page.getByRole("button", { name: /^Account menu/ }).click();
  await page.getByRole("menuitem", { name: "Settings" }).click();
  await expect(page).toHaveURL(/\/settings$/);
});
