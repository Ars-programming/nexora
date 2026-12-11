/* What is on each board. */

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

export function boards(shots, tokens) {
  /** A picture of the app, like a frame in Figma. `crop` cuts it off at a height. */
  const frame = (name, label, { w, crop, marks = true } = {}) => {
    const shot = shots[name];
    const width = w ?? 1248;
    const scale = width / shot.w;
    const height = Math.round(Math.min(shot.h * scale, crop ?? Infinity));
    const pins = marks
      ? shot.marks
          .filter((m) => m.y * scale < height - 20)
          .map((m) => {
            // Text gets some room.
            const o = m.out ?? 0;
            const top = m.y * scale - o;
            const tall = Math.min(m.h * scale + o * 2, height - top - 2);
            const at = `left:${m.x * scale - o}px;top:${top}px;width:${m.w * scale + o * 2}px;height:${tall}px`;
            return `<div class="mark" style="${at}"><span class="pill ${m.at}">${esc(m.text)}</span></div>`;
          })
          .join("")
      : "";
    return `<figure style="width:${width}px"><figcaption>${esc(label)}</figcaption><div class="frame${crop ? " cut" : ""}" style="height:${height}px"><img src="${name}.png" style="width:${width}px">${pins}</div></figure>`;
  };
  const row = (...items) => `<div class="row">${items.join("")}</div>`;
  const note = (title, text) => `<div class="note"><h3>${title}</h3><p>${text}</p></div>`;
  const notes = (...items) => `<div class="notes">${items.join("")}</div>`;
  const heading = (title, text) => `<div class="heading"><h2>${title}</h2><p>${text}</p></div>`;
  const desk = (name, label, options) => frame(name, `Desktop / ${label} — 1440`, options);
  const phone = (name, label, w) => frame(name, `Mobile / ${label} — 375`, { w });

  const color = tokens.collections.find(({ name }) => name === "Color").variables;
  const hex = (token, mode) =>
    color.find(({ name }) => name.endsWith("/" + token)).valuesByMode[mode];
  const swatches = (mode, names) =>
    `<div class="swatches">${names
      .map(
        (n) =>
          `<div><i style="background:${hex(n, mode)}"></i><b>${n}</b><code>${hex(n, mode)}</code></div>`,
      )
      .join("")}</div>`;
  const palette = (mode) =>
    `<div class="palette" style="background:${hex("background", mode)};color:${hex("fg", mode)};--line:${hex("border", mode)};--muted:${hex("fg-muted", mode)}">${[
      ["background", "surface-1", "surface-2", "surface-3", "border", "border-strong"],
      ["fg", "fg-muted", "fg-subtle", "accent", "accent-soft", "accent-fg"],
      ["success", "warning", "danger", "info", "chart-5", "chart-6"],
    ]
      .map((names) => swatches(mode, names))
      .join("")}</div>`;
  const accents = ["Iris", "Ocean", "Emerald", "Amber", "Rose"];
  const accentRow = accents
    .map(
      (a) =>
        `<div class="accent"><i style="background:linear-gradient(90deg,${hex("accent", `${a} Light`)} 50%,${hex("accent", `${a} Dark`)} 50%)"></i><b>${a}</b><code>${hex("accent", `${a} Light`)} · ${hex("accent", `${a} Dark`)}</code></div>`,
    )
    .join("");
  const type = Object.entries(tokens.textStyles)
    .reverse()
    .map(
      ([name, t]) =>
        `<div class="type"><code>${name} · ${t.size}/${t.lineHeight}</code><span style="font-size:${t.size}px;line-height:${t.lineHeight}px;letter-spacing:${t.letterSpacing}">Ship the launch checklist</span></div>`,
    )
    .join("");
  const size = (group) => tokens.collections.find(({ name }) => name === group).variables;
  const iris = (token) => hex(token, "Iris Light");
  const pins = shots.card.marks
    .map((m, i) => {
      const s = 620 / shots.card.w;
      return `<b class="pin" style="left:${m.x * s - 27}px;top:${(m.y + m.h / 2) * s - 11}px">${i + 1}</b>`;
    })
    .join("");

  return [
    {
      file: "01-brand-design-system",
      title: "Brand and design system",
      text: "Nexora Iris: warm paper and cool ink by day, blue graphite by night, and one confident accent.",
      body: [
        `<div class="brand"><div class="lockup"><svg viewBox="0 0 32 32" width="112" fill="none"><rect width="32" height="32" rx="9" fill="${iris("accent")}"/><path d="M10 22V10l12 12V10" stroke="${iris("fg-on-accent")}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg><span>NEXORA</span></div>${notes(
          note(
            "One idea: the iris",
            "Focus, precision, and light. The accent appears only where it helps: the main action, the current page, and progress.",
          ),
          note(
            "Built on OKLCH",
            "Colors are named for their job. An accent is little more than a hue, so five accents and two themes stay in balance.",
          ),
        )}</div>`,
        heading("Color", "Iris accent, in both themes"),
        row(palette("Iris Light"), palette("Iris Dark")),
        heading("Accents", "Light and dark"),
        `<div class="accents">${accentRow}</div>`,
        row(
          `<div class="panel" style="flex:1.5"><h2>Typography</h2><p class="sub">Geist, with Geist Mono for IDs and dates</p>${type}</div>`,
          `<div class="panel" style="flex:1"><h2>Spacing</h2><p class="sub">A 4px grid</p><div class="spaces">${size(
            "Spacing",
          )
            .map(
              (v) =>
                `<div><i style="width:${v.valuesByMode.Value}px;height:${v.valuesByMode.Value}px;background:${iris("accent")}"></i><code>${v.valuesByMode.Value}</code></div>`,
            )
            .join(
              "",
            )}</div><h2 style="margin-top:36px">Radius and shadow</h2><div class="radii">${size(
            "Radius",
          )
            .map(
              (v) =>
                `<div style="border-radius:${v.valuesByMode.Value}px;box-shadow:${tokens.effectStyles.light[v.name.split("/")[1]]}">${v.valuesByMode.Value}px</div>`,
            )
            .join("")}</div></div>`,
        ),
        heading("In use", "The same parts, in both themes"),
        row(
          desk("dashboard-light", "Light", { w: 608, marks: false }),
          desk("dashboard-dark", "Dark", { w: 608, marks: false }),
        ),
      ],
    },
    {
      file: "02-landing-page",
      title: "Landing page",
      text: "One promise, one action, and the product itself as the picture.",
      body: [
        desk("landing", "Landing page"),
        notes(
          note(
            "Show, don't tell",
            "The picture is the real dashboard, in the visitor's own theme.",
          ),
          note(
            "One thing to do",
            "A single primary button leads straight into the workspace. There is nothing to sign up for.",
          ),
          note(
            "A little light",
            "The accent glows softly behind the headline, and nothing else competes with it.",
          ),
        ),
        row(
          desk("landing-dark", "Dark theme", { w: 712 }),
          frame("landing-tablet", "Tablet / Landing page — 768", { w: 300, crop: 445 }),
          frame("landing-phone", "Mobile / Landing — 375", { w: 172, crop: 445 }),
        ),
      ],
    },
    {
      file: "03-dashboard",
      title: "Dashboard",
      text: "Where things stand, and what needs attention. Every number leads to the tasks behind it.",
      body: [
        desk("dashboard", "Dashboard"),
        notes(
          note(
            "Numbers first",
            "Four figures answer the first question. Charts explain how things got there.",
          ),
          note(
            "Nothing is a dead end",
            "Each figure links to the work behind it, so the totals can always be checked.",
          ),
          note(
            "Charts anyone can read",
            "Colors were checked for color blindness, and every chart is also available as text.",
          ),
        ),
        row(
          desk("dashboard-dark", "Dark theme", { w: 660 }),
          frame("dashboard-tablet", "Tablet / Dashboard — 768", { w: 309 }),
          phone("dashboard-phone", "Dashboard", 190),
        ),
      ],
    },
    {
      file: "04-projects",
      title: "Projects",
      text: "Everything under way, from a glance at the whole portfolio down to a single project.",
      body: [
        desk("projects", "Projects"),
        notes(
          note(
            "Health before detail",
            "Status, progress, and the due date are in the same place on every card.",
          ),
          note(
            "The whole card is the link",
            "A large target for a mouse or thumb, with one stop for a keyboard.",
          ),
          note(
            "The address remembers",
            "Search, filters, and tabs are kept in the URL, so a view can be shared.",
          ),
        ),
        desk("project", "Project details"),
        row(
          desk("projects-dark", "Dark theme", { w: 752 }),
          phone("projects-phone", "Projects", 216),
          phone("project-phone", "Project details", 216),
        ),
      ],
    },
    {
      file: "05-kanban-board",
      title: "Kanban board",
      text: "Move work along by mouse, touch, or keyboard. Changes show at once, and can be undone.",
      body: [
        desk("board", "Board, dragging a card"),
        row(
          `<figure style="width:620px"><figcaption>Component / Task card</figcaption><div class="anatomy"><img src="card.png" style="width:620px">${pins}</div></figure>`,
          `<div class="legend"><h2>Anatomy of a card</h2><ol>${shots.card.marks.map((m) => `<li>${esc(m.text)}</li>`).join("")}</ol><p>Status and priority each have a shape as well as a color, so neither depends on color alone.</p></div>`,
        ),
        row(desk("drawer", "Task details", { w: 608 }), desk("new-task", "New task", { w: 608 })),
        notes(
          note(
            "Dragging is optional",
            "A card can also be moved with arrow keys or from its menu. Each move is announced to screen readers.",
          ),
          note("Details without leaving", "A task opens over the board and has its own address."),
          note("Fast to add", "Press C anywhere. Only a title is required."),
        ),
      ],
    },
    {
      file: "06-calendar",
      title: "Calendar",
      text: "Deadlines by month or week on a desk, and as a list on a phone.",
      body: [
        desk("calendar", "Calendar, month"),
        row(
          desk("calendar-week", "Calendar, week", { w: 924 }),
          phone("calendar-phone", "Calendar", 267),
        ),
        notes(
          note(
            "Drag to reschedule",
            "Drop a task on another day to change its date. Undo is one click away.",
          ),
          note(
            "A different shape for phones",
            "Seven columns don't fit 375px, so each day becomes a heading with its tasks below.",
          ),
          note(
            "Color means project",
            "The same dots mark each project in the sidebar, on the board, and in lists.",
          ),
        ),
        desk("calendar-dark", "Calendar, dark theme"),
      ],
    },
    {
      file: "07-team-management",
      title: "Team and notifications",
      text: "Who has room, who is stretched, and what has changed.",
      body: [
        desk("team", "Team"),
        row(
          desk("member", "Team member", { w: 608 }),
          desk("add-teammate", "Add teammate", { w: 608 }),
        ),
        notes(
          note(
            "Workload at a glance",
            "Open and overdue tasks are on every card, next to each person's local time.",
          ),
          note(
            "Familiar faces",
            "Each avatar's color comes from the person's name, so it's the same everywhere.",
          ),
          note(
            "Only what matters",
            "Notifications lead to the task they're about, and each kind can be turned off.",
          ),
        ),
        desk("notifications", "Notifications"),
      ],
    },
    {
      file: "08-mobile-responsive",
      title: "Mobile and responsive",
      text: "Designed for a thumb: navigation along the bottom, sheets from below, and nothing lost on the way down.",
      body: [
        row(
          ...[
            ["dashboard-phone", "Dashboard"],
            ["projects-phone", "Projects"],
            ["board-phone", "Board"],
            ["drawer-phone", "Task details"],
          ].map(([name, label]) => phone(name, label, 288)),
        ),
        row(
          ...[
            ["calendar-phone", "Calendar"],
            ["team-phone", "Team"],
            ["notifications-phone", "Notifications"],
            ["settings-phone", "Appearance"],
          ].map(([name, label]) => phone(name, label, 288)),
        ),
        row(
          frame("board-tablet", "Tablet / Board — 768", { w: 608, crop: 500 }),
          `<div class="legend"><h2>How it adapts</h2><table><tr><th>375</th><td>One column, 16px margins, and navigation along the bottom</td></tr><tr><th>768</th><td>A 64px rail of icons, 24px margins, and two columns of cards</td></tr><tr><th>1280</th><td>The sidebar opens to 240px, and grids get another column</td></tr><tr><th>1440</th><td>32px margins. Content stops growing here</td></tr></table><p>The board swipes a column at a time on a phone. Task details rise from the bottom, where a thumb can reach.</p></div>`,
        ),
      ],
    },
    {
      file: "09-dark-light-themes",
      title: "Themes and accents",
      text: "Two themes and five accents from one set of tokens. Dark is designed, not inverted.",
      body: [
        row(
          desk("dashboard-light", "Dashboard, light", { w: 608, marks: false }),
          desk("dashboard-dark", "Dashboard, dark", { w: 608 }),
        ),
        row(
          desk("board-light", "Board, light", { w: 608 }),
          desk("board-dark", "Board, dark", { w: 608 }),
        ),
        notes(
          note(
            "Depth by light",
            "In the dark, raised surfaces get lighter and gain a faint edge, because shadows barely show.",
          ),
          note("Readable everywhere", "Every accent was tested for contrast in both themes."),
          note(
            "Yours to choose",
            "Follow the device or pick a theme. There's a compact density and reduced motion, too.",
          ),
        ),
        heading("Five accents", "The same screen, with only the accent changed"),
        ...["light", "dark"].map((theme) =>
          row(
            ...accents.map((a) =>
              frame(`accent-${a.toLowerCase()}-${theme}`, `${a} / ${theme}`, { w: 224 }),
            ),
          ),
        ),
      ],
    },
  ];
}
