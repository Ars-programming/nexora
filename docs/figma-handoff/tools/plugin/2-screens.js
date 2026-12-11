// ---------- Screens ----------

function drawText(n, parent, ox, oy, key) {
  const text = figma.createText();
  parent.appendChild(text);
  text.fontName = fontFor(n.f, n.wt);
  text.fontSize = n.z;
  text.lineHeight = { unit: "PIXELS", value: n.lh };
  if (n.ls) text.letterSpacing = { unit: "PIXELS", value: n.ls };
  text.characters = n.t;
  text.fills = [solid(n.c, "text", key)];
  if (n.d) text.textDecoration = n.d === "s" ? "STRIKETHROUGH" : "UNDERLINE";
  if (n.e) {
    // Too long for its space, so it ends in an ellipsis.
    text.textAutoResize = "NONE";
    text.resize(Math.max(n.w, 1), Math.max(n.lh, 1));
    text.textTruncation = "ENDING";
  } else if (n.al === "c") {
    text.textAutoResize = "NONE";
    text.resize(n.w + 2, n.h);
    text.textAlignHorizontal = "CENTER";
  } else {
    text.textAutoResize = "WIDTH_AND_HEIGHT";
  }
  text.x = n.x - ox - (n.al === "c" ? 1 : 0);
  text.y = n.y - oy;
  const style =
    n.f === "Geist" &&
    textStyles.find(
      (s) =>
        s.size === n.z &&
        s.weight === n.wt &&
        Math.abs(s.lh - n.lh) < 0.6 &&
        Math.abs(s.ls - (n.ls || 0)) < 0.06,
    );
  if (style) later(text.setTextStyleIdAsync(style.id));
}

/** Makes an icon's colors follow the variables too. */
function recolor(node, key) {
  const fix = (paints, role) =>
    paints.map((paint) => {
      if (paint.type !== "SOLID") return paint;
      const part = (c) =>
        Math.round(paint.color[c] * 255)
          .toString(16)
          .padStart(2, "0");
      const name = tokenFor("#" + part("r") + part("g") + part("b"), role, key);
      if (!name) return paint;
      return figma.variables.setBoundVariableForPaint(paint, "color", modes[key].variables[name]);
    });
  for (const child of node.findAll((c) => "fills" in c && "strokes" in c)) {
    if (Array.isArray(child.fills) && child.fills.length) child.fills = fix(child.fills, "fill");
    if (child.strokes.length) child.strokes = fix(child.strokes, "stroke");
  }
}

function place(node, n, parent, ox, oy) {
  parent.appendChild(node);
  node.x = n.x - ox;
  node.y = n.y - oy;
}

function drawGraphic(n, parent, ox, oy, key) {
  const node = figma.createNodeFromSvg(DATA.svgs[n.s]);
  place(node, n, parent, ox, oy);
  node.name = n.n ? "Icon/" + n.n : "Graphic";
  node.clipsContent = false;
  recolor(node, key);
}

function drawImage(n, parent, ox, oy) {
  const picture = figma.createRectangle();
  picture.name = "Screenshot";
  picture.resize(n.w, n.h);
  place(picture, n, parent, ox, oy);
  const image = figma.createImage(figma.base64Decode(DATA.images[n.img]));
  picture.fills = [{ type: "IMAGE", scaleMode: "FILL", imageHash: image.hash }];
}

