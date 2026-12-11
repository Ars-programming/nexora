# Foundations

Nexora Iris: warm paper and cool ink by day, blue graphite by night, and one confident accent.

Made by `tools/build-docs.mjs` from the app's own tokens. Hex values are rounded from OKLCH, which
is what the app uses.

## Colors

Names say what a color is for. `x` is a solid fill, `x-soft` a tinted surface, and `x-fg` text on
either. `fg-on-x` is text on the solid fill.

| Token             | Light       | Dark        | Light, OKLCH                                               | Dark, OKLCH                                                |
| ----------------- | ----------- | ----------- | ---------------------------------------------------------- | ---------------------------------------------------------- |
| `background`      | `#f8f7f3`   | `#0c0e15`   | `oklch(0.976 0.005 90)`                                    | `oklch(0.165 0.014 268)`                                   |
| `surface-1`       | `#fefdfc`   | `#13161d`   | `oklch(0.995 0.002 90)`                                    | `oklch(0.2 0.016 268)`                                     |
| `surface-2`       | `#f3f2ed`   | `#1a1e27`   | `oklch(0.96 0.006 90)`                                     | `oklch(0.235 0.018 268)`                                   |
| `surface-3`       | `#eae8e3`   | `#252933`   | `oklch(0.932 0.008 90)`                                    | `oklch(0.28 0.02 268)`                                     |
| `overlay`         | `#13151f6b` | `#020306ad` | `oklch(0.2 0.02 275 / 0.42)`                               | `oklch(0.1 0.012 268 / 0.68)`                              |
| `fg`              | `#171a26`   | `#f2f3f7`   | `oklch(0.22 0.025 275)`                                    | `oklch(0.965 0.005 268)`                                   |
| `fg-muted`        | `#4f525f`   | `#b0b4be`   | `oklch(0.44 0.022 275)`                                    | `oklch(0.77 0.015 268)`                                    |
| `fg-subtle`       | `#636571`   | `#979ba6`   | `oklch(0.51 0.018 275)`                                    | `oklch(0.69 0.017 268)`                                    |
| `border`          | `#dddbd5`   | `#292c36`   | `oklch(0.89 0.008 90)`                                     | `oklch(0.295 0.018 268)`                                   |
| `border-strong`   | `#868993`   | `#6c717f`   | `oklch(0.63 0.016 275)`                                    | `oklch(0.55 0.022 268)`                                    |
| `ring`            | `#5252d8`   | `#8792ff`   | `var(--accent)`                                            | `var(--accent)`                                            |
| `accent`          | `#5252d8`   | `#8792ff`   | `oklch(0.52 var(--accent-c) var(--accent-h))`              | `oklch(0.7 calc(var(--accent-c) * 0.8) var(--accent-h))`   |
| `accent-hover`    | `#4641c7`   | `#9aa6ff`   | `oklch(0.47 var(--accent-c) var(--accent-h))`              | `oklch(0.755 calc(var(--accent-c) * 0.7) var(--accent-h))` |
| `accent-active`   | `#3b30b6`   | `#7781f4`   | `oklch(0.42 var(--accent-c) var(--accent-h))`              | `oklch(0.65 calc(var(--accent-c) * 0.85) var(--accent-h))` |
| `accent-soft`     | `#e7ebff`   | `#23274d`   | `oklch(0.945 0.032 var(--accent-h))`                       | `oklch(0.29 calc(var(--accent-c) * 0.35) var(--accent-h))` |
| `accent-fg`       | `#4644c2`   | `#b3bfff`   | `oklch(0.47 calc(var(--accent-c) * 0.95) var(--accent-h))` | `oklch(0.82 calc(var(--accent-c) * 0.5) var(--accent-h))`  |
| `fg-on-accent`    | `#fbfbff`   | `#0b0c18`   | `oklch(0.99 0.005 277)`                                    | `oklch(0.16 0.025 277)`                                    |
| `success`         | `#1c985a`   | `#55c483`   | `oklch(0.6 0.14 155)`                                      | `oklch(0.74 0.14 155)`                                     |
| `success-soft`    | `#d9f5e1`   | `#152f1f`   | `oklch(0.945 0.04 155)`                                    | `oklch(0.28 0.045 155)`                                    |
| `success-fg`      | `#0e5f36`   | `#84dfa5`   | `oklch(0.43 0.1 155)`                                      | `oklch(0.83 0.12 155)`                                     |
| `warning`         | `#df911a`   | `#edb345`   | `oklch(0.72 0.15 70)`                                      | `oklch(0.8 0.14 80)`                                       |
| `warning-soft`    | `#feedc9`   | `#3c2a0e`   | `oklch(0.95 0.05 85)`                                      | `oklch(0.3 0.05 75)`                                       |
| `warning-fg`      | `#7d4a07`   | `#f2cc7a`   | `oklch(0.46 0.1 65)`                                       | `oklch(0.86 0.11 85)`                                      |
| `danger`          | `#c9222b`   | `#f2696a`   | `oklch(0.54 0.2 25)`                                       | `oklch(0.69 0.17 22)`                                      |
| `danger-hover`    | `#b31220`   | `#fb817f`   | `oklch(0.49 0.19 25)`                                      | `oklch(0.74 0.15 22)`                                      |
| `danger-active`   | `#9b0f1b`   | `#e8575b`   | `oklch(0.44 0.17 25)`                                      | `oklch(0.65 0.18 22)`                                      |
| `danger-soft`     | `#ffe5e4`   | `#481b1c`   | `oklch(0.945 0.03 20)`                                     | `oklch(0.29 0.07 20)`                                      |
| `danger-fg`       | `#b32228`   | `#feaaa9`   | `oklch(0.5 0.18 25)`                                       | `oklch(0.82 0.1 20)`                                       |
| `fg-on-danger`    | `#fffbfa`   | `#170908`   | `oklch(0.99 0.005 25)`                                     | `oklch(0.16 0.025 22)`                                     |
| `info`            | `#0c82bf`   | `#55aee8`   | `oklch(0.58 0.13 240)`                                     | `oklch(0.72 0.12 240)`                                     |
| `info-soft`       | `#dcf0ff`   | `#112b40`   | `oklch(0.945 0.03 240)`                                    | `oklch(0.28 0.05 245)`                                     |
| `info-fg`         | `#075a8e`   | `#94cff9`   | `oklch(0.45 0.11 245)`                                     | `oklch(0.83 0.085 240)`                                    |
| `priority-urgent` | `#c9222b`   | `#f66c6d`   | `oklch(0.54 0.2 25)`                                       | `oklch(0.7 0.17 22)`                                       |
| `priority-high`   | `#c46016`   | `#f49d4f`   | `oklch(0.6 0.15 50)`                                       | `oklch(0.77 0.14 60)`                                      |
| `priority-medium` | `#297ab6`   | `#55aee8`   | `oklch(0.56 0.12 245)`                                     | `oklch(0.72 0.12 240)`                                     |
| `priority-low`    | `#6e717e`   | `#8a8f9c`   | `oklch(0.55 0.02 275)`                                     | `oklch(0.65 0.02 268)`                                     |
| `chart-1`         | `#5252d8`   | `#8082f7`   | `oklch(0.52 0.2 277)`                                      | `oklch(0.66 0.17 280)`                                     |
| `chart-2`         | `#009a9b`   | `#27b0b0`   | `oklch(0.62 0.11 195)`                                     | `oklch(0.69 0.11 195)`                                     |
| `chart-3`         | `#ca791d`   | `#d38824`   | `oklch(0.65 0.14 62)`                                      | `oklch(0.69 0.14 68)`                                      |
| `chart-4`         | `#c32e85`   | `#db509c`   | `oklch(0.56 0.2 350)`                                      | `oklch(0.64 0.19 350)`                                     |
| `chart-5`         | `#0089ca`   | `#2b8ecd`   | `oklch(0.6 0.14 240)`                                      | `oklch(0.62 0.13 242)`                                     |
| `chart-6`         | `#21914e`   | `#41aa66`   | `oklch(0.58 0.14 152)`                                     | `oklch(0.66 0.14 152)`                                     |

