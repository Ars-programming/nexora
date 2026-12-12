# NEXORA

**Project management, refined.** A workspace that brings projects, tasks, and team progress into
one clear view. It runs entirely in the browser, with no server, database, or account.

Built with Next.js 16, React 19, TypeScript, and Tailwind CSS 4.

![The NEXORA dashboard](docs/screenshots/dashboard-light.png)

## Features

- **Dashboard.** Key numbers, charts of work done, tasks by status, workload, and recent activity.
  Every number links to the tasks behind it.
- **Projects.** Cards or a table, with search, filters, and an archive. Each project has an
  overview, board, list, and activity.
- **Board.** Drag tasks by mouse, touch, or keyboard. Columns collapse and stay that way.
- **Tasks.** Search, filter, sort, and edit many at once. Each task has subtasks, comments, and
  a history, and an address of its own to share.
- **Calendar.** A month or a week at a time. Drag a task to another day to reschedule it.
- **Team.** Who is available, their local time, and how much they have on.
- **Notifications.** Read, unread, and mentions, grouped by day.
- **Search and commands.** Press <kbd>Ctrl</kbd> <kbd>K</kbd> to find or do anything, or
  <kbd>?</kbd> for every shortcut.
- **Settings.** Light and dark themes, five accent colors, two densities, reduced motion, and
  export and import of all your data.

Deleting anything can be undone. Changes show at once, and roll back if saving fails.

## Screenshots

| Board                                    | Task                                 |
| ---------------------------------------- | ------------------------------------ |
| ![The board](docs/screenshots/board.png) | ![A task](docs/screenshots/task.png) |

| Calendar                                       | Team                                   |
| ---------------------------------------------- | -------------------------------------- |
| ![The calendar](docs/screenshots/calendar.png) | ![The team](docs/screenshots/team.png) |

| Project                                    | Dashboard, dark                                             |
| ------------------------------------------ | ----------------------------------------------------------- |
| ![A project](docs/screenshots/project.png) | ![The dashboard, dark](docs/screenshots/dashboard-dark.png) |

| Dashboard on a phone                                               | Board on a phone                                           | Calendar on a phone                                              |
| ------------------------------------------------------------------ | ---------------------------------------------------------- | ---------------------------------------------------------------- |
| ![The dashboard on a phone](docs/screenshots/mobile-dashboard.png) | ![The board on a phone](docs/screenshots/mobile-board.png) | ![The calendar on a phone](docs/screenshots/mobile-calendar.png) |

## Getting started

Use Node.js 24 (see `.nvmrc`).

```bash
npm install
npm run dev
```

Then open <http://localhost:3000>. The workspace fills itself with demo data, dated around today.

For a production build:

```bash
npm run build
npm start
```

Link previews need the site's full address. On Vercel, the production address is found
automatically. Elsewhere, or to use your own domain, set `NEXT_PUBLIC_SITE_URL`. Nothing else
needs configuring.

## Scripts

| Command              | Purpose                                     |
| -------------------- | ------------------------------------------- |
| `npm run dev`        | Start the development server                |
| `npm run build`      | Create a production build                   |
| `npm start`          | Serve the production build                  |
| `npm run check`      | Check types, lint, and run the unit tests   |
| `npm run test:watch` | Run the unit tests as files change          |
| `npm run test:e2e`   | Run the browser tests on desktop and mobile |
| `npm run format`     | Format the code                             |
| `npm run boards`     | Make the design boards again                |

The first time you run the browser tests, get the browser with `npx playwright install chromium`.
The tests build the app and serve it on port 3200, so a development server can stay running. They
run in Chromium by default. To add Firefox and Safari's engine, install them and set `BROWSERS`:
`npx playwright install firefox webkit`, then `BROWSERS=chromium,firefox,webkit npm run test:e2e`.
CI runs all three on every push.

## Architecture

```mermaid
flowchart LR
  UI["Pages and components"] -- read --> Stores["Stores (Zustand)"]
  UI -- call --> Actions
  Actions -- "show the change at once" --> Stores
  Actions -- request --> API["Mock API"]
  API -- "validate (Zod)" --> Storage[("localStorage")]
  API -- "confirm, or roll back" --> Stores
```

There is no backend, so `src/lib/api` stands in for one, with realistic delays, failures, and
validation. Only that folder would change if a real one arrived. Its
[README](src/lib/api/README.md) has the details.

| Folder           | Holds                                                   |
| ---------------- | ------------------------------------------------------- |
| `src/app`        | Routes, each of them thin, and the design tokens        |
| `src/features`   | What each area of the app does: board, tasks, calendar… |
| `src/components` | The UI kit, charts, and layout                          |
| `src/stores`     | Client state, optimistic changes, and undo              |
| `src/lib`        | The mock API, schemas, hooks, and helpers               |
| `src/data`       | Demo data                                               |
| `e2e`            | Browser tests                                           |

Some choices worth a look:

- **Optimistic changes.** Each is a layer over confirmed data, so failed ones can be dropped in any
  order without losing the rest. See `src/stores/lib`.
- **The address bar is state.** Open tasks, filters, views, and dates live in the URL, so links and
  the back button work.
- **Design tokens.** Colors are OKLCH variables, so one hue recolors the whole interface in both
  themes. The UI kit is at `/dev/ui`.

## Design

[Nine boards](docs/portfolio/figma-boards) present the design, and
[the design handoff](docs/figma-handoff) has its screens, tokens, and specs, with a plugin that
rebuilds it in Figma.

## Quality

- **Accessible.** Everything works by keyboard, including drag and drop. Every page is checked with
  axe in both themes at three widths. Charts have a table for screen readers.
- **Tested.** Vitest covers the logic and components. Playwright covers the journeys in Chromium,
  Firefox, and WebKit.
- **Secure by default.** Every response carries a Content Security Policy that allows nothing from
  other sites, and headers that stop framing, MIME sniffing, and camera, microphone, and location
  access. Pages are built ahead of time, so inline scripts are allowed by `'unsafe-inline'` rather
  than a per-request nonce.
- **Found by search engines.** `robots.txt` and a sitemap list the main pages and keep the
  component gallery out.
- **Fast.** Lighthouse scores 96 to 100 for performance on desktop, and 100 for accessibility, best
  practices, and SEO. On its simulated slow phone, the landing page scores 97, and pages in the
  workspace 72 to 78, since they build themselves from data in the browser.

## Limitations

- It is a demo of a frontend. There is one signed-in person, and no real collaboration.
- Data stays in one browser. Clearing site data clears it. Use **Settings > Data** to keep a copy.
- The interface is in English.
- Projects and people live in the browser, so the server can't know which exist. Addresses that no
  project or person could have answer 404. Others of the right shape, like `/projects/zzz`, are
  served, and the page explains that there's nothing there and asks search engines not to index it.
- Demo data that you change keeps your changes. On a later day, all its dates move forward together,
  so "due tomorrow" stays true.

## Author

Made by [Ars-programming](https://github.com/Ars-programming).

## License

[MIT](LICENSE)
