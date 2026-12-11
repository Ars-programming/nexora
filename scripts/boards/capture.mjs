/* Takes the pictures of the running app. */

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
  let radius = 0;
  if (spec.clip) {
    const part = spec.clip(page).first();
    await part.scrollIntoViewIfNeeded();
    const box = await part.boundingBox();
    if (spec.clipHeight) box.height = spec.clipHeight;
    radius = await part.evaluate((el) => parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0);
    // Whole pixels, so that no edge is lost.
    const x = Math.floor(box.x);
    const y = Math.floor(box.y);
    clip = {
      x,
      y,
      width: Math.ceil(box.x + box.width) - x,
      height: Math.ceil(box.y + box.height) - y,
    };
  }
  const found = [];
  for (const { find, label, at } of marks) {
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
    found.push({ x: b.x - clip.x, y: b.y - clip.y, w: b.w, h: b.h, text: label(b), at });
  }
  await page.screenshot({ path: file, clip, animations: "disabled" });
  await context.close();
  return { name, w: clip.width, h: clip.height, radius, marks: found };
}