## Accents

Only these change. An accent is little more than a hue, so the rest follows.

### Light

| Token           | Iris      | Ocean     | Emerald   | Amber     | Rose      |
| --------------- | --------- | --------- | --------- | --------- | --------- |
| `ring`          | `#5252d8` | `#006eb3` | `#177c52` | `#b66c18` | `#ba1f5a` |
| `accent`        | `#5252d8` | `#006eb3` | `#177c52` | `#f2a02a` | `#ba1f5a` |
| `accent-hover`  | `#4641c7` | `#005fa3` | `#006d45` | `#e59320` | `#a8004c` |
| `accent-active` | `#3b30b6` | `#005093` | `#005e37` | `#d78619` | `#97003f` |
| `accent-soft`   | `#e7ebff` | `#dcf0ff` | `#dbf4e6` | `#fce9d7` | `#ffe4ea` |
| `accent-fg`     | `#4644c2` | `#005f9f` | `#056c46` | `#7f490c` | `#a5104d` |
| `fg-on-accent`  | `#fbfbff` | `#fbfbff` | `#fbfbff` | `#22150a` | `#fbfbff` |

### Dark

| Token           | Iris      | Ocean     | Emerald   | Amber     | Rose      |
| --------------- | --------- | --------- | --------- | --------- | --------- |
| `ring`          | `#8792ff` | `#5ea5df` | `#6bb08c` | `#cf8f43` | `#ea7192` |
| `accent`        | `#8792ff` | `#5ea5df` | `#6bb08c` | `#cf8f43` | `#ea7192` |
| `accent-hover`  | `#9aa6ff` | `#79b6ea` | `#84bf9f` | `#dca363` | `#f58aa4` |
| `accent-active` | `#7781f4` | `#4996d3` | `#57a17b` | `#c17e28` | `#dd5e82` |
| `accent-soft`   | `#23274d` | `#142e42` | `#193125` | `#3c260a` | `#461b27` |
| `accent-fg`     | `#b3bfff` | `#9ecaef` | `#a6d0b8` | `#e5bc90` | `#f9aabc` |
| `fg-on-accent`  | `#0b0c18` | `#0b0c18` | `#0b0c18` | `#0b0c18` | `#0b0c18` |

