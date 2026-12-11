const FONT = { sans: "Geist", mono: "Geist Mono" };
const STYLE_NAMES = { 400: ["Regular"], 500: ["Medium"], 600: ["SemiBold", "Semi Bold"] };
/** The theme that components are drawn in. */
const K = "iris-light";
const fonts = {}; // "sans-400" -> FontName
const modes = {}; // "iris-light" -> { collection, modeId, variables: { accent: Variable } }
const textStyles = [];
const effectStyles = {};
const numbers = {};
const icons = {};
const problems = [];
const pending = [];

const pause = () => new Promise((resolve) => setTimeout(resolve, 0));
const label = (key) =>
  key
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
const note = (text) => {
  if (!problems.includes(text)) problems.push(text);
};
/** Work that can finish later. */
const later = (promise) => pending.push(promise.catch((error) => note(error.message)));

function rgba(hex) {
  const at = (i) => parseInt(hex.slice(i, i + 2), 16) / 255;
  return { r: at(1), g: at(3), b: at(5), a: hex.length === 9 ? at(7) : 1 };
}

// ---------- Fonts ----------

async function loadFonts() {
  const available = await figma.listAvailableFontsAsync();
  const find = (families, names) => {
    for (const family of families)
      for (const name of names) {
        const match = available.find(
          (font) => font.fontName.family === family && font.fontName.style === name,
        );
        if (match) return match.fontName;
      }
    return null;
  };
  for (const kind of ["sans", "mono"])
    for (const weight of [400, 500, 600]) {
      const families = kind === "sans" ? [FONT.sans, "Inter"] : [FONT.mono, "Roboto Mono", "Inter"];
      const font = find(families, STYLE_NAMES[weight]) || find(["Inter"], ["Regular"]);
      if (!font) throw new Error("Neither Geist nor Inter is available");
      if (font.family !== FONT[kind])
        note(FONT[kind] + " isn't available, so another font is used");
      await figma.loadFontAsync(font);
      fonts[kind + "-" + weight] = font;
    }
}

function fontFor(family, weight) {
  const step = weight >= 600 ? 600 : weight >= 500 ? 500 : 400;
  return fonts[(family === "Geist Mono" ? "mono" : "sans") + "-" + step];
}

// ---------- Variables and styles ----------

function startCollection(name, key) {
  const collection = figma.variables.createVariableCollection(name);
  const modeId = collection.modes[0].modeId;
  collection.renameMode(modeId, label(key));
  const variables = {};
  for (const name of DATA.tokens.names) {
    const path = DATA.tokens.groups[name] + "/" + name;
    variables[name] = figma.variables.createVariable(path, collection, "COLOR");
  }
  return { collection, modeId, variables };
}

function buildVariables() {
  let main = null;
  for (const key of Object.keys(DATA.tokens.modes)) {
    let mode;
    if (!main) mode = main = startCollection("NEXORA color", key);
    else {
      try {
        const modeId = main.collection.addMode(label(key));
        mode = { collection: main.collection, modeId, variables: main.variables };
      } catch (error) {
        // Some Figma plans allow fewer modes. The rest get a collection each.
        note("Your Figma plan limits variable modes, so some themes have their own collection");
        mode = startCollection("NEXORA color: " + label(key), key);
      }
    }
    for (const name of DATA.tokens.names)
      mode.variables[name].setValueForMode(mode.modeId, rgba(DATA.tokens.modes[key][name]));
    modes[key] = mode;
  }

  const sizes = figma.variables.createVariableCollection("NEXORA size");
  for (const kind of ["spacing", "radius"])
    for (const name of Object.keys(DATA.tokens[kind])) {
      const variable = figma.variables.createVariable(kind + "/" + name, sizes, "FLOAT");
      variable.setValueForMode(sizes.modes[0].modeId, DATA.tokens[kind][name]);
      numbers[kind + "/" + name] = variable;
    }
}

function buildStyles() {
  for (const size of Object.keys(DATA.tokens.type)) {
    const type = DATA.tokens.type[size];
    const spacing = (parseFloat(type.letterSpacing) || 0) * type.size;
    for (const weight of [400, 500, 600]) {
      const style = figma.createTextStyle();
      style.name =
        "NEXORA/" + size + "/" + { 400: "Regular", 500: "Medium", 600: "SemiBold" }[weight];
      style.fontName = fonts["sans-" + weight];
      style.fontSize = type.size;
      style.lineHeight = { unit: "PIXELS", value: type.lineHeight };
      style.letterSpacing = { unit: "PIXELS", value: spacing };
      textStyles.push({ id: style.id, size: type.size, weight, lh: type.lineHeight, ls: spacing });
    }
  }
  const shadow = (y, radius, spread, a) => ({
    type: "DROP_SHADOW",
    color: { r: 0.17, g: 0.18, b: 0.24, a },
    offset: { x: 0, y },
    radius,
    spread,
    visible: true,
    blendMode: "NORMAL",
  });
  const sets = {
    sm: [shadow(1, 2, 0, 0.06), shadow(1, 1, 0, 0.04)],
    md: [shadow(8, 24, -6, 0.16), shadow(2, 6, 0, 0.06)],
    lg: [shadow(28, 64, -16, 0.28), shadow(6, 16, 0, 0.08)],
  };
  for (const name of Object.keys(sets)) {
    const style = figma.createEffectStyle();
    style.name = "NEXORA/Shadow " + name;
    style.effects = sets[name];
    effectStyles[name] = style.id;
  }
}

// ---------- Colors ----------

/** Which token to choose first when two share a color. */
const ORDER = {
  fill: ["background", "surface-1", "surface-2", "surface-3", "overlay", "accent", "accent-soft"],
  text: ["fg", "fg-muted", "fg-subtle", "accent-fg", "fg-on-accent", "success-fg", "danger-fg"],
  stroke: ["border", "border-strong", "accent", "danger"],
};
const lookups = {};

function tokenFor(hex, role, key) {
  const id = role + key;
  if (!lookups[id]) {
    lookups[id] = {};
    for (const name of ORDER[role].concat(DATA.tokens.names)) {
      const value = DATA.tokens.modes[key][name];
      if (!(value in lookups[id])) lookups[id][value] = name;
    }
  }
  return lookups[id][hex];
}

/** A paint that follows a color variable. */
function token(name, key) {
  const color = rgba(DATA.tokens.modes[key || K][name]);
  // The variable carries any transparency, so it isn't applied twice.
  const paint = { type: "SOLID", color: { r: color.r, g: color.g, b: color.b }, opacity: 1 };
  return figma.variables.setBoundVariableForPaint(paint, "color", modes[key || K].variables[name]);
}

/** A variable if one has this color, or else the color itself. */
function solid(hex, role, key) {
  const name = tokenFor(hex, role, key);
  if (name) return token(name, key);
  const color = rgba(hex);
  return { type: "SOLID", color: { r: color.r, g: color.g, b: color.b }, opacity: color.a };
}

function useMode(node, key) {
  const { collection, modeId } = modes[key];
  if (collection.modes.length > 1) node.setExplicitVariableModeForCollection(collection, modeId);
}
