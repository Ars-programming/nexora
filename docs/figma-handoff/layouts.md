# Layouts

## Breakpoints

| Name | From   | What changes                                                                |
| ---- | ------ | --------------------------------------------------------------------------- |
|      | 0      | Phone: one column, and navigation along the bottom                          |
| `sm` | 640px  | Forms and cards go to two columns; sheets move from the bottom to the side  |
| `md` | 768px  | Tablet: a 64px rail of icons replaces the bottom navigation                 |
| `lg` | 1024px | The search box appears; settings get a side menu; details get a side column |
| `xl` | 1280px | Desktop: the sidebar opens to 240px; card grids get another column          |

## Frames

|                   | Phone, 375px | Tablet, 768px | Desktop, 1440px          |
| ----------------- | ------------ | ------------- | ------------------------ |
| Sidebar           | none         | 64px          | 240px, or 64px collapsed |
| Top bar           | 56px         | 56px          | 56px                     |
| Bottom navigation | 64px         | none          | none                     |
| Side margins      | 16px         | 24px          | 32px                     |
| Content width     | 343px        | 656px         | 1136px                   |
| Gap between cards | 12 to 16px   | 16px          | 16px                     |
| Widest content    |              |               | 1440px                   |

The top bar stays at the top, at 85% opacity with a blur. The sidebar stays too, and scrolls by
itself.

## Screens

| Screen          | Phone                                          | Tablet                             | Desktop                                   |
| --------------- | ---------------------------------------------- | ---------------------------------- | ----------------------------------------- |
| Landing         | One column                                     | Features in two columns            | Features in three columns; 1152px at most |
| Dashboard       | KPIs in two columns, charts in one             | KPIs in two columns, charts in one | KPIs in four columns, charts in three     |
| Projects        | One column                                     | Two columns                        | Three columns                             |
| Project details | One column; tabs scroll                        | One column                         | Two thirds and one third                  |
| Board           | Columns swipe at 85% width, with buttons above | Columns are 288px and scroll       | All five columns fit                      |
| Task details    | A sheet from the bottom, 90% of the height     | A 576px sheet from the right       | A 576px sheet from the right              |
| New task        | One column                                     | Two columns; 672px at most         | Two columns; 672px at most                |
| Calendar        | A list by day                                  | Seven-column grid                  | Seven-column grid                         |
| Team            | One column                                     | Two columns                        | Three columns                             |
| Team member     | One column                                     | One column                         | Two thirds and one third                  |
| Notifications   | Full width                                     | Full width                         | 768px at most                             |
| Settings        | Section links scroll along the top             | Section links along the top        | 176px of links beside; 896px at most      |

## Height

Frames are as tall as their content, so nothing is cut off. In a browser the navigation stays in
view while the page scrolls.
