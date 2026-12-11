# NEXORA design handoff

Everything needed to have NEXORA as an editable Figma file. All of it comes from the finished app,
so it matches what is built.

**There is no Figma file yet.** Creating one takes a Figma account, so that last step is yours.
It takes a few minutes.

## Make the Figma file

You need the [Figma desktop app](https://www.figma.com/downloads/). Plugins can't be added this way
in a browser.

1. Create a new, empty design file.
2. Open **Plugins > Development > Import plugin from manifest…**
3. Choose `docs/figma-handoff/figma-plugin/manifest.json`.
4. Run **Plugins > Development > NEXORA design file > Build everything**.

It adds three pages:

| Page               | Holds                                                                           |
| ------------------ | ------------------------------------------------------------------------------- |
| NEXORA Foundations | Colors in every theme and accent, type, spacing, radius, and shadows            |
| NEXORA Components  | Components with variants and auto layout, 48 icons, and a preview of each theme |
| NEXORA Screens     | All 86 screens as editable layers, in a section for each                        |

It also adds color variables with ten modes (five accents, light and dark), text styles, and shadow
styles. The screens use them, so changing a variable changes the screens.

The plugin works offline and sends nothing anywhere. To try it quickly first, run **Build
foundations and components only**.

### What to expect

- **It hasn't been run in Figma.** It was checked against Figma's published plugin definitions and
  in a simulation. If something goes wrong, the message at the bottom of Figma says what.
- **Screens are positioned exactly, without auto layout.** Every layer can be edited, but they won't
  reflow. The components do use auto layout.
- **Screens are not made of the components.** They are drawn from the app, layer by layer.
- **Figma's free plan has fewer variable modes.** There, themes get a collection each instead.
- **Fonts.** The design uses Geist and Geist Mono, which are on Google Fonts. Without them, Inter
  is used, and text widths will differ a little.

### If the plugin doesn't work

Drag files from `svg/` into Figma. Each is a whole screen with editable text and shapes, though not
linked to variables. They differ from the app in a median of about 0.4% of pixels.

## What's here

| Path             | Holds                                                 |
| ---------------- | ----------------------------------------------------- |
| `figma-plugin/`  | The plugin above                                      |
| `svg/`           | 86 screens with editable text                         |
| `screenshots/`   | The same screens as pictures, plus the UI kit         |
| `tokens/`        | Design tokens, for Figma or code                      |
| `tools/`         | The scripts that made all this                        |
| `foundations.md` | Colors, type, spacing, radius, shadows, motion        |
| `components.md`  | Every component, with its sizes, variants, and states |
| `layouts.md`     | How each screen adapts to its width                   |
| `screens.md`     | A list of every screen                                |

In `tokens/`, `tokens.dtcg.json` and `modes/` follow the Design Tokens Community Group format.
`figma-variables.json` holds the same values arranged as Figma collections, and `tokens.css` is a
copy of the app's own source.

## Make it again

After changing the app:

```bash
npm run build
npx next start -p 3100
```

Then, in another terminal:

```bash
node docs/figma-handoff/tools/capture.mjs
node docs/figma-handoff/tools/build-tokens.mjs
node docs/figma-handoff/tools/build-plugin.mjs
node docs/figma-handoff/tools/build-docs.mjs
```
