// ---------- Foundations and components ----------

/** An auto layout frame, or component. */
function stack(name, direction, options) {
  const o = options || {};
  const frame = o.component ? figma.createComponent() : figma.createFrame();
  frame.name = name;
  frame.layoutMode = direction;
  frame.primaryAxisSizingMode = "AUTO";
  frame.counterAxisSizingMode = "AUTO";
  frame.itemSpacing = o.gap || 0;
  const pad = o.pad || [0, 0];
  frame.paddingTop = frame.paddingBottom = pad[0];
  frame.paddingLeft = frame.paddingRight = pad[1];
  frame.counterAxisAlignItems = o.align || "CENTER";
  if (o.justify) frame.primaryAxisAlignItems = o.justify;
  frame.fills = o.fill ? [token(o.fill)] : [];
  if (o.stroke) {
    frame.strokes = [token(o.stroke)];
    frame.strokeWeight = 1;
    frame.strokeAlign = "INSIDE";
  }
  if (o.radius) {
    frame.cornerRadius = o.radius;
    const step = { 6: "sm", 10: "md", 14: "lg" }[o.radius];
    if (step)
      for (const corner of [
        "topLeftRadius",
        "topRightRadius",
        "bottomLeftRadius",
        "bottomRightRadius",
      ])
        frame.setBoundVariable(corner, numbers["radius/" + step]);
  }
  if (o.width) {
    frame[direction === "HORIZONTAL" ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = "FIXED";
    frame.resize(o.width, frame.height);
  }
  if (o.height) {
    frame[direction === "VERTICAL" ? "primaryAxisSizingMode" : "counterAxisSizingMode"] = "FIXED";
    frame.resize(frame.width, o.height);
  }
  if (o.shadow) later(frame.setEffectStyleIdAsync(effectStyles[o.shadow]));
  return frame;
}
const component = (name, direction, options) =>
  stack(name, direction, Object.assign({ component: true }, options));

function add(parent, children) {
  for (const child of children) parent.appendChild(child);
  return parent;
}

function write(text, size, weight, color, options) {
  const o = options || {};
  const node = figma.createText();
  node.fontName = fonts[(o.mono ? "mono" : "sans") + "-" + weight];
  node.characters = text;
  node.name = o.name || text.slice(0, 30);
  node.fontSize = size;
  const style = !o.mono && textStyles.find((s) => s.size === size && s.weight === weight);
  if (style) {
    node.lineHeight = { unit: "PIXELS", value: style.lh };
    node.letterSpacing = { unit: "PIXELS", value: style.ls };
    later(node.setTextStyleIdAsync(style.id));
  }
  node.fills = [token(color, o.key)];
  if (o.width) {
    node.textAutoResize = "HEIGHT";
    node.resize(o.width, node.height);
  }
  return node;
}

function shape(kind, width, height, color, key) {
  const node = kind === "dot" ? figma.createEllipse() : figma.createRectangle();
  node.resize(width, height);
  node.fills = [token(color, key)];
  return node;
}
const dot = (color, size) => shape("dot", size, size, color);

function icon(name, color, size) {
  const source = icons[name];
  const node = source ? source.createInstance() : figma.createFrame();
  if (!source) node.fills = [];
  node.resize(size || 16, size || 16);
  for (const part of node.findAll((c) => "strokes" in c && c.strokes.length > 0))
    part.strokes = [token(color)];
  return node;
}

/** Lets people change a layer's text from the component's panel. */
function textProperty(owner, property, value, layerName) {
  const id = owner.addComponentProperty(property, "TEXT", value);
  for (const node of owner.findAll((c) => c.type === "TEXT" && c.name === layerName))
    node.componentPropertyReferences = { characters: id };
}

function variants(name, page, items) {
  add(page, items);
  const set = figma.combineAsVariants(items, page);
  set.name = name;
  set.layoutMode = "HORIZONTAL";
  set.layoutWrap = "WRAP";
  set.primaryAxisSizingMode = "FIXED";
  set.counterAxisSizingMode = "AUTO";
  set.itemSpacing = 24;
  set.counterAxisSpacing = 24;
  set.paddingTop = set.paddingBottom = set.paddingLeft = set.paddingRight = 24;
  set.resize(1000, set.height);
  set.counterAxisSizingMode = "AUTO";
  set.cornerRadius = 14;
  set.fills = [token("background")];
  return set;
}

function buildIcons(page) {
  const shelf = stack("Icons", "HORIZONTAL", {
    gap: 24,
    pad: [24, 24],
    fill: "background",
    radius: 14,
    width: 1000,
  });
  shelf.layoutWrap = "WRAP";
  shelf.counterAxisSpacing = 24;
  page.appendChild(shelf);
  for (const name of Object.keys(DATA.icons)) {
    const art = figma.createNodeFromSvg(DATA.icons[name]);
    const part = figma.createComponent();
    part.name = "Icon/" + name;
    part.resize(art.width, art.height);
    part.fills = [];
    for (const child of art.children.slice()) {
      part.appendChild(child);
      if ("constraints" in child) child.constraints = { horizontal: "SCALE", vertical: "SCALE" };
    }
    art.remove();
    for (const child of part.findAll((c) => "strokes" in c && c.strokes.length > 0))
      child.strokes = [token("fg-muted")];
    shelf.appendChild(part);
    icons[name] = part;
  }
  return shelf;
}

function buildButtons(page) {
  // Fill, text, and border; then the fills for hover and pressed.
  const looks = {
    Primary: ["accent", "fg-on-accent", null, "accent-hover", "accent-active"],
    Secondary: ["surface-1", "fg", "border", "surface-2", "surface-3"],
    Outline: [null, "fg", "border-strong", "surface-2", "surface-3"],
    Ghost: [null, "fg-muted", null, "surface-2", "surface-3"],
    Danger: ["danger", "fg-on-danger", null, "danger-hover", "danger-active"],
  };
  const sizes = { Small: [32, 12, 13], Medium: [36, 16, 14], Large: [44, 20, 16] };
  const items = [];
  for (const kind of Object.keys(looks))
    for (const size of Object.keys(sizes))
      for (const state of ["Default", "Hover", "Pressed", "Disabled"]) {
        const [fill, ink, stroke, hover, pressed] = looks[kind];
        const [height, pad, type] = sizes[size];
        const item = component(
          "Variant=" + kind + ", Size=" + size + ", State=" + state,
          "HORIZONTAL",
          {
            gap: 8,
            pad: [0, pad],
            radius: 6,
            fill: state === "Hover" ? hover : state === "Pressed" ? pressed : fill,
            stroke,
            height,
            justify: "CENTER",
            shadow: kind === "Secondary" ? "sm" : null,
          },
        );
        add(item, [write("Button", type, 500, ink, { name: "Label" })]);
        if (state === "Disabled") item.opacity = 0.5;
        items.push(item);
      }
  const set = variants("Button", page, items);
  textProperty(set, "Label", "Button", "Label");
  const named = (kind) =>
    items.find((item) => item.name === "Variant=" + kind + ", Size=Medium, State=Default");
  const copy = (kind, text) => {
    const node = named(kind).createInstance();
    const property = Object.keys(node.componentProperties).find((p) => p.startsWith("Label"));
    if (property) node.setProperties({ [property]: text });
    return node;
  };
  return { set, copy };
}

function buildControls(page) {
  const sets = [];
  sets.push(
    variants(
      "Icon button",
      page,
      ["Default", "Hover", "Pressed"].map((state) =>
        add(
          component("State=" + state, "HORIZONTAL", {
            width: 36,
            height: 36,
            radius: 6,
            justify: "CENTER",
            fill: { Hover: "surface-2", Pressed: "surface-3" }[state],
          }),
          [icon("search", "fg-muted")],
        ),
      ),
    ),
  );

  const inputs = [
    ["Default", "border-strong", "surface-1"],
    ["Hover", "fg-subtle", "surface-1"],
    ["Focus", "border-strong", "surface-1"],
    ["Error", "danger", "surface-1"],
    ["Disabled", "border-strong", "surface-2"],
  ].map(([state, stroke, fill]) => {
    const box = stack("Control", "HORIZONTAL", {
      pad: [0, 12],
      radius: 6,
      fill,
      stroke,
      width: 280,
      height: 36,
    });
    add(box, [write("Placeholder", 14, 400, "fg-subtle", { name: "Value" })]);
    if (state === "Focus") {
      // A gap of 2px, then a ring of 2px.
      const ring = (spread, name) => ({
        type: "DROP_SHADOW",
        color: rgba(DATA.tokens.modes[K][name]),
        offset: { x: 0, y: 0 },
        radius: 0,
        spread,
        visible: true,
        blendMode: "NORMAL",
      });
      box.effects = [ring(4, "ring"), ring(2, "background")];
    }
    if (state === "Disabled") box.opacity = 0.6;
    const item = component("State=" + state, "VERTICAL", { gap: 6, align: "MIN" });
    add(item, [write("Label", 13, 500, "fg", { name: "Label" }), box]);
    if (state === "Error")
      add(item, [write("Say what went wrong", 13, 400, "danger-fg", { name: "Message" })]);
    return item;
  });
  sets.push(variants("Input", page, inputs));

  const selects = ["Closed", "Open"].map((state) => {
    const item = component("State=" + state, "VERTICAL", { gap: 4, align: "MIN" });
    const box = stack("Control", "HORIZONTAL", {
      gap: 8,
      pad: [0, 12],
      radius: 6,
      fill: "surface-1",
      stroke: "border-strong",
      width: 220,
      height: 36,
      justify: "SPACE_BETWEEN",
    });
    add(item, [add(box, [write("Anyone", 14, 400, "fg"), icon("chevron-down", "fg-subtle")])]);
    if (state === "Open") {
      const menu = stack("Menu", "VERTICAL", {
        pad: [4, 4],
        radius: 10,
        fill: "surface-1",
        stroke: "border",
        width: 220,
        shadow: "md",
        align: "MIN",
      });
      ["Anyone", "Maya Lindqvist", "Jonas Weber"].forEach((name, i) => {
        const fill = i === 0 ? "surface-2" : null;
        const row = stack("Option", "HORIZONTAL", {
          pad: [0, 10],
          height: 32,
          width: 212,
          radius: 6,
          fill,
        });
        add(menu, [add(row, [write(name, 14, 400, "fg")])]);
      });
      add(item, [menu]);
    }
    return item;
  });
  sets.push(variants("Select", page, selects));

  const switches = [
    ["Off", "surface-3", "border-strong", "fg-muted"],
    ["On", "accent", "accent", "fg-on-accent"],
  ].map(([state, fill, stroke, knob]) =>
    add(
      component("State=" + state, "HORIZONTAL", {
        pad: [0, 4],
        width: 40,
        height: 24,
        radius: 999,
        fill,
        stroke,
        justify: state === "On" ? "MAX" : "MIN",
      }),
      [dot(knob, 16)],
    ),
  );
  sets.push(variants("Switch", page, switches));

  const boxes = [
    ["Off", "surface-1", "border-strong"],
    ["On", "accent", "accent"],
    ["Mixed", "accent", "accent"],
  ].map(([state, fill, stroke]) => {
    const options = { width: 18, height: 18, radius: 5, fill, stroke, justify: "CENTER" };
    const item = component("State=" + state, "HORIZONTAL", options);
    if (state === "On") add(item, [icon("check", "fg-on-accent", 14)]);
    if (state === "Mixed") add(item, [shape("bar", 8, 2, "fg-on-accent")]);
    return item;
  });
  sets.push(variants("Checkbox", page, boxes));
  return sets;
}

function buildDisplay(page) {
  const tones = {
    Neutral: ["surface-3", "fg-muted"],
    Accent: ["accent-soft", "accent-fg"],
    Success: ["success-soft", "success-fg"],
    Warning: ["warning-soft", "warning-fg"],
    Danger: ["danger-soft", "danger-fg"],
    Info: ["info-soft", "info-fg"],
  };
  const pill = (name, tone, text) => {
    const [fill, ink] = tones[tone];
    const item = component(name, "HORIZONTAL", {
      gap: 6,
      pad: [0, 10],
      height: 24,
      radius: 999,
      fill,
    });
    return add(item, [dot(ink, 6), write(text, 12, 500, ink, { name: "Label" })]);
  };
  const badge = variants(
    "Badge",
    page,
    Object.keys(tones).map((tone) => pill("Tone=" + tone, tone, "Badge")),
  );
  textProperty(badge, "Label", "Badge", "Label");
  const status = variants(
    "Status badge",
    page,
    [
      ["Backlog", "Neutral"],
      ["To do", "Neutral"],
      ["In progress", "Accent"],
      ["In review", "Warning"],
      ["Done", "Success"],
    ].map(([name, tone]) => pill("Status=" + name, tone, name)),
  );

  const avatars = [
    ["XS", 20, 9],
    ["S", 24, 10],
    ["M", 32, 12],
    ["L", 44, 14],
    ["XL", 64, 20],
  ].map(([size, d, type]) => {
    const options = { width: d, height: d, radius: 999, fill: "accent-soft", justify: "CENTER" };
    const item = component("Size=" + size, "HORIZONTAL", options);
    return add(item, [write("ML", type, 600, "accent-fg", { name: "Initials" })]);
  });
  const avatar = variants("Avatar", page, avatars);
  return { badge, rest: [status, avatar] };
}

function buildNavigation(page) {
  const rows = [
    ["Default", null, "fg-muted"],
    ["Current", "accent-soft", "accent-fg"],
  ].map(([state, fill, ink]) => {
    const options = { gap: 12, pad: [0, 10], width: 216, height: 36, radius: 6, fill };
    const item = component("State=" + state, "HORIZONTAL", options);
    return add(item, [
      icon("layout-dashboard", ink, 18),
      write("Dashboard", 14, 500, ink, { name: "Label" }),
    ]);
  });
  const sidebar = variants("Sidebar item", page, rows);
  textProperty(sidebar, "Label", "Dashboard", "Label");

  const tabs = [
    ["Default", "fg-muted"],
    ["Current", "accent-fg"],
  ].map(([state, ink]) => {
    const item = component("State=" + state, "VERTICAL", {
      gap: 4,
      width: 76,
      height: 64,
      justify: "CENTER",
    });
    return add(item, [
      icon("layout-dashboard", ink, 20),
      write("Dashboard", 12, 500, ink, { name: "Label" }),
    ]);
  });
  const mobile = variants("Mobile navigation item", page, tabs);

  const underlines = [
    ["Default", "fg-muted"],
    ["Current", "fg"],
  ].map(([state, ink]) => {
    const item = component("State=" + state, "HORIZONTAL", { pad: [0, 12], height: 40 });
    add(item, [write("Overview", 14, 500, ink, { name: "Label" })]);
    if (state === "Current") {
      item.strokes = [token("accent")];
      item.strokeAlign = "INSIDE";
      item.strokeTopWeight = item.strokeLeftWeight = item.strokeRightWeight = 0;
      item.strokeBottomWeight = 2;
    }
    return item;
  });
  return { sidebar, current: rows[1], rest: [mobile, variants("Tab", page, underlines)] };
}

function buildCards(page, buttons) {
  const card = (name, width, gap, pad) =>
    component(name, "VERTICAL", {
      gap,
      pad: [pad, pad],
      width,
      radius: 10,
      fill: "surface-1",
      stroke: "border",
      shadow: "sm",
      align: "MIN",
    });
  const spread = (width, children) =>
    add(stack("Row", "HORIZONTAL", { width, justify: "SPACE_BETWEEN" }), children);
  const key = (color, text) =>
    add(stack("Key", "HORIZONTAL", { gap: 8 }), [
      dot(color, 8),
      write(text, 12, 400, "fg-subtle", { mono: true, name: "Key" }),
    ]);

  const kpi = card("KPI card", 272, 6, 20);
  add(kpi, [
    spread(232, [
      write("Open tasks", 14, 400, "fg-muted", { name: "Label" }),
      icon("list-todo", "fg-subtle"),
    ]),
    write("79", 30, 600, "fg", { name: "Value" }),
    write("23 due in the next 7 days", 13, 400, "fg-muted", { name: "Note" }),
  ]);
  const task = card("Task card", 272, 8, 12);
  const initials = stack("Avatar", "HORIZONTAL", {
    width: 20,
    height: 20,
    radius: 999,
    fill: "accent-soft",
    justify: "CENTER",
  });
  add(task, [
    key("chart-1", "CHK-14"),
    write("Build the express payment sheet", 14, 500, "fg", { name: "Title", width: 248 }),
    spread(248, [
      write("Dec 16", 13, 400, "fg-muted", { name: "Due" }),
      add(initials, [write("JW", 9, 600, "accent-fg", { name: "Initials" })]),
    ]),
  ]);
  const project = card("Project card", 368, 10, 20);
  const track = stack("Progress", "HORIZONTAL", {
    width: 328,
    height: 6,
    radius: 999,
    fill: "surface-3",
  });
  add(project, [
    key("chart-1", "CHK"),
    write("Checkout redesign", 16, 600, "fg", { name: "Name" }),
    write("Cut checkout from five steps to two.", 14, 400, "fg-muted", {
      name: "Summary",
      width: 328,
    }),
    add(track, [shape("bar", 148, 6, "accent")]),
  ]);
  const toast = component("Toast", "HORIZONTAL", {
    gap: 12,
    pad: [14, 16],
    width: 356,
    radius: 10,
    fill: "surface-1",
    stroke: "border",
    shadow: "lg",
  });
  add(toast, [
    icon("circle-check", "success-fg"),
    write("Task deleted", 14, 500, "fg", { name: "Message" }),
  ]);
  const dialog = component("Dialog", "VERTICAL", {
    gap: 20,
    pad: [20, 20],
    width: 512,
    radius: 14,
    fill: "surface-1",
    stroke: "border",
    shadow: "lg",
    align: "MIN",
  });
  const actions = stack("Actions", "HORIZONTAL", { gap: 8, width: 472, justify: "MAX" });
  add(actions, [buttons.copy("Secondary", "Cancel"), buttons.copy("Primary", "Create task")]);
  add(dialog, [
    write("New task", 20, 600, "fg", { name: "Title" }),
    write("Only the title is required.", 14, 400, "fg-muted", { name: "Description" }),
    actions,
  ]);

  const all = [kpi, task, project, dialog, toast];
  add(page, all);
  textProperty(kpi, "Label", "Open tasks", "Label");
  textProperty(kpi, "Value", "79", "Value");
  textProperty(kpi, "Note", "23 due in the next 7 days", "Note");
  textProperty(task, "Title", "Build the express payment sheet", "Title");
  textProperty(project, "Name", "Checkout redesign", "Name");
  textProperty(dialog, "Title", "New task", "Title");
  textProperty(toast, "Message", "Task deleted", "Message");
  return all;
}

async function buildComponents(page) {
  const shelf = buildIcons(page);
  const buttons = buildButtons(page);
  const display = buildDisplay(page);
  const navigation = buildNavigation(page);
  const controls = buildControls(page);
  const cards = buildCards(page, buttons);

  const all = [shelf, buttons.set, display.badge, navigation.sidebar].concat(
    display.rest,
    navigation.rest,
    controls,
    cards,
  );
  let y = 0;
  for (const part of all) {
    const heading = write(part.name, 16, 600, "fg");
    page.appendChild(heading);
    heading.x = part.x = 0;
    heading.y = y;
    part.y = y + 36;
    y += 36 + part.height + 72;
  }

  // The same components in every theme that shares their variables.
  let x = 1160;
  for (const key of Object.keys(modes)) {
    if (modes[key].collection !== modes[K].collection) continue;
    const preview = stack("Preview / " + label(key), "VERTICAL", {
      gap: 20,
      pad: [32, 32],
      fill: "background",
      radius: 14,
      align: "MIN",
    });
    page.appendChild(preview);
    useMode(preview, key);
    add(preview, [
      write(label(key), 20, 600, "fg"),
      buttons.copy("Primary", "New task"),
      buttons.copy("Secondary", "Cancel"),
      display.badge.defaultVariant.createInstance(),
      navigation.current.createInstance(),
    ]);
    add(
      preview,
      cards.slice(0, 3).map((part) => part.createInstance()),
    );
    preview.x = x;
    preview.y = 0;
    x += preview.width + 48;
  }
}

async function buildFoundations(page) {
  const options = { gap: 56, pad: [80, 80], fill: "background", align: "MIN", radius: 14 };
  const board = stack("Foundations", "VERTICAL", options);
  page.appendChild(board);
  const heading = (title, text) =>
    add(stack(title, "VERTICAL", { gap: 10, align: "MIN" }), [
      write(title, 24, 600, "fg"),
      write(text, 14, 400, "fg-muted"),
    ]);
  add(board, [
    add(stack("Title", "VERTICAL", { gap: 8, align: "MIN" }), [
      write("NEXORA Iris", 36, 600, "fg"),
      write("The design system behind NEXORA, taken from the finished app.", 16, 400, "fg-muted"),
    ]),
  ]);

  for (const key of Object.keys(modes)) {
    const block = stack("Colors / " + label(key), "VERTICAL", {
      gap: 16,
      pad: [24, 24],
      radius: 14,
      align: "MIN",
    });
    useMode(block, key);
    block.fills = [token("background", key)];
    const grid = stack("Swatches", "HORIZONTAL", { gap: 12, width: 1320, align: "MIN" });
    grid.layoutWrap = "WRAP";
    grid.counterAxisSpacing = 16;
    for (const name of DATA.tokens.names) {
      const chip = shape("bar", 120, 56, name, key);
      chip.cornerRadius = 6;
      chip.strokes = [token("border", key)];
      add(grid, [
        add(stack(name, "VERTICAL", { gap: 4, align: "MIN" }), [
          chip,
          write(name, 12, 500, "fg", { key }),
          write(DATA.tokens.modes[key][name], 12, 400, "fg-muted", { key, mono: true }),
        ]),
      ]);
    }
    add(board, [add(block, [write("Colors: " + label(key), 20, 600, "fg", { key }), grid])]);
    await pause();
  }

  const type = heading("Typography", "Geist for reading, Geist Mono for IDs and dates.");
  for (const size of Object.keys(DATA.tokens.type).reverse()) {
    const t = DATA.tokens.type[size];
    const text = size + "  " + t.size + "/" + t.lineHeight + "  Ship the launch checklist";
    add(type, [write(text, t.size, 600, "fg")]);
  }
  const space = heading("Spacing", "A 4px grid.");
  const bars = stack("Scale", "HORIZONTAL", { gap: 24, align: "MAX" });
  for (const n of Object.keys(DATA.tokens.spacing)) {
    const side = DATA.tokens.spacing[n];
    add(bars, [
      add(stack(n, "VERTICAL", { gap: 6 }), [
        shape("bar", side, side, "accent"),
        write(String(side), 12, 400, "fg-muted", { mono: true }),
      ]),
    ]);
  }
  add(space, [bars]);
  const shapes = heading("Radius and shadow", "Three of each.");
  const samples = stack("Scale", "HORIZONTAL", { gap: 32 });
  for (const n of ["sm", "md", "lg"]) {
    const radius = DATA.tokens.radius[n];
    const sample = stack(n, "HORIZONTAL", {
      width: 200,
      height: 96,
      justify: "CENTER",
      radius,
      fill: "surface-1",
      stroke: "border",
      shadow: n,
    });
    add(samples, [add(sample, [write(n + ", " + radius + "px", 13, 500, "fg")])]);
  }
  add(shapes, [samples]);
  add(board, [type, space, shapes]);
}

// ---------- Start ----------

/** An empty page. Some Figma plans limit how many there can be, so it may have to share. */
async function pageNamed(name) {
  const first = figma.root.children[0];
  let page = figma.currentPage;
  if (figma.root.children.length === 1 && first.children.length === 0) page = first;
  else {
    try {
      page = figma.createPage();
    } catch (error) {
      note("Your Figma plan limits pages, so some share one");
      await figma.setCurrentPageAsync(page);
      return page;
    }
  }
  page.name = name;
  await figma.setCurrentPageAsync(page);
  return page;
}

async function main() {
  await figma.loadAllPagesAsync();
  if (figma.root.children.some((page) => page.name.startsWith("NEXORA"))) {
    figma.closePlugin("This file already has NEXORA pages. Run this in a new, empty file.");
    return;
  }
  figma.notify("NEXORA: preparing fonts, colors, and styles");
  await loadFonts();
  buildVariables();
  buildStyles();
  const steps = [
    ["NEXORA Foundations", buildFoundations],
    ["NEXORA Components", buildComponents],
  ];
  if (figma.command !== "system") steps.push(["NEXORA Screens", buildScreens]);
  for (const [name, build] of steps) {
    const page = await pageNamed(name);
    try {
      await build(page);
    } catch (error) {
      note(name + " stopped early: " + error.message);
      console.error(error);
    }
    await Promise.all(pending.splice(0));
    await pause();
  }
  for (const problem of problems) console.warn(problem);
  figma.viewport.scrollAndZoomIntoView(figma.currentPage.children);
  const summary = problems.length ? ", with " + problems.length + " notes: " + problems[0] : "";
  figma.closePlugin("NEXORA is ready" + summary);
}

main().catch((error) => {
  console.error(error);
  figma.closePlugin("NEXORA couldn't finish: " + error.message);
});