## Type

Geist for reading. Geist Mono for IDs and dates. Weights are 400, 500, and 600.

| Name   | Size | Line height | Letter spacing |
| ------ | ---- | ----------- | -------------- |
| `xs`   | 12px | 16px        | 0              |
| `sm`   | 13px | 20px        | 0              |
| `base` | 14px | 21px        | 0              |
| `md`   | 16px | 24px        | 0              |
| `lg`   | 20px | 28px        | -0.015em       |
| `xl`   | 24px | 32px        | -0.02em        |
| `2xl`  | 30px | 36px        | -0.025em       |
| `3xl`  | 36px | 40px        | -0.03em        |

Body text is `base`. Page titles are `xl`, card titles `md`, and labels `sm` or `xs`.

## Spacing

Multiples of 4px: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64.

Cards have 20px of padding and tables 48px rows. In the compact density those become 14px and 38px.

## Radius

| Name | Size | For                |
| ---- | ---- | ------------------ |
| `sm` | 6px  | Buttons and fields |
| `md` | 10px | Cards and menus    |
| `lg` | 14px | Dialogs            |

Badges, avatars, and switches are fully round.

## Shadows

| Name | Light                                                                                 | Dark                                                                    |
| ---- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `sm` | `0 1px 2px oklch(0.3 0.03 275 / 0.06), 0 1px 1px oklch(0.3 0.03 275 / 0.04)`          | `0 1px 2px oklch(0 0 0 / 0.3), 0 0 0 0 transparent`                     |
| `md` | `0 8px 24px -6px oklch(0.3 0.03 275 / 0.16), 0 2px 6px oklch(0.3 0.03 275 / 0.06)`    | `0 10px 28px -6px oklch(0 0 0 / 0.55), 0 2px 6px oklch(0 0 0 / 0.3)`    |
| `lg` | `0 28px 64px -16px oklch(0.3 0.03 275 / 0.28), 0 6px 16px oklch(0.3 0.03 275 / 0.08)` | `0 32px 72px -16px oklch(0 0 0 / 0.75), 0 6px 18px oklch(0 0 0 / 0.35)` |

In the dark theme, raised surfaces also have a faint light edge along the top.

## Focus

A 2px `ring` outline, 2px away. The gap shows the surface below, so it reads on any color.

## Motion

| Name   | Time  | For                       |
| ------ | ----- | ------------------------- |
| `fast` | 120ms | Hover, press, and closing |
| `base` | 200ms | Menus and dialogs opening |
| `slow` | 320ms | Sheets and progress       |

Everything eases out with `cubic-bezier(0.16, 1, 0.3, 1)`. Motion stops when the device asks for less,
or when it is switched off in settings.
