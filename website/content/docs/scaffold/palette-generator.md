---
layout: docs.njk
title: Palette generator
description:
  Generate primitive color scales from numeric OKLCH seed definitions.
permalink: /docs/scaffold/palette-generator/
humanReviewed: true
---

# Palette generator

Argot can build out all the custom properties for your site's color palette. You
provide any number of _seed colors_, and Argot will generate 16 shades of each,
ranging from nearly white (e.g. `--blue-1`) to nearly black (e.g. `--blue-16`).

You may provide a color name of your choice for each seed color; if you omit a
name, Argot will generate one from 30 presets based on hue and chroma
(vividness).

## CLI

Seed colors must be defined in your [Argot config
file]({{ '/docs/reference/#palette-seed-colors' | url }}). Run the palette CLI
command to generate the palette based on the seed colors:

```bash
argot palette [output.css] [--force] [--dry-run]
argot palette --add [<color> | <name> <color>] [--dry-run]
argot palette --remove [<name>] [--dry-run]
```

| Argument / flag | Meaning                                                                        |
| --------------- | ------------------------------------------------------------------------------ |
| `output.css`    | Destination (default `./vars-primitive.css` under the scaffold directory)      |
| `--force`       | Allow replacing an existing output file (plain generate only)                  |
| `--dry-run`     | Validate and render without writing (still needs `--force` if the path exists) |
| `--add`         | Add a seed to config and regenerate primitive CSS                              |
| `--remove`      | Remove a seed from config and regenerate primitive CSS                         |

Directories are created if needed (except when `--dry-run` is used).

Usage examples:

```bash
argot palette
argot palette ./styles/vars-primitive.css
argot palette ./styles/vars-primitive.css --dry-run
argot palette ./styles/vars-primitive.css --force
argot palette --add '#663399'
argot palette --add brand '#663399'
argot palette --remove brand
```

For interactive first-time setup (seeds, scaffold, config), prefer
[`argot init`]({{ '/docs/getting-started/' | url }}).

### Seed colors

Each entry in `seedColors` may be specified as a string or an object containing
a `color` string and a optional `name`:

```json
…
"palette": {
  "seedColors": [
    "#99aaa",
    { "color": "oklch(71% 0.11 183deg)", "name": "green" },
    { "color:": "#da839b", "name": "red" }
  ]
}
```

Color strings may be specified using any valid CSS color format. Names must be
alphanumeric and may contain hyphens and underscores. Where no color name is
provided, Argot will generate a meaningful name. Names must not collide with
another seed’s reserved color steps (e.g. `blue` and `blue-1`).

