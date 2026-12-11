# NEXORA design boards

Nine pictures that present NEXORA's design, for a portfolio.

**These are PNG images, not an editable Figma file.** For that, see
[the design handoff](../../../../docs/figma-handoff/README.md).

| File                                                     | Size        | Shows                                                                          |
| -------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------ |
| [01-brand-design-system.png](01-brand-design-system.png) | 2880 x 5866 | Logo, colors, accents, type, spacing, radius, and shadows                      |
| [02-landing-page.png](02-landing-page.png)               | 2880 x 6246 | Landing page: desktop, tablet, phone, and dark                                 |
| [03-dashboard.png](03-dashboard.png)                     | 2880 x 5350 | Dashboard: desktop, tablet, phone, and dark                                    |
| [04-projects.png](04-projects.png)                       | 2880 x 6494 | Projects and project details                                                   |
| [05-kanban-board.png](05-kanban-board.png)               | 2880 x 5154 | Board with a card being dragged, anatomy of a card, task details, and new task |
| [06-calendar.png](06-calendar.png)                       | 2880 x 6404 | Calendar: month, week, phone, and dark                                         |
| [07-team-management.png](07-team-management.png)         | 2880 x 6272 | Team, team member, add teammate, and notifications                             |
| [08-mobile-responsive.png](08-mobile-responsive.png)     | 2880 x 5112 | Eight phone screens and a tablet                                               |
| [09-dark-light-themes.png](09-dark-light-themes.png)     | 2880 x 4220 | Both themes and all five accents                                               |

Every screen is a picture of the working app, with its built-in demo data. The pink labels are
measured from the app itself.

The boards are drawn at 1440px wide and saved at twice that. To make them again after changing the
app, run `npm run build` and `npx next start -p 3100`, then `npm run boards` in another terminal.

Anything in `public` can be opened by address, so these will be on the site if it is ever hosted.
