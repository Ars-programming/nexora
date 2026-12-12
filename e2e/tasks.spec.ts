import { expect, test, type Locator, type Page } from "@playwright/test";
import { collectErrors, expectAccessible, open } from "./helpers";

const column = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const cardTitles = (page: Page, name: string) =>
  column(page, name).getByRole("heading", { level: 3 });

async function createTask(page: Page, title: string) {
  await page.getByRole("button", { name: "New task" }).first().click();
  const dialog = page.getByRole("dialog", { name: "New task" });
  await dialog.getByLabel("Title").fill(title);
  await dialog.getByRole("button", { name: "Create task" }).click();
  await expect(dialog).toBeHidden();
}

test("drags a card to another column", async ({ page, isMobile }) => {
  test.skip(isMobile, "Dragging by touch is covered by the menu on small screens");
  const errors = collectErrors(page);
  await open(page, "/board?project=chk");
  const title = (await cardTitles(page, "Backlog").first().textContent()) ?? "";
  const from = await cardTitles(page, "Backlog").first().boundingBox();
  const to = await cardTitles(page, "To do").first().boundingBox();
  if (!from || !to) throw new Error("The cards aren't on screen");

  await page.mouse.move(from.x + 20, from.y + 8);
  await page.mouse.down();
  await page.mouse.move(to.x + 60, to.y + 30, { steps: 15 });
  await page.waitForTimeout(150);
  await page.mouse.up();

  await expect(column(page, "To do").getByRole("heading", { name: title })).toBeVisible();
  await expect(column(page, "Backlog").getByRole("heading", { name: title })).toBeHidden();
  // Letting go of a card isn't the same as clicking it.
  await expect(page).not.toHaveURL(/task=/);

  // Wait for the save, then make sure it lasted.
  await page.waitForTimeout(1200);
  await page.reload();
  await expect(column(page, "To do").getByRole("heading", { name: title })).toBeVisible();
  expect(errors).toEqual([]);
});

test("reorders cards within a column by dragging", async ({ page, isMobile }) => {
  test.skip(isMobile, "Needs a mouse");
  await open(page, "/board?project=chk");
  const cards = cardTitles(page, "To do");
  const [first = "", second = ""] = await cards.allTextContents();
  const from = await cards.nth(0).boundingBox();
  const to = await cards.nth(1).boundingBox();
  if (!from || !to) throw new Error("The cards aren't on screen");
  await page.mouse.move(from.x + 20, from.y + 8);
  await page.mouse.down();
  await page.mouse.move(to.x + 20, to.y + 30, { steps: 12 });
  await page.waitForTimeout(150);
  await page.mouse.up();
  await expect(cards.nth(0)).toHaveText(second);
  await expect(cards.nth(1)).toHaveText(first);
});

test("moves a card with the keyboard alone", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones have no keyboard");
  await open(page, "/board?project=chk");
  const title = (await cardTitles(page, "To do").first().textContent()) ?? "";
  const grips = (name: string) =>
    column(page, name).getByRole("button", { name: /with the keyboard/ });
  // Each key waits for the board to say where the card is, and for the focus to follow it.
  const live = page.locator('p[aria-live="assertive"]');
  const press = async (key: string, said: string | RegExp, focused: Locator) => {
    await page.keyboard.press(key);
    await expect(live).toContainText(said);
    await expect(focused).toBeFocused();
  };

  await grips("To do").first().focus();
  await press("Enter", `${title} picked up. To do, position 1`, grips("To do").first());
  await press("ArrowRight", "In progress, position 1", grips("In progress").first());
  await expect(column(page, "In progress").getByRole("heading", { name: title })).toBeVisible();

  // Escape puts it back.
  await press("Escape", "Move canceled. To do, position 1", grips("To do").first());
  await expect(cardTitles(page, "To do").first()).toHaveText(title);

  await press("Enter", `${title} picked up.`, grips("To do").first());
  await press("ArrowRight", "In progress, position 1", grips("In progress").first());
  await press("ArrowDown", "In progress, position 2", grips("In progress").nth(1));
  await page.keyboard.press("Enter");
  await expect(live).toContainText(`${title} dropped. In progress, position 2`);
  await expect(cardTitles(page, "In progress").nth(1)).toHaveText(title);

  // Wait until it is saved, then make sure it lasted.
  await expect
    .poll(() =>
      page.evaluate((title) => {
        const saved = JSON.parse(localStorage.getItem("nexora:workspace") ?? "{}");
        const tasks = Object.values(saved.data?.tasks ?? {}) as { title: string; status: string }[];
        return tasks.find((task) => task.title === title)?.status;
      }, title),
    )
    .toBe("in-progress");
  await page.reload();
  await expect(cardTitles(page, "In progress").nth(1)).toHaveText(title);
});

