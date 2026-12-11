/* What is on each board. */

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const clamp = (v, low, high) => Math.min(Math.max(v, low), high);
const places = { t: [0.5, 0], r: [1, 0.5], after: [1, 0.5], b: [0.5, 1], bl: [0.14, 1] };

export function boards(shots, tokens) {
  // ---------- Pictures of the app ----------

  /** A screen, like a frame in Figma. `crop` cuts it off at a height. */
  const frame = (name, label, { w = 1248, crop } = {}) => {
    const shot = shots[name];
    const scale = w / shot.w;
    const height = Math.round(Math.min(shot.h * scale, crop ?? Infinity));
    const marks = shot.marks.map((m, i) => {
      const [px, py] = places[m.at];
      const x = clamp((m.x + m.w * px) * scale + (m.at === "after" ? 24 : 0), 18, w - 18);
      const y = clamp((m.y + m.h * py) * scale, 18, height - 18);
      return `<b class="pin" style="left:${x}px;top:${y}px">${i + 1}</b>`;
    });
    const specs = shot.marks.length
      ? `<ol class="specs">${shot.marks.map((m) => `<li>${esc(m.text)}</li>`).join("")}</ol>`
      : "";
    return `<figure style="width:${w}px"><figcaption>${esc(label)}</figcaption><div class="frame" style="height:${height}px"><img src="${name}.png" style="width:${w}px">${marks.join("")}</div>${specs}</figure>`;
  };
  const desk = (name, label, options) => frame(name, `Desktop / ${label} — 1440`, options);
  const phone = (name, label, w = 375) => frame(name, `Mobile / ${label} — 375`, { w });

  /** One component, on its own. */
  const part = (name, w) =>
    `<img class="part" src="${name}.png" style="width:${w}px;border-radius:${(shots[name].radius * w) / shots[name].w}px">`;
  const stage = (theme, label, ...items) =>
    `<div class="stage ${theme}"><span>${esc(label)}</span><div>${items.join("")}</div></div>`;
  const stages = (...items) => `<div class="stages">${items.join("")}</div>`;

  // ---------- Layout ----------

  let count = 0;
  const section = (title, text, ...items) => {
    count += 1;
    return `<section><div class="heading"><code>${String(count).padStart(2, "0")}</code><h2>${title}</h2><p>${text}</p></div>${items.join("")}</section>`;
  };
  const row = (...items) => `<div class="row">${items.join("")}</div>`;
  const hero = (...items) => `<div class="hero">${items.join("")}</div>`;
  const notes = (...items) =>
    `<div class="notes">${items.map(([title, text]) => `<div><h3>${title}</h3><p>${text}</p></div>`).join("")}</div>`;

  // ---------- The design system ----------

  const color = tokens.collections.find(({ name }) => name === "Color").variables;
  const size = (group) => tokens.collections.find(({ name }) => name === group).variables;
  const hex = (token, mode) =>
    color.find(({ name }) => name.endsWith("/" + token)).valuesByMode[mode];
  const iris = (token) => hex(token, "Iris Light");
  const palette = (mode) =>
    `<div class="palette" style="background:${hex("background", mode)};color:${hex("fg", mode)};--line:${hex("border", mode)};--muted:${hex("fg-muted", mode)}"><h3>${mode}</h3><div class="swatches">${[
      "background",
      "surface-1",
      "surface-2",
      "surface-3",
      "border",
      "fg",
      "fg-muted",
      "accent",
      "accent-soft",
      "accent-fg",
      "success",
      "warning",
      "danger",
      "info",
      "chart-5",
    ]
      .map(
        (n) =>
          `<div><i style="background:${hex(n, mode)}"></i><b>${n}</b><code>${hex(n, mode)}</code></div>`,
      )
      .join("")}</div></div>`;
  const accents = ["Iris", "Ocean", "Emerald", "Amber", "Rose"];
  const accentRow = accents
    .map(
      (a) =>
        `<div><i style="background:${hex("accent", `${a} Light`)}"></i><i style="background:${hex("accent", `${a} Dark`)}"></i><b>${a}</b><code>${hex("accent", `${a} Light`)}<br>${hex("accent", `${a} Dark`)}</code></div>`,
    )
    .join("");
  const type = Object.entries(tokens.textStyles)
    .reverse()
    .map(
      ([name, t]) =>
        `<div class="type"><code>${name}</code><code>${t.size}/${t.lineHeight}</code><span style="font-size:${t.size}px;line-height:${t.lineHeight}px;letter-spacing:${t.letterSpacing}">Ship the launch checklist</span></div>`,
    )
    .join("");
  const spaces = size("Spacing")
    .map(({ valuesByMode: { Value: v } }) => {
      const style = `width:${v}px;height:${v}px;background:${iris("accent")}`;
      return `<div><i style="${style}"></i><code>${v}</code></div>`;
    })
    .join("");
  const radii = size("Radius")
    .map(({ name, valuesByMode: { Value: v } }) => {
      const shadow = tokens.effectStyles.light[name.split("/")[1]];
      return `<div style="border-radius:${v}px;box-shadow:${shadow}">${v}px</div>`;
    })
    .join("");
  const logo = (w, fill, ink) =>
    `<svg viewBox="0 0 32 32" width="${w}" fill="none"><rect width="32" height="32" rx="9" fill="${fill}"/><path d="M10 22V10l12 12V10" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  const anatomy = () => {
    const shot = shots.card;
    const w = 560;
    const s = w / shot.w;
    const pins = shot.marks.map((m, i) => {
      const x = (i === 4 ? m.x : shot.marks[0].x) * s - 20;
      return `<b class="pin" style="left:${clamp(x, 14, w)}px;top:${(m.y + m.h / 2) * s}px">${i + 1}</b>`;
    });
    return `<div class="stage light anatomy"><span>Component / Task card</span><div><div class="holder">${part("card", w)}${pins.join("")}</div><ol class="specs tall">${shot.marks.map((m) => `<li>${esc(m.text)}</li>`).join("")}</ol></div></div>`;
  };

  // ---------- Boards ----------

  const list = [
    {
      file: "01-brand-design-system",
      title: "NEXORA",
      text: "Project management, refined. A brand and design system for a calm, precise workspace.",
      body: () => [
        `<div class="hero"><div class="cover"><div class="lockup">${logo(148, iris("accent"), iris("fg-on-accent"))}<span>NEXORA</span></div></div></div>`,
        notes(
          [
            "One idea: the iris",
            "Focus, precision, and light. The accent appears only where it helps: the main action, the current page, and progress.",
          ],
          [
            "Paper and graphite",
            "Warm paper and cool ink by day, blue graphite by night. Neutral enough to leave the attention on the work.",
          ],
          [
            "Built to change",
            "Colors are named for their job, so five accents and two themes come from one set of tokens.",
          ],
        ),
        section(
          "Color",
          "Iris, in both themes",
          row(palette("Iris Light"), palette("Iris Dark")),
          `<div class="accents">${accentRow}</div>`,
        ),
        section(
          "Type, space, and shape",
          "Geist, on a 4px grid",
          `<div class="row"><div class="panel" style="flex:1.45"><div class="specimen"><span>Aa</span><div><h3>Geist</h3><p>Regular, Medium, and SemiBold.<br>Geist Mono for IDs and dates.</p></div></div>${type}</div><div class="panel" style="flex:1"><h3>Spacing</h3><div class="spaces">${spaces}</div><h3>Radius and shadow</h3><div class="radii">${radii}</div></div></div>`,
        ),
        section(
          "Components",
          "The same parts, in both themes",
          stages(
            stage(
              "light",
              "Light",
              part("project-card-light", 496),
              row(part("kpi-open-light", 240), part("kpi-light", 240)),
              part("task-light", 296),
            ),
            stage(
              "dark",
              "Dark",
              part("project-card-dark", 496),
              row(part("kpi-open-dark", 240), part("kpi-dark", 240)),
              part("task-dark", 296),
            ),
          ),
        ),
      ],
    },
    {
      file: "02-landing-page",
      title: "Landing page",
      text: "One promise, one action, and the product itself as the picture.",
      body: () => [
        hero(desk("landing", "Landing page")),
        notes(
          ["Show, don’t tell", "The picture is the real dashboard, in the visitor’s own theme."],
          [
            "One thing to do",
            "A single primary button leads straight into the workspace. There is nothing to sign up for.",
          ],
          [
            "A little light",
            "The accent glows softly behind the headline, and nothing else competes with it.",
          ],
        ),
        section(
          "After dark",
          "The same page, in the dark theme",
          desk("landing-dark", "Landing page, dark"),
        ),
        section(
          "Every width",
          "From a desk to a pocket",
          row(
            frame("landing-tablet", "Tablet / Landing page — 768", { w: 800, crop: 980 }),
            `<figure style="width:400px">${phone("landing-phone", "Landing page", 400).replace(/height:\d+px/, "height:980px")}</figure>`,
          ),
        ),
      ],
    },
    {
      file: "03-dashboard",
      title: "Dashboard",
      text: "Where things stand, and what needs attention. Every number leads to the work behind it.",
      body: () => [
        hero(desk("dashboard", "Dashboard")),
        notes(
          [
            "Numbers first",
            "Four figures answer the first question. Charts explain how things got there.",
          ],
          [
            "Nothing is a dead end",
            "Each figure links to the work behind it, so the totals can always be checked.",
          ],
          [
            "Charts anyone can read",
            "Colors were checked for color blindness, and charts have a table for screen readers.",
          ],
        ),
        section(
          "Charts",
          "Quiet grids, clear legends, and one scale each",
          stage(
            "light",
            "Work done, and tasks by status",
            part("work-light", 752),
            part("status-light", 368),
          ),
          stages(
            stage("dark", "Workload", part("workload-dark", 440)),
            stage("dark", "Figures", part("kpi-open-dark", 440), part("kpi-dark", 440)),
          ),
        ),
        section(
          "After dark",
          "Blue graphite, with a lighter accent",
          row(
            desk("dashboard-dark", "Dashboard, dark", { w: 900 }),
            phone("dashboard-phone", "Dashboard", 260),
          ),
        ),
      ],
    },
    {
      file: "04-projects",
      title: "Projects",
      text: "Everything under way, from the whole portfolio down to a single project.",
      body: () => [
        hero(desk("projects", "Projects")),
        section(
          "The project card",
          "Status, health, progress, people, and the due date, always in the same place",
          stages(
            stage("light", "On track", part("project-card-light", 512)),
            stage("dark", "At risk", part("project-risk-dark", 512)),
          ),
          notes(
            [
              "Health before detail",
              "An icon, a word, and a color say how a project is doing, so color is never alone.",
            ],
            [
              "The whole card is the link",
              "A large target for a mouse or thumb, with one stop for a keyboard.",
            ],
            [
              "The address remembers",
              "Search, filters, and tabs are kept in the URL, so a view can be shared.",
            ],
          ),
        ),
        section(
          "Inside a project",
          "Overview, board, list, and activity",
          desk("project", "Project details"),
        ),
        section(
          "Phone and dark",
          "One column, with nothing lost",
          row(
            desk("projects-dark", "Projects, dark", { w: 700 }),
            phone("projects-phone", "Projects", 242),
            phone("project-phone-dark", "Project, dark", 242),
          ),
        ),
      ],
    },
    {
      file: "05-kanban-board",
      title: "Kanban board",
      text: "Move work along by mouse, touch, or keyboard. Changes show at once, and can be undone.",
      body: () => [
        hero(desk("board", "Board, dragging a card")),
        section("Anatomy of a card", "Everything needed to choose what’s next", anatomy()),
        section(
          "Details and adding",
          "Open a task, or add one, without leaving the board",
          stage("tint", "Task details, and new task", part("drawer", 500), part("new-task", 600)),
          notes(
            [
              "Dragging is optional",
              "A card can also be moved with arrow keys or from its menu. Each move is announced to screen readers.",
            ],
            ["Details without leaving", "A task opens over the board and has its own address."],
            ["Fast to add", "Press C anywhere. Only a title is required."],
          ),
        ),
        section(
          "After dark",
          "The same board, in the dark theme",
          desk("board-dark", "Board, dark"),
        ),
      ],
    },
    {
      file: "06-calendar",
      title: "Calendar",
      text: "Deadlines by month or week on a desk, and as a list on a phone.",
      body: () => [
        hero(desk("calendar", "Calendar, month")),
        notes(
          [
            "Drag to reschedule",
            "Drop a task on another day to change its date. Undo is one click away.",
          ],
          [
            "Late stands out",
            "Overdue tasks turn red, finished ones are struck through, and today wears the accent.",
          ],
          [
            "Color means project",
            "The same dots mark each project in the sidebar, on the board, and in lists.",
          ],
        ),
        section(
          "A week at a time",
          "More room for each task",
          desk("calendar-week-dark", "Calendar, week, dark"),
        ),
        section(
          "A different shape for phones",
          "Seven columns don’t fit, so each day becomes a heading",
          row(
            phone("calendar-phone", "Calendar", 320),
            phone("calendar-phone-dark", "Calendar, dark", 320),
            frame("calendar-tablet", "Tablet / Calendar — 768", { w: 520 }),
          ),
        ),
      ],
    },
    {
      file: "07-team-management",
      title: "Team",
      text: "Who has room, who is stretched, and what has changed.",
      body: () => [
        hero(desk("team", "Team")),
        section(
          "The person card",
          "Where they are, whether they’re around, and how much they have on",
          stages(
            stage("light", "Light", part("person-light", 496), part("person-away-light", 496)),
            stage("dark", "Dark", part("person-dark", 496), part("person-away-dark", 496)),
          ),
          notes(
            [
              "Workload at a glance",
              "Open and overdue tasks are on every card, next to each person’s local time.",
            ],
            [
              "Familiar faces",
              "Each avatar’s color comes from the person’s name, so it’s the same everywhere.",
            ],
            [
              "Only what matters",
              "Notifications lead to the task they’re about, and each kind can be turned off.",
            ],
          ),
        ),
        section(
          "A profile",
          "Their tasks, projects, and recent activity",
          frame("member", "Desktop / Team member — 1280"),
        ),
        section(
          "Adding and keeping up",
          "A new teammate, and what’s new",
          stage("tint", "Add teammate", part("add-teammate", 720)),
          desk("notifications", "Notifications, dark"),
        ),
      ],
    },
    {
      file: "08-mobile-responsive",
      title: "Mobile",
      text: "Designed for a thumb: navigation along the bottom, sheets from below, and nothing lost on the way down.",
      body: () => [
        hero(
          row(
            phone("dashboard-phone", "Dashboard"),
            phone("projects-phone", "Projects"),
            phone("board-phone", "Board"),
          ),
        ),
        notes(
          [
            "Within reach",
            "The main pages sit along the bottom. Everything else is one tap away in Menu.",
          ],
          [
            "One thing at a time",
            "Columns on the board swipe one by one, and the buttons above jump to any of them.",
          ],
          ["Nothing lost", "Filters, details, and editing all work on a phone, too."],
        ),
        section(
          "After dark",
          "The same care, with the lights out",
          row(
            phone("drawer-phone-dark", "Task details, dark"),
            phone("notifications-phone-dark", "Notifications, dark"),
            phone("team-phone-dark", "Team, dark"),
          ),
        ),
        section(
          "How it adapts",
          "Four widths, one design",
          row(
            frame("board-tablet", "Tablet / Board — 768", { w: 768 }),
            `<table class="widths"><tr><th>375</th><td>One column, 16px margins, and navigation along the bottom</td></tr><tr><th>768</th><td>A 64px rail of icons, 24px margins, and two columns of cards</td></tr><tr><th>1280</th><td>The sidebar opens to 240px, and grids get another column</td></tr><tr><th>1440</th><td>32px margins. Content stops growing here</td></tr></table>`,
          ),
        ),
      ],
    },
    {
      file: "09-dark-light-themes",
      title: "Light and dark",
      text: "Two themes and five accents from one set of tokens. Dark is designed, not inverted.",
      body: () => [
        `<div class="split"><div class="day">${frame("laptop-dashboard-light", "Desktop / Dashboard, light — 1024", { w: 608 })}</div><div class="night">${frame("laptop-dashboard-dark", "Desktop / Dashboard, dark — 1024", { w: 608 })}</div></div>`,
        section(
          "Part by part",
          "The same components, side by side",
          stages(
            stage(
              "light",
              "Light",
              part("work-light", 520),
              row(part("person-light", 250), part("kpi-light", 250)),
              part("project-card-light", 520),
            ),
            stage(
              "dark",
              "Dark",
              part("work-dark", 520),
              row(part("person-dark", 250), part("kpi-dark", 250)),
              part("project-card-dark", 520),
            ),
          ),
          notes(
            [
              "Depth by light",
              "In the dark, raised surfaces get lighter and gain a faint edge, because shadows barely show.",
            ],
            ["Readable everywhere", "Every accent was tested for contrast in both themes."],
            [
              "Yours to choose",
              "Follow the device or pick a theme. There’s a compact density and reduced motion, too.",
            ],
          ),
        ),
        section(
          "Screen by screen",
          "The board, in both themes",
          row(
            frame("laptop-board-light", "Desktop / Board, light — 1280", { w: 608 }),
            frame("laptop-board-dark", "Desktop / Board, dark — 1280", { w: 608 }),
          ),
        ),
        section(
          "Five accents",
          "Only the accent changes",
          ...["light", "dark"].map((theme) =>
            row(
              ...accents.map((a) =>
                frame(`accent-${a.toLowerCase()}-${theme}`, `${a}, ${theme}`, { w: 226 }),
              ),
            ),
          ),
        ),
      ],
    },
  ];
  return list.map((board) => {
    count = 0;
    return { ...board, body: board.body() };
  });
}
