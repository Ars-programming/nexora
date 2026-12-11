# NEXORA design boards

Nine boards that present NEXORA's design as a case study, for a portfolio.

**These are PNG images, not an editable Figma file.** For that, see
[the design handoff](../../../../docs/figma-handoff/README.md).

Every screen and component is captured from the working app, with its built-in demo data, so nothing
shown is made up for the picture. The numbered specs are measured from the app too.

## The boards

### [01: Brand and design system](01-brand-design-system.png)

The logo and the ideas behind it. Colors in both themes, the five accents, the type scale, spacing,
radius, and shadows, then the same components in light and dark.

### [02: Landing page](02-landing-page.png)

The full page at desktop size, the dark theme, and how it adapts to a tablet and a phone.

### [03: Dashboard](03-dashboard.png)

The full dashboard, with its layout measured. Below it, the charts and figures up close, then the
dark theme and a phone.

### [04: Projects](04-projects.png)

The list of projects, the project card up close, the inside of a project, and both on a phone.

### [05: Kanban board](05-kanban-board.png)

The board with a card being dragged, the anatomy of a card, a task's details, the form for a new
task, and the dark theme.

### [06: Calendar](06-calendar.png)

A month and a week on a desktop, and the list that replaces them on a phone.

### [07: Team](07-team-management.png)

The team, the person card up close, a profile, adding a teammate, and notifications.

### [08: Mobile](08-mobile-responsive.png)

Six phone screens at full size, light and dark, then a tablet and what changes at each width.

### [09: Light and dark](09-dark-light-themes.png)

The two themes side by side, by screen and by component, then all five accents.

## Sizes

| File                       | Pixels       | Size   |
| -------------------------- | ------------ | ------ |
| 01-brand-design-system.png | 2880 x 8820  | 1.2 MB |
| 02-landing-page.png        | 2880 x 14362 | 3.7 MB |
| 03-dashboard.png           | 2880 x 9354  | 2.2 MB |
| 04-projects.png            | 2880 x 9100  | 2.6 MB |
| 05-kanban-board.png        | 2880 x 9398  | 2.7 MB |
| 06-calendar.png            | 2880 x 7668  | 2.2 MB |
| 07-team-management.png     | 2880 x 11658 | 3.1 MB |
| 08-mobile-responsive.png   | 2880 x 8220  | 1.7 MB |
| 09-dark-light-themes.png   | 2880 x 8452  | 1.9 MB |

Each is drawn at 1440px wide and saved at twice that.

## Page overviews

The [overview](overview) folder shows all 12 pages at once, as full-length pictures of the production
build. Nothing in the pictures is edited.

| File                               | Shows                                         | Size         |
| ---------------------------------- | --------------------------------------------- | ------------ |
| `nexora-desktop-overview.png`      | Every page at 1440px, in one row              | 6000 × 1202  |
| `nexora-desktop-overview-dark.png` | The same, in the dark theme                   | 6000 × 1202  |
| `nexora-desktop-overview-hd.png`   | Every page at 1440px, larger, in five columns | 6160 × 5559  |
| `nexora-tablet-overview.png`       | Every page at 768px, in one row               | 6000 × 2082  |
| `nexora-mobile-overview.png`       | Every page at 375px, in one row               | 5136 × 5570  |
| `nexora-mobile-overview-dark.png`  | The same, in the dark theme                   | 5136 × 5570  |
| `nexora-mobile-overview-hd.png`    | Every page at 375px, larger, in five columns  | 3080 × 12605 |

`overview/desktop` and `overview/mobile` hold each page on its own, at twice the size of the screen.

## Make them again

After changing the app, run `npm run build` and `npx next start -p 3100`, then `npm run boards` in
another terminal. The boards are described in `scripts/boards`.

Anything in `public` can be opened by address, so these will be on the site if it is ever hosted.