test("moves a card from its menu", async ({ page }) => {
  await open(page, "/board?project=chk");
  const card = column(page, "Backlog").getByRole("article").first();
  const title = (await card.getByRole("heading").textContent()) ?? "";
  await card.hover();
  await card.getByRole("button", { name: /^Actions for/ }).click();
  await page.getByRole("menuitem", { name: "Move to" }).press("ArrowRight");
  await page.getByRole("menuitemcheckbox", { name: "Done" }).press("Enter");
  await expect(column(page, "Done").getByRole("heading", { name: title })).toBeAttached();
});

test("adds cards quickly, and folds columns away", async ({ page }) => {
  await open(page, "/board?project=chk");
  await page.getByRole("button", { name: "Add task to Backlog" }).click();
  await page.keyboard.type("Order new boxes");
  await page.keyboard.press("Enter");
  await expect(
    column(page, "Backlog").getByRole("heading", { name: "Order new boxes" }),
  ).toBeVisible();
  await expect(page.getByRole("textbox", { name: "New task in Backlog" })).toHaveValue("");

  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Collapse Backlog" }).click();
  await page.reload();
  await page.getByRole("button", { name: "Expand Backlog" }).click();
  await expect(page.getByRole("button", { name: "Collapse Backlog" })).toBeVisible();
});

test("creates, edits, and deletes a task, then brings it back", async ({ page }) => {
  await open(page, "/tasks");
  // The title can't be left out.
  await page.getByRole("button", { name: "New task" }).first().click();
  const dialog = page.getByRole("dialog", { name: "New task" });
  await dialog.getByRole("button", { name: "Create task" }).click();
  await expect(dialog.getByLabel("Title")).toHaveAttribute("aria-invalid", "true");
  await page.keyboard.press("Escape");

  await createTask(page, "Pack the crate");
  await page.getByRole("button", { name: "Open", exact: true }).click();
  const drawer = page.getByRole("dialog", { name: /Pack the crate/ });

  await drawer.getByLabel("Title").fill("Pack the big crate");
  await page.keyboard.press("Enter");
  const renamed = page.getByRole("dialog", { name: /Pack the big crate/ });
  await expect(renamed).toBeVisible();

  await renamed.getByLabel("Description").fill("Use the good tape.");
  await renamed.getByRole("combobox", { name: "Priority" }).click();
  await page.getByRole("option", { name: "Urgent" }).click();
  await renamed.getByLabel("Add a subtask").fill("Find the tape");
  await page.keyboard.press("Enter");
  await renamed.getByRole("checkbox", { name: "Find the tape" }).click();
  await expect(renamed.getByText("1 of 1")).toBeVisible();

  await renamed.getByLabel("Add a comment").fill("It's under the desk.");
  await page.keyboard.press("Control+Enter");
  await expect(renamed.getByText("It's under the desk.")).toBeVisible();
  await expect(renamed.getByRole("tab", { name: "Comments (1)" })).toBeVisible();
  await expectAccessible(page);

  await page.waitForTimeout(3000);
  await page.reload();
  await expect(renamed.getByLabel("Description")).toHaveValue("Use the good tape.");
  await expect(renamed.getByRole("combobox", { name: "Priority" })).toContainText("Urgent");

  await renamed.getByRole("button", { name: /^Actions for/ }).click();
  await page.getByRole("menuitem", { name: "Delete" }).click();
  await expect(renamed).toBeHidden();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByText("Restored")).toBeVisible();
  await page.getByRole("searchbox", { name: "Search tasks" }).fill("big crate");
  await page.getByRole("link", { name: "Pack the big crate" }).click();
  await expect(renamed.getByText("It's under the desk.")).toBeVisible();
});

