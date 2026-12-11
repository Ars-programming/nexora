import { expect, test, type Page } from "@playwright/test";

const KEY = "nexora:workspace";

const saved = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? "null"), KEY);

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
  return errors;
}

test("saves demo data on the first visit and keeps it on the next", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/");
  await expect.poll(async () => (await saved(page))?.version).toBe(1);
  const first = await saved(page);
  expect(Object.keys(first.data.projects)).toHaveLength(8);
  expect(Object.keys(first.data.tasks)).toHaveLength(140);

  // Stands in for an edit, until there is a screen to make one on.
  await page.evaluate((key) => {
    const data = JSON.parse(localStorage.getItem(key) ?? "");
    data.modified = true;
    data.data.tasks["task-chk-1"].title = "Edited";
    localStorage.setItem(key, JSON.stringify(data));
  }, KEY);
  await page.reload();
  await page.waitForTimeout(1000);
  expect((await saved(page)).data.tasks["task-chk-1"].title).toBe("Edited");
  await expect(page.getByText("Your saved data couldn’t be read")).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const [problem, raw] of [
  ["damaged", "{broken"],
  ["from a newer version", '{"version":99,"seededOn":"2026-12-11","modified":true,"data":{}}'],
] as const) {
  test(`recovers when saved data is ${problem}`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.addInitScript(
      ([key, value]) => {
        if (!sessionStorage.getItem("planted")) localStorage.setItem(key, value);
        sessionStorage.setItem("planted", "yes");
      },
      [KEY, raw] as const,
    );
    await page.goto("/");
    await expect(page.getByText("Your saved data couldn’t be read")).toBeVisible();
    expect(Object.keys((await saved(page)).data.tasks)).toHaveLength(140);
    expect(await page.evaluate((key) => localStorage.getItem(`${key}:backup`), KEY)).toBe(raw);

    await page.reload();
    await page.waitForTimeout(1000);
    await expect(page.getByText("Your saved data couldn’t be read")).toHaveCount(0);
    expect(errors).toEqual([]);
  });
}

test("works when the browser blocks storage", async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", {
      get() {
        throw new DOMException("Blocked", "SecurityError");
      },
    });
  });
  await page.goto("/");
  await expect(page.getByText("Changes won’t be saved")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});
