/* eslint-disable @typescript-eslint/no-unused-expressions, @typescript-eslint/no-unused-vars */
/* Runs in the page. Reads what is on screen into a tree of simple layers. */
window.__extract = function () {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 1;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  const cache = new Map();
  const hex2 = (n) => Math.round(n).toString(16).padStart(2, "0");
  /** Any CSS color as #rrggbb or #rrggbbaa, or null if it can't be seen. */
  function color(css) {
    if (!css || css === "none" || css === "transparent") return null;
    if (cache.has(css)) return cache.get(css);
    const at = (alphaTest) => {
      ctx.clearRect(0, 0, 1, 1);
      ctx.fillStyle = alphaTest;
      ctx.fillRect(0, 0, 1, 1);
      return ctx.getImageData(0, 0, 1, 1).data;
    };
    let [r, g, b, a] = at(css);
    const m = /\/\s*([\d.]+%?)\s*\)$/.exec(css);
    if (a > 0 && a < 255 && m) {
      // Drawn solid first, since faint colors lose precision.
      [r, g, b] = at(css.replace(/\s*\/\s*[\d.]+%?\s*\)$/, ")"));
    }
    const out = a === 0 ? null : "#" + hex2(r) + hex2(g) + hex2(b) + (a < 255 ? hex2(a) : "");
    cache.set(css, out);
    return out;
  }
  window.__color = color;
  const n1 = (v) => Math.round(v * 100) / 100;
  const px = (v) => parseFloat(v) || 0;
  function shadows(css) {
    if (!css || css === "none") return [];
    return css
      .split(/,(?![^(]*\))/)
      .map((part) => {
        const c = /(oklch|rgba?|color|lab|oklab)\([^)]*\)/.exec(part);
        const nums = part.replace(c ? c[0] : "", "").match(/-?[\d.]+px/g) || [];
        const [x, y, blur, spread] = nums.map(px);
        return {
          x,
          y,
          b: blur || 0,
          s: spread || 0,
          i: /inset/.test(part) ? 1 : 0,
          c: color(c ? c[0] : null),
        };
      })
      .filter((s) => s.c && (s.x || s.y || s.b || s.s));
  }
  function ascent(cs) {
    ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    return ctx.measureText("x").fontBoundingBoxAscent;
  }
  function decoration(el) {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const cs = getComputedStyle(e);
      if (cs.textDecorationLine.includes("line-through")) return "s";
      if (cs.textDecorationLine.includes("underline"))
        return color(cs.textDecorationColor) ? "u" : 0;
      if (cs.display !== "inline") break;
    }
    return 0;
  }
  function textStyle(cs) {
    const size = px(cs.fontSize);
    return {
      f: /mono/i.test(cs.fontFamily.split(",")[0]) ? "Geist Mono" : "Geist",
      z: size,
      wt: +cs.fontWeight,
      lh: cs.lineHeight === "normal" ? n1(size * 1.2) : n1(px(cs.lineHeight)),
      ls: cs.letterSpacing === "normal" ? 0 : n1(px(cs.letterSpacing)),
      c: color(cs.color),
    };
  }
  const apply = (text, cs) => (cs.textTransform === "uppercase" ? text.toUpperCase() : text);

  function textNode(node, clip) {
    const raw = node.nodeValue;
    if (!/\S/.test(raw)) return null;
    const el = node.parentElement;
    const cs = getComputedStyle(el);
    const style = textStyle(cs);
    if (!style.c) return null;
    const range = document.createRange();
    const lines = [];
    const words = /\S+\s*/g;
    let m;
    while ((m = words.exec(raw))) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].trimEnd().length);
      const r = range.getClientRects()[0];
      if (!r || !r.width) continue;
      let line = lines.at(-1);
      if (!line || Math.abs(line.y - r.top) > 3)
        lines.push((line = { y: r.top, h: r.height, x: r.left, r: r.right, t: "" }));
      line.r = Math.max(line.r, r.right);
      line.t += apply(m[0].replace(/\s+/g, " "), cs);
    }
    if (!lines.length) return null;
    let trunc = 0;
    const box = el.closest('[class*="truncate"]') || el;
    const bcs = getComputedStyle(box);
    const br = box.getBoundingClientRect();
    if (
      bcs.textOverflow === "ellipsis" &&
      bcs.overflowX === "hidden" &&
      lines.length === 1 &&
      lines[0].r > br.right + 0.5
    ) {
      trunc = 1;
      range.selectNodeContents(node);
      let end = raw.length;
      const dots = style.z * 0.75;
      for (; end > 0; end--) {
        range.setEnd(node, end);
        if (range.getBoundingClientRect().right + dots <= br.right) break;
      }
      lines[0].cut = apply(raw.slice(0, end).trim(), cs) + "…";
      lines[0].r = br.right;
    }
    // Lines past the bottom of a clamped or scrolling box can't be seen.
    const seen = lines.filter(
      (l) => l.y + l.h / 2 < clip.b && l.y + l.h / 2 > clip.t && l.x < clip.r && l.r > clip.l,
    );
    if (!seen.length) return null;
    const a = ascent(cs);
    const x = Math.min(...seen.map((l) => l.x));
    const w = Math.max(...seen.map((l) => l.r)) - x;
    return {
      k: "t",
      ...style,
      x: n1(x),
      w: n1(w),
      y: n1(seen[0].y + seen[0].h / 2 - style.lh / 2),
      h: n1(seen.length * style.lh),
      d: decoration(el) || undefined,
      al: cs.textAlign === "center" && seen.length > 1 ? "c" : undefined,
      e: trunc || undefined,
      L: seen.map((l) => ({
        t: l.t.trim(),
        q: l.cut,
        x: n1(l.x),
        w: n1(l.r - l.x),
        b: n1(l.y + a),
      })),
    };
  }

  function svgNode(el, clip) {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return [];
    const texts = [];
    const clone = el.cloneNode(true);
    const all = [el, ...el.querySelectorAll("*")];
    const copies = [clone, ...clone.querySelectorAll("*")];
    const drop = [];
    all.forEach((src, i) => {
      const cs = getComputedStyle(src);
      const dst = copies[i];
      if (src.tagName === "text") {
        const tr = src.getBoundingClientRect();
        const style = textStyle(cs);
        style.c = color(cs.fill);
        if (tr.width && style.c) {
          style.lh = n1(tr.height);
          texts.push({
            k: "t",
            ...style,
            x: n1(tr.left),
            y: n1(tr.top),
            w: n1(tr.width),
            h: n1(tr.height),
            L: [
              { t: src.textContent, x: n1(tr.left), w: n1(tr.width), b: n1(tr.top + ascent(cs)) },
            ],
          });
        }
        drop.push(dst);
        return;
      }
      if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0")
        return void drop.push(dst);
      for (const p of [
        "class",
        "style",
        "role",
        "tabindex",
        "data-slot",
        "aria-hidden",
        "aria-label",
      ])
        dst.removeAttribute(p);
      for (const p of ["fill", "stroke"]) {
        const v = cs[p];
        if (v.startsWith("url"))
          dst.setAttribute(p, v.replace(/url\("?[^#]*#([^")]*)"?\).*/, "url(#$1)"));
        else {
          const c = color(v);
          dst.setAttribute(p, c ? c.slice(0, 7) : "none");
          if (c && c.length === 9)
            dst.setAttribute(p + "-opacity", n1(parseInt(c.slice(7), 16) / 255));
        }
      }
      for (const p of [
        "stroke-width",
        "stroke-linecap",
        "stroke-linejoin",
        "opacity",
        "fill-opacity",
        "stroke-opacity",
        "stroke-dasharray",
      ]) {
        const v = cs.getPropertyValue(p);
        if (
          v &&
          v !== "none" &&
          !(p.endsWith("opacity") && v === "1") &&
          !(p === "fill-opacity" && dst.hasAttribute(p))
        )
          dst.setAttribute(p, v.replace("px", ""));
      }
      if (src.tagName === "stop") {
        const c = color(cs.stopColor);
        dst.setAttribute("stop-color", c ? c.slice(0, 7) : "#000000");
        const alpha =
          (c && c.length === 9 ? parseInt(c.slice(7), 16) / 255 : c ? 1 : 0) *
          parseFloat(cs.stopOpacity || "1");
        dst.setAttribute("stop-opacity", n1(alpha));
      }
    });
    drop.forEach((d) => d.remove());
    clone.querySelectorAll("title, desc").forEach((d) => d.remove());
    // Charts leave their own settings behind as attributes.
    for (const part of [clone, ...clone.querySelectorAll("*")])
      for (const { name, value } of [...part.attributes])
        if (
          /var\(|oklch|currentColor/.test(value) ||
          (/^(cx|cy|name|tabindex)$/.test(name) && /svg|path/i.test(part.tagName))
        )
          part.removeAttribute(name);
    clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    clone.setAttribute("width", n1(r.width));
    clone.setAttribute("height", n1(r.height));
    if (!clone.getAttribute("viewBox"))
      clone.setAttribute("viewBox", `0 0 ${n1(r.width)} ${n1(r.height)}`);
    const hit = r.left < clip.r && r.right > clip.l && r.top < clip.b && r.bottom > clip.t;
    return hit
      ? [
          {
            k: "s",
            x: n1(r.left),
            y: n1(r.top),
            w: n1(r.width),
            h: n1(r.height),
            n: el.getAttribute("class")?.match(/lucide-([a-z0-9-]+)/)?.[1],
            s: clone.outerHTML,
          },
          ...texts,
        ]
      : [];
  }

  let images = 0;
  let pseudo = [];
  function walk(el, clip) {
    if (
      ["SCRIPT", "STYLE", "TEMPLATE", "NOSCRIPT", "NEXT-ROUTE-ANNOUNCER", "TITLE"].includes(
        el.tagName,
      )
    )
      return [];
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.opacity === "0") return [];
    const r = el.getBoundingClientRect();
    if (el.tagName !== "BODY" && cs.position === "absolute" && r.width <= 1.5 && r.height <= 1.5)
      return [];
    if (cs.clipPath === "inset(50%)") return [];
    const hidden = cs.visibility === "hidden";
    // Positioned elements are painted over the ones around them, even without a z-index.
    const z = cs.zIndex !== "auto" ? parseInt(cs.zIndex) : cs.position === "static" ? 0 : 0.5;
    const tag = el.tagName.toLowerCase();
    if (tag === "svg") return hidden ? [] : svgNode(el, clip).map((n) => ({ ...n, _z: z }));
    if (tag === "img") {
      if (!r.width) return [];
      el.setAttribute("data-handoff-img", images);
      return [
        {
          k: "i",
          x: n1(r.left),
          y: n1(r.top),
          w: n1(r.width),
          h: n1(r.height),
          img: images++,
          n: "Screenshot",
          _z: z,
        },
      ];
    }
    const clips = cs.overflowX !== "visible" || cs.overflowY !== "visible";
    const fixed = cs.position === "fixed";
    const base = fixed ? { l: 0, t: 0, r: innerWidth, b: innerHeight } : clip;
    const inner =
      clips && tag !== "body"
        ? {
            l: Math.max(base.l, r.left),
            t: Math.max(base.t, r.top),
            r: Math.min(base.r, r.right),
            b: Math.min(base.b, r.bottom),
          }
        : base;
    if (
      r.width &&
      r.height &&
      (r.left >= base.r || r.right <= base.l || r.top >= base.b || r.bottom <= base.t)
    )
      return [];

    let kids = [];
    if (tag === "input" || tag === "textarea") {
      const isDate = el.type === "date";
      const value = isDate
        ? el.value
          ? el.value.replace(/(\d+)-(\d+)-(\d+)/, "$2/$3/$1")
          : "mm/dd/yyyy"
        : el.value || el.placeholder;
      if (el.type !== "radio" && el.type !== "checkbox" && el.type !== "file" && value) {
        const style = textStyle(cs);
        if (!el.value && !isDate) style.c = color(getComputedStyle(el, "::placeholder").color);
        if (tag === "input") style.lh = n1(style.z * 1.5);
        const x = r.left + px(cs.paddingLeft) + px(cs.borderLeftWidth);
        const y =
          tag === "input" ? r.top + r.height / 2 - style.lh / 2 : r.top + px(cs.paddingTop) + 1;
        ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        if (tag === "textarea") {
          const room = r.width - px(cs.paddingLeft) - px(cs.paddingRight) - 2;
          const L = [];
          for (const word of value.split(/\s+/)) {
            const last = L.at(-1);
            if (last && ctx.measureText(last + " " + word).width <= room)
              L[L.length - 1] += " " + word;
            else L.push(word);
          }
          const first = ctx.measureText("x");
          const b0 =
            y + style.lh / 2 + (first.fontBoundingBoxAscent - first.fontBoundingBoxDescent) / 2;
          kids.push({
            k: "t",
            ...style,
            x: n1(x),
            y: n1(y),
            w: n1(room),
            h: n1(style.lh * L.length),
            L: L.map((t, i) => ({
              t,
              x: n1(x),
              w: n1(ctx.measureText(t).width),
              b: n1(b0 + i * style.lh),
            })),
            _z: 0,
          });
        } else {
          const mt = ctx.measureText(value);
          const b = y + style.lh / 2 + (mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2;
          kids.push({
            k: "t",
            ...style,
            x: n1(x),
            y: n1(y),
            w: n1(mt.width + 1),
            h: style.lh,
            L: [{ t: value, x: n1(x), w: n1(mt.width + 1), b: n1(b) }],
            _z: 0,
          });
          if (isDate)
            kids.push({
              k: "s",
              n: "calendar",
              x: n1(r.right - 30),
              y: n1(r.top + r.height / 2 - 8),
              w: 16,
              h: 16,
              _z: 0,
              s: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16"><path d="M2.5 3h11v10.5h-11zM2.5 4.8h11M5 1.5v2M11 1.5v2" fill="none" stroke="${style.c.slice(0, 7)}" stroke-width="1.6"/></svg>`,
            });
        }
      }
    } else {
      for (const child of el.childNodes) {
        if (child.nodeType === 3 && !hidden) {
          const t = textNode(child, inner);
          if (t) kids.push({ ...t, _z: 0 });
        } else if (child.nodeType === 1) kids.push(...walk(child, inner));
      }
    }
    for (const which of ["::before", "::after"]) {
      const p = getComputedStyle(el, which);
      if (p.content === "none" || p.content === "normal" || p.display === "none") continue;
      const bg = color(p.backgroundColor);
      if (!bg) continue;
      const w = px(p.width),
        h = px(p.height);
      if (p.position === "absolute" && w && h) {
        kids.push({
          k: "f",
          n: "Indicator",
          x: n1(r.left + px(cs.borderLeftWidth) + px(p.left)),
          y: n1(r.top + px(cs.borderTopWidth) + px(p.top)),
          w,
          h,
          bg,
          rad: [Math.min(px(p.borderTopLeftRadius), h / 2)],
          ch: [],
          _z: 0,
        });
      } else pseudo.push(el.className);
    }
    kids = kids
      .map((k, i) => [k, i])
      .sort((a, b) => a[0]._z - b[0]._z || a[1] - b[1])
      .map(([k]) => k);

    const node = { k: "f", x: n1(r.left), y: n1(r.top), w: n1(r.width), h: n1(r.height) };
    let visible = false;
    if (!hidden && r.width && r.height) {
      const bg = color(cs.backgroundColor);
      if (bg && tag !== "body") ((node.bg = bg), (visible = true));
      if (cs.backgroundImage.includes("radial-gradient"))
        ((node.glow = color(
          getComputedStyle(document.documentElement).getPropertyValue("--accent"),
        )),
          (visible = true));
      const sides = ["Top", "Right", "Bottom", "Left"].map((s) =>
        cs[`border${s}Style`] === "none"
          ? [0, null]
          : [px(cs[`border${s}Width`]), color(cs[`border${s}Color`])],
      );
      if (sides.some(([w, c]) => w && c)) {
        node.bw = sides.map(([w, c]) => (c ? w : 0));
        node.bc = sides.find(([w, c]) => w && c)[1];
        if (cs.borderTopStyle === "dashed") node.dash = 1;
        visible = true;
      }
      const sh = shadows(cs.boxShadow);
      if (sh.length) ((node.sh = sh), (visible = true));
      const rad = ["TopLeft", "TopRight", "BottomRight", "BottomLeft"].map((c) =>
        n1(Math.min(px(cs[`border${c}Radius`]), r.width / 2, r.height / 2)),
      );
      if (rad.some(Boolean)) node.rad = rad.every((v) => v === rad[0]) ? [rad[0]] : rad;
      if (clips && tag !== "body" && kids.length)
        ((node.clip = 1),
          (visible =
            visible ||
            el.scrollWidth > el.clientWidth + 1 ||
            el.scrollHeight > el.clientHeight + 1 ||
            node.rad));
      if (+cs.opacity < 1) ((node.o = n1(+cs.opacity)), (visible = true));
    }
    const slot = el.getAttribute("data-slot");
    const label = el.getAttribute("aria-label");
    const semantic =
      r.width &&
      r.height &&
      (["header", "nav", "main", "aside", "footer", "section", "article", "button"].includes(tag) ||
        (slot && kids.length));
    if (visible || (semantic && kids.length)) {
      node.n =
        (slot ||
          ([
            "header",
            "nav",
            "main",
            "aside",
            "footer",
            "section",
            "article",
            "button",
            "a",
            "li",
            "ul",
          ].includes(tag)
            ? tag
            : "frame")) + (label && label.length < 50 ? ": " + label : "");
      node.ch = kids.map(({ _z, ...k }) => k);
      return [{ ...node, _z: z }];
    }
    return z ? kids.map((k) => ({ ...k, _z: Math.max(z, k._z) })) : kids;
  }
  const full = { l: 0, t: 0, r: innerWidth, b: innerHeight };
  const kids = walk(document.body, full).map(({ _z, ...k }) => k);
  return {
    w: innerWidth,
    h: innerHeight,
    bg: color(getComputedStyle(document.body).backgroundColor),
    ch: kids,
    images,
    pseudo,
  };
};