test("Escape undoes an edit without closing the task", async ({ page }) => {
  await open(page, "/tasks?task=CHK-14");
  const drawer = page.getByRole("dialog");
  const title = await drawer.getByLabel("Title").inputValue();
  await drawer.getByLabel("Title").fill("Something else");
  await page.keyboard.press("Escape");
  await expect(drawer.getByLabel("Title")).toHaveValue(title);
  await expect(drawer.getByLabel("Title")).not.toBeFocused();
  await page.keyboard.press("Escape");
  await expect(drawer).toBeHidden();
});

test("Back closes a task, and Forward opens it again", async ({ page }) => {
  await open(page, "/tasks");
  await page.getByRole("link", { name: "Migrate billing webhooks" }).click();
  const drawer = page.getByRole("dialog", { name: /Migrate billing webhooks/ });
  await expect(drawer).toBeVisible();
  await page.goBack();
  await expect(drawer).toBeHidden();
  await page.goForward();
  await expect(drawer).toBeVisible();
});

test("explains a task that doesn't exist", async ({ page }) => {
  await page.goto("/tasks?task=CHK-999");
  await expect(page.getByText("This task doesn’t exist")).toBeVisible();
});

test("filters and sorts tasks", async ({ page, isMobile }) => {
  await open(page, "/tasks");
  await page.getByRole("combobox", { name: "Status" }).click();
  await page.getByRole("option", { name: "In review" }).click();
  await expect(page.getByRole("status").filter({ hasText: "of" })).toHaveText("1–10 of 10 tasks");
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.getByText("1–25 of 140 tasks")).toBeVisible();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("26–50 of 140 tasks")).toBeVisible();

  if (isMobile) return;
  await page.getByRole("button", { name: "Priority" }).click();
  await expect(page.getByRole("columnheader", { name: "Priority" })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  await page.reload();
  await expect(page).toHaveURL(/sort=priority/);
});

test("changes several tasks at once", async ({ page }) => {
  await open(page, "/tasks?project=chk&status=backlog");
  await page.getByRole("checkbox", { name: "Select CHK-21" }).click();
  await page.getByRole("checkbox", { name: "Select CHK-22" }).click();
  const bar = page.getByRole("toolbar", { name: "Selected tasks" });
  await expect(bar.getByText("2 selected")).toBeVisible();

  await bar.getByRole("button", { name: "Priority" }).click();
  await page.getByRole("menuitem", { name: "Urgent" }).click();
  await expect(page.getByText("2 tasks updated")).toBeVisible();

  await bar.getByRole("button", { name: "Delete" }).click();
  await expect(page.getByText("No tasks match")).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("checkbox", { name: "Select CHK-21" })).toBeVisible();
});

test("messages never cover the bulk bar", async ({ page }) => {
  for (const width of [320, 375, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    await open(page, "/tasks?project=chk&status=backlog");
    await page.getByRole("checkbox", { name: "Select CHK-21" }).click();
    await page.getByRole("checkbox", { name: "Select CHK-22" }).click();
    const bar = page.getByRole("toolbar", { name: "Selected tasks" });
    await bar.getByRole("button", { name: "Priority" }).click();
    await page.getByRole("menuitem", { name: "Urgent" }).click();
    const message = page.locator("[data-sonner-toast]").filter({ hasText: "2 tasks updated" });
    await expect(message).toBeVisible();

    // Wait for the message to settle, then compare where the two are.
    await expect
      .poll(async () => {
        const [a, b] = await Promise.all([message.boundingBox(), bar.boundingBox()]);
        if (!a || !b) return "missing";
        const overlaps =
          a.x < b.x + b.width &&
          b.x < a.x + a.width &&
          a.y < b.y + b.height &&
          b.y < a.y + a.height;
        return overlaps ? `overlaps at ${width}px` : "clear";
      })
      .toBe("clear");
    // The click must reach the button itself, with no waiting for the message to go.
    await bar.getByRole("button", { name: "Delete" }).click({ trial: true, timeout: 1000 });
  }
});

test("opens a new task with a key press, and finds tasks in the palette", async ({ page }) => {
  await open(page, "/dashboard");
  await page.keyboard.press("c");
  await expect(page.getByRole("dialog", { name: "New task" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();

  await page.keyboard.press("Control+k");
  await page.keyboard.type("billing webhooks");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog", { name: /Migrate billing webhooks/ })).toBeVisible();
});