We recommend the interactive [Theme Machine](https://tools.keithjgrant.com/) to
help select seed colors.

### Options

Other options may be provided under the `palette` object in Argot config:

| Option           | Values                                                     | Default    |
| ---------------- | ---------------------------------------------------------- | ---------- |
| `lightnessCurve` | `uniform`, `inclusive`, `centered`                         | `uniform`  |
| `chromaCurve`    | `centered`, `weighted`                                     | `centered` |
| `format`         | `oklch`, `hex`, `rgb`, `hsl`, `hwb`, `oklab`, `lch`, `lab` | `oklch`    |

If palette generation produces any out-of-gamut colors, these will be adjusted
to stay within the P3 gamut (for `oklch` / `oklab` / `lch` / `lab` formats) or
sRGB (for `hex` / `rgb` / `hsl` / `hwb` formats).

### Color curves

The `lightnessCurve` and `chromaCurve` values influence how the 16 shades are
generated from each seed color.

Values for the Lightness Curve:

| Curve         | Behavior                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **uniform**   | Uses hand-crafted lightness scales and ensures all palettes share uniform lightness. Seed colors may be rounded slightly. |
| **inclusive** | Preserves seed colors exactly and evenly spaces shades around them.                                                       |
| **centered**  | Places the seed colors at the middle of the scale                                                                         |

Values for Chroma Curve:

| Curve        | Behavior                                                                              |
| ------------ | ------------------------------------------------------------------------------------- |
| **centered** | Shades near the center of the scale have the highest chroma.                          |
| **weighted** | Shades near the seed color have the highest chroma. Useful for light/pastel palettes. |

After calculation, colors are gamut-mapped and rounded for CSS output.

## Output CSS

Example output, produced from the seed color `oklch(70% 0.11 183deg)` using the
default `uniform` lightness curve and `centered` chroma curve:

```css
:root {
  /* seafoam (seed: 6) */
  --seafoam-1: oklch(98% 0.017111 183);
  --seafoam-2: oklch(97% 0.035444 183);
  --seafoam-3: oklch(93% 0.058667 183);
  --seafoam-4: oklch(84% 0.069667 183);
  --seafoam-5: oklch(80% 0.092889 183);
  --seafoam-6: oklch(71% 0.11 183);
  --seafoam-7: oklch(66% 0.116111 183);
  --seafoam-8: oklch(58% 0.122222 183);
  --seafoam-9: oklch(53% 0.116111 183);
  --seafoam-10: oklch(49% 0.11 183);
  --seafoam-11: oklch(42% 0.099 183);
  --seafoam-12: oklch(35.0918% 0.084653 182.819);
  --seafoam-13: oklch(27.1722% 0.065654 182.565);
  --seafoam-14: oklch(20.1626% 0.048754 182.448);
  --seafoam-15: oklch(16.0667% 0.038784 182.714);
  --seafoam-16: oklch(10.1917% 0.024759 181.742);
}
```

The comment indicates which of the 16 shades most closely matches the seed color
for reference (`--seafoam-6` in this example).

These colors render as follows:

<div class="palette-demo">
  <div style="--_c: oklch(98% 0.017111 183)">1</div>
  <div style="--_c: oklch(97% 0.035444 183)">2</div>
  <div style="--_c: oklch(93% 0.058667 183)">3</div>
  <div style="--_c: oklch(84% 0.069667 183)">4</div>
  <div style="--_c: oklch(80% 0.092889 183)">5</div>
  <div style="--_c: oklch(71% 0.11 183)">6</div>
  <div style="--_c: oklch(66% 0.116111 183)">7</div>
  <div style="--_c: oklch(58% 0.122222 183)">8</div>
  <div style="--_c: oklch(53% 0.116111 183)">9</div>
  <div style="--_c: oklch(49% 0.11 183)">10</div>
  <div style="--_c: oklch(42% 0.099 183)">11</div>
  <div style="--_c: oklch(35.0918% 0.084653 182.819)">12</div>
  <div style="--_c: oklch(27.1722% 0.065654 182.565)">13</div>
  <div style="--_c: oklch(20.1626% 0.048754 182.448)">14</div>
  <div style="--_c: oklch(16.0667% 0.038784 182.714)">15</div>
  <div style="--_c: oklch(10.1917% 0.024759 181.742)">16</div>
</div>

The unnumbered `--seafoam` alias targets the step nearest the seed color for
reference.

## JavaScript API

Palette functions are available for import to use programmatically.

**Browser-safe** (import from `argot-css/palette`):

- `normalizePaletteDefinition`
- `parseCssColor` — CSS color string → `{ l, c, h }` for composing seeds
- `generatePalette` — structured scales (raw OKLCH before output mapping)
- `renderPaletteCss` / `generatePaletteCss`

**Node only** (import from `argot-css/palette/node`):

- `loadPaletteDefinition(path)`
- `writePalette(outPath, definition, { force?, dryRun? })`

Seeds are **CSS color** strings (or `{ name, color }`). Example:

```js
import { generatePaletteCss } from 'argot-css/palette';

const css = generatePaletteCss({
  seedColors: [{ name: 'brand', color: '#663399' }],
});
```

Full signatures: [JavaScript API]({{ '/docs/reference/api/' | url }}).

## Theme Machine

Interactive palette authoring lives on
[Theme Machine](https://tools.keithjgrant.com). Argot’s generator is the
headless engine for the same family of curves. Export or hand-author a
definition JSON, then generate CSS here—Argot does not embed the Theme Machine
UI.

## Related

- [Scaffold]({{ '/docs/scaffold/' | url }}) — where primitives sit in the tree
- [Semantic tokens]({{ '/docs/tokens/' | url }}) — map scales to intent
- [Custom property structure]({{ '/docs/custom-property-structure/' | url }})
