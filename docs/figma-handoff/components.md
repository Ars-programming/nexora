# Components

The UI kit is in `src/components/ui`. Run the app and open `/dev/ui` to use every component, or see
[the picture](screenshots/components/ui-kit-light.png).

Names in _italics_ are in the Figma plugin as components. Colors are token names, from
[foundations](foundations.md).

## Shared rules

- **Focus:** a 2px `ring` outline, 2px away from the element, for keyboard users.
- **Disabled:** 50% opacity, or 60% for text fields.
- **Pressed:** buttons shrink to 98%.
- **Icons:** Lucide, 16px unless noted, in the text color.

## Actions

### _Button_

Label, with an optional icon 8px before or after it. Radius 6, medium weight.

| Variant   | Fill        | Text           | Border          | Hover          | Pressed         |
| --------- | ----------- | -------------- | --------------- | -------------- | --------------- |
| Primary   | `accent`    | `fg-on-accent` | none            | `accent-hover` | `accent-active` |
| Secondary | `surface-1` | `fg`           | `border`        | `surface-2`    | `surface-3`     |
| Outline   | none        | `fg`           | `border-strong` | `surface-2`    | `surface-3`     |
| Ghost     | none        | `fg-muted`     | none            | `surface-2`    | `surface-3`     |
| Danger    | `danger`    | `fg-on-danger` | none            | `danger-hover` | `danger-active` |
| Link      | none        | `accent-fg`    | none            | underline      |                 |

| Size   | Height | Side padding | Text |
| ------ | ------ | ------------ | ---- |
| Small  | 32     | 12           | 13   |
| Medium | 36     | 16           | 14   |
| Large  | 44     | 20           | 16   |

Loading shows a spinner, keeps the button's width and focus, and ignores clicks. Use one primary
button in a view.

### _Icon button_

36px square, or 32px when small. Ghost by default. Always has a name for screen readers.

### Dropdown menu

A panel (see Overlays) of 32px rows, with optional icons, shortcuts, checkmarks, and submenus.

## Forms

### _Input_, text area, and date

36px tall, 12px side padding, radius 6, `surface-1` with a `border-strong` edge. Text is 14px, or
16px on phones so that iOS doesn't zoom. Placeholder in `fg-subtle`.

| State    | Change                               |
| -------- | ------------------------------------ |
| Hover    | `fg-subtle` border                   |
| Focus    | Focus ring                           |
| Error    | `danger` border, and a message below |
| Disabled | `surface-2` fill                     |

### Field

Puts a label above a control, and a hint or error below. Labels are 13px medium. Errors use
`danger-fg` with an icon, and are announced.

### _Select_

Looks like an input, with a chevron. Opens a panel of options with a check on the current one.

### _Checkbox_

18px, radius 5. Off is `surface-1` with a `border-strong` edge; on and mixed are `accent`.

### _Switch_

40 by 24px, with a 16px knob. Off is `surface-3`; on is `accent`.

## Showing things

### _Badge_

24px tall, fully round, 10px side padding, 12px medium text. Six tones, each a `-soft` fill with
`-fg` text: neutral, accent, success, warning, danger, and info.

### _Status badge_

| Status      | Tone    | Icon                |
| ----------- | ------- | ------------------- |
| Backlog     | Neutral | Dashed ring         |
| To do       | Neutral | Open ring           |
| In progress | Accent  | Ring, partly closed |
| In review   | Warning | Nearly closed       |
| Done        | Success | Filled, with check  |

The icon is an iris that closes as work moves along, so status never relies on color alone.

### Priority

A rising diagonal of four strokes; more are filled as it gets more urgent. Low, medium, high, and
urgent use the `priority` colors.

### _Avatar_

Initials on a color made from the person's name, so it is always the same. 20, 24, 32, 44, or 64px.
Groups overlap by 4px, with a 2px `surface-1` ring, and end in "+2".

### Card

`surface-1`, `border`, radius 10, `sm` shadow, 20px padding (14px when compact). Interactive cards
rise 1px on hover and get a `border-strong` edge, and all of the card is clickable.

Variations: _KPI card_, _Task card_, _Project card_, and the team and chart cards.

### Table

48px rows (38px when compact) with a `surface-2` header. Sortable headers show a direction. Scrolls
sideways inside its frame when it must.

### Progress

6px, fully round. `accent` on `surface-3`.

### Loading, empty, and error

- **Skeleton:** `surface-3` blocks in the shape of what is coming, with a slow shimmer.
- **Empty:** an icon, a sentence, and something to do, with a soft accent glow.
- **Error:** what went wrong, and a way to try again.

## Overlays

All close with Escape, hold focus, and return it when they close.

| Component     | Size                                    | Radius | Shadow | Notes                                |
| ------------- | --------------------------------------- | ------ | ------ | ------------------------------------ |
| _Dialog_      | 384, 512, or 672px wide                 | 14     | `lg`   | Centered, over the `overlay`         |
| Sheet         | 448px, or 576px for a task              | none   | `lg`   | From the right; from below on phones |
| Popover, menu | Popovers 288px; menus fit what's inside | 10     | `md`   | Beside what opened it                |
| Tooltip       | Up to 256px                             | 6      | `md`   | `fg` fill with `background` text     |
| _Toast_       | 356px                                   | 10     | `lg`   | In a corner, often with Undo         |

## Navigation

- **_Sidebar item_:** 36px, 18px icon, radius 6. Current is `accent-soft` with `accent-fg`.
- **_Mobile navigation item_:** 64px, 20px icon over a 12px label. Current is `accent-fg`.
- **_Tab_:** 40px, with a 2px `accent` underline when current. Pill tabs are 32px on `surface-2`.
- **Command palette:** <kbd>Ctrl</kbd> <kbd>K</kbd>. Pages, actions, projects, tasks, and people.