function drawFrame(n, parent, ox, oy, key) {
  const frame = figma.createFrame();
  frame.name = n.n;
  frame.resize(Math.max(n.w, 0.01), Math.max(n.h, 0.01));
  place(frame, n, parent, ox, oy);

  const fills = [];
  if (n.bg) fills.push(solid(n.bg, "fill", key));
  if (n.glow) {
    const { r, g, b } = rgba(n.glow);
    const stop = (position, a) => ({ position, color: { r, g, b, a } });
    // An ellipse centered at 50% 40%, reaching 60% of each side.
    const gradientTransform = [
      [1 / 1.2, 0, 0.5 - 0.5 / 1.2],
      [0, 1 / 1.2, 0.5 - 0.4 / 1.2],
    ];
    const gradientStops = [stop(0, 0.18), stop(1, 0)];
    fills.push({ type: "GRADIENT_RADIAL", gradientTransform, gradientStops });
  }
  frame.fills = fills;
  frame.clipsContent = Boolean(n.clip);

  if (n.rad && n.rad.length === 1) frame.cornerRadius = n.rad[0];
  else if (n.rad) {
    frame.topLeftRadius = n.rad[0];
    frame.topRightRadius = n.rad[1];
    frame.bottomRightRadius = n.rad[2];
    frame.bottomLeftRadius = n.rad[3];
  }
  if (n.bw) {
    frame.strokes = [solid(n.bc, "stroke", key)];
    frame.strokeAlign = "INSIDE";
    if (n.bw.every((width) => width === n.bw[0])) frame.strokeWeight = n.bw[0];
    else {
      frame.strokeTopWeight = n.bw[0];
      frame.strokeRightWeight = n.bw[1];
      frame.strokeBottomWeight = n.bw[2];
      frame.strokeLeftWeight = n.bw[3];
    }
    if (n.dash) frame.dashPattern = [4, 3];
  }
  if (n.sh)
    frame.effects = n.sh.map((s) => ({
      type: s.i ? "INNER_SHADOW" : "DROP_SHADOW",
      color: rgba(s.c),
      offset: { x: s.x, y: s.y },
      radius: s.b,
      spread: n.bg ? s.s : 0,
      visible: true,
      blendMode: "NORMAL",
    }));
  if (n.o) frame.opacity = n.o;
  drawAll(n.ch, frame, n.x, n.y, key);
}

const drawers = { t: drawText, s: drawGraphic, i: drawImage, f: drawFrame };

function drawAll(nodes, parent, ox, oy, key) {
  for (const n of nodes) {
    try {
      drawers[n.k](n, parent, ox, oy, key);
    } catch (error) {
      note("A layer in " + parent.name + " was skipped: " + error.message);
    }
  }
}

function drawScreen(screen) {
  const key = screen.accent + "-" + screen.theme;
  const frame = figma.createFrame();
  const variant = screen.dir === "accents" ? label(screen.accent) : screen.width;
  frame.name = [screen.dir, variant, label(screen.theme)].join(" / ");
  frame.resize(screen.w, screen.h);
  frame.fills = [token("background", key)];
  frame.clipsContent = true;
  useMode(frame, key);
  const [count, gutterSize, offset] = { 1440: [12, 24, 32], 768: [8, 16, 24], 375: [4, 16, 16] }[
    screen.width
  ];
  const color = { r: 0.32, g: 0.32, b: 0.85, a: 0.08 };
  frame.layoutGrids = [
    { pattern: "COLUMNS", alignment: "STRETCH", count, gutterSize, offset, visible: false, color },
  ];
  drawAll(screen.ch, frame, 0, 0, key);
  return frame;
}

async function buildScreens(page) {
  let top = 0;
  let done = 0;
  const names = Array.from(new Set(DATA.screens.map((screen) => screen.dir)));
  for (const name of names) {
    const section = figma.createSection();
    section.name = name;
    page.appendChild(section);
    let y = 100;
    let widest = 0;
    for (const theme of ["light", "dark"]) {
      let x = 100;
      let tallest = 0;
      for (const screen of DATA.screens.filter((s) => s.dir === name && s.theme === theme)) {
        const frame = drawScreen(screen);
        section.appendChild(frame);
        frame.x = x;
        frame.y = y;
        x += screen.w + 100;
        tallest = Math.max(tallest, screen.h);
        done += 1;
        figma.notify("NEXORA: " + done + " of " + DATA.screens.length + " screens", {
          timeout: 900,
        });
        await Promise.all(pending.splice(0));
        await pause();
      }
      widest = Math.max(widest, x);
      y += tallest + 100;
    }
    section.resizeWithoutConstraints(widest, y);
    section.x = 0;
    section.y = top;
    top += y + 200;
  }
}
