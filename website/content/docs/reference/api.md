---
layout: docs.njk
title: JavaScript API
description:
  Library entrypoints, palette and semantics helpers, and Stylelint exports.
permalink: /docs/reference/api/
---

# JavaScript API

Programmatic surface of the **`argot-css`** package. The
[CLI]({{ '/docs/reference/cli/' | url }}) is the primary intended way to use
Argot; the JS interface is documented here for convenience.

The API is still evolving prior to a stable 1.0. Prefer the published TypeScript
declarations in the install for exact types.

## Conventions

- **Node.js ≥ 22.18** for the CLI and Node-only entrypoints.
- **Native ESM** only. No root `import 'argot-css'` — use subpath exports.
- Functions are **synchronous** and **throw** on failure unless noted.
  Validation errors name the invalid field. Messages are human-readable; there
  is no machine-readable error-code API.
- Unless noted, APIs do **not** mutate inputs. File writers only touch the
  explicit output path you pass.

## Typical workflows

**Primitive palette**

1. Build a palette definition in memory or load JSON in Node.
2. Call `generatePalette()`, `generatePaletteCss()`, or `renderPaletteCss()`.
3. Optionally `writePalette()` (or `argot palette`) to write CSS.

**Semantic templates**

1. `writeTemplate()` or `argot semantics` emits a semantic custom-property
   template.
2. Assign values in the consumer project (often from palette primitives).

## Entrypoints

| Subpath                                      | Environment  | Role                                                                |
| -------------------------------------------- | ------------ | ------------------------------------------------------------------- |
| `argot-css/palette`                          | Browser-safe | Validate definitions, generate scales, render CSS, parse CSS colors |
| `argot-css/palette/node`                     | Node         | Load definition JSON; write palette CSS                             |
| `argot-css/semantics`                        | Node         | Generate / write semantic templates                                 |
| `argot-css/processor`                        | Node         | PostCSS pipeline: `@import`, Stylelint, minify, write output        |
| `argot-css/stylelint`                        | Node         | Named Stylelint rule exports (e.g. `colorContrast`)                 |
| `argot-css/stylelint/config`                 | Node         | Shareable Stylelint config                                          |
| `argot-css/stylelint-default`                | Node         | Processor’s built-in Stylelint config object                        |
| `argot-css/tokens/*`                         | Any (JSON)   | Packaged vocabulary files                                           |
| `argot-css/templates/semantics-core.css`     | CSS          | Static core semantic template                                       |
| `argot-css/templates/semantics-extended.css` | CSS          | Static core + extended template                                     |

**Browser-safe** means the palette entrypoint does not require Node built-ins or
browser globals. Resolve the package with a bundler or other ESM loader as
usual. Do not import internal `src/` or `dist/` paths.

## Palette definitions

Input type: `PaletteDefinition` (from `argot-css/palette`).

```json
{
  "version": 1,
  "seedColors": [
    { "name": "gray", "color": "oklch(60% 0.015 250)" },
    { "name": "brand", "color": "#009366" },
    "oklch(70% 0.12 40)"
  ],
  "lightnessCurve": "inclusive",
  "chromaCurve": "weighted",
  "format": "oklch"
}
```

| Field            | Rules                                                                                     |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `version`        | Optional; only `1` is supported when present                                              |
| `seedColors`     | Optional array (default `[]`). Each entry is a CSS color string **or** `{ name?, color }` |
| `name`           | Optional. Pattern `^[a-zA-Z][a-zA-Z0-9]*(?:-[a-zA-Z0-9]+)*$`. Generated when omitted      |
| `color`          | Required on object seeds: any Color.js-parseable opaque CSS color                         |
| `lightnessCurve` | `uniform` (default), `inclusive`, `centered`                                              |
| `chromaCurve`    | `centered` (default), `weighted`                                                          |
| `format`         | `oklch` (default), `hex`, `rgb`, `hsl`, `hwb`, `oklab`, `lch`, `lab`                      |

Unknown fields and unsupported versions are **rejected**. Seeds are parsed to
OKLCH for calculation. Names must not collide with another seed’s reserved step
properties (`--name-1` … `--name-16`).

Curve behavior and CSS output shape: [Palette
generator]({{ '/docs/scaffold/palette-generator/' | url }}). Project config uses
the same palette fields under a `palette` key (plus `output`); see
[Options]({{ '/docs/reference/' | url }}).

Wide-gamut formats (`oklch`, `oklab`, `lch`, `lab`) map toward **P3** on
serialize; `hex` / `rgb` / `hsl` / `hwb` map to **sRGB**. Palette generation
does not guarantee accessible contrast for semantic pairings.

## `argot-css/palette`

### `normalizePaletteDefinition(value: unknown): NormalizedPaletteDefinition`

Validate external input and return a fresh definition with defaults filled,
`version: 1`, and normalized `seedColors` (`name` + numeric `l` / `c` / `h`).
Does not calculate steps or write CSS.

```js
import { normalizePaletteDefinition } from 'argot-css/palette';

const definition = normalizePaletteDefinition({
  seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
});
// => {
//   version: 1,
//   seedColors: [{ name: 'brand', l: 0.6, c: 0.2, h: 250 }],
//   options: {
//     lightnessCurve: 'uniform',
//     chromaCurve: 'centered',
//     format: 'oklch',
//   },
// }
```

### `parseCssColor(value: string): OklchColor`

Convert a standalone opaque CSS color to numeric `{ l, c, h }`. Accepts hex,
named colors, `oklch()`, and similar. Rejects transparency, malformed colors,
and context-dependent values (`currentColor`, `var(--brand)`, …).

Achromatic colors with no hue use `h: 0`. No output-gamut mapping.

```js
import { parseCssColor } from 'argot-css/palette';

parseCssColor('#663399');
// => { l: …, c: …, h: … }
```

### `generatePalette(definition: PaletteDefinition): Palette`

Validate and return structured scales with **raw** OKLCH coordinates (before
output gamut mapping / rounding):

```ts
interface Palette {
  version: 1;
  options: PaletteOptions;
  colors: {
    name: string;
    baseStep: number; // one-based, 1–16
    steps: { step: number; l: number; c: number; h: number }[];
  }[];
}
```

Color order follows input order. `step` / `baseStep` are one-based; array
indexes are zero-based. Format is retained on the result but does not change raw
steps.

```js
import { generatePalette } from 'argot-css/palette';

const palette = generatePalette({
  seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
  lightnessCurve: 'inclusive',
});

const brand = palette.colors[0];
const rawBase = brand.steps[brand.baseStep - 1];
```

### `renderPaletteCss(palette: Palette): string`

Render a model from `generatePalette()` to a `:root` block: `--name-1` …
`--name-16`, then `--name: var(--name-N)` using `baseStep`. Includes a generated
file comment and trailing newline. Gamut mapping and rounding happen here.

Not a general validator for arbitrary third-party palette objects—prefer
definitions + `generatePalette()`.

### `generatePaletteCss(definition: PaletteDefinition): string`

`generatePalette()` then `renderPaletteCss()`.

```js
import { generatePaletteCss } from 'argot-css/palette';

const css = generatePaletteCss({
  seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
  format: 'hex',
});
```

### Exported palette types

Useful exports include `PaletteDefinition`, `SeedColor`, `OklchColor`,
`NormalizedPaletteDefinition`, `Palette`, `PaletteScale`, `PaletteStep`, and
option-related types. TypeScript types do not replace runtime validation of
imported JSON.

## `argot-css/palette/node`

Node only. Relative paths resolve against `process.cwd()`.

### `loadPaletteDefinition(filename: string): NormalizedPaletteDefinition`

Read UTF-8 JSON, parse, validate/normalize. Read, JSON, and definition errors
include the resolved path.

```js
import { loadPaletteDefinition } from 'argot-css/palette/node';

const definition = loadPaletteDefinition('./palette.json');
```

### `writePalette(outPath, definition, options?): WritePaletteResult`

Generate CSS and write synchronously.

```ts
interface WritePaletteOptions {
  force?: boolean; // default false
  dryRun?: boolean; // default false
  root?: string; // default process.cwd(); output must stay inside
}

interface WritePaletteResult {
  path: string; // absolute
  css: string; // always returned, including dry runs
  written: boolean;
}
```

- Parent directories are created only on a real write.
- Existing files need `force: true` (including dry runs that target an existing
  path).
- Output directories and final-path symlinks are refused even with `force`.
- Paths outside `root` are refused.
- Invalid definitions fail before any filesystem create.

```js
import { loadPaletteDefinition, writePalette } from 'argot-css/palette/node';

const definition = loadPaletteDefinition('./palette.json');
writePalette('./styles/vars-primitive.css', definition, { dryRun: true });
writePalette('./styles/vars-primitive.css', definition);
```

The CLI `argot palette` uses project config seeds and the same overwrite /
dry-run rules; it does not run Stylelint or semantics as a side effect. See
[CLI]({{ '/docs/reference/cli/' | url }}).

## `argot-css/semantics`

Node only. Same template behavior as
[`argot semantics`]({{ '/docs/reference/cli/' | url }}#argot-semantics-path---extended---force---dry-run).

| Function                                               | Role                                                                                                                         |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `generateCss(options?: TokenOptions): string`          | Load packaged tokens and render CSS. `extended` defaults to `false`.                                                         |
| `renderCss(sections: readonly TokenSection[]): string` | Render already-loaded sections.                                                                                              |
| `writeTemplate(outPath, options?, writeOptions?)`      | Generate and write with the same path rules as `writePalette` (`force`, `dryRun`, `root`). Returns `{ path, css, written }`. |

```js
import { generateCss, writeTemplate } from 'argot-css/semantics';

generateCss({ extended: true });
writeTemplate(
  './styles/vars-semantic.css',
  { extended: false },
  { force: true },
);
```

Exported types include `TokenOptions`, `TokenRecord`, `TokenSection`,
`WriteTemplateOptions`, and `WriteTemplateResult`. Token records carry `name`,
`value`, `description`, `tier`, `type`, `usage`, `pairsWith`, and `related`.
Empty values render as empty declarations. Loading/index helpers are not public
package exports.

Vocabulary overview: [Semantic
tokens]({{ '/docs/scaffold/semantic-tokens/' | url }}).

## `argot-css/processor`

Node only. Same pipeline as the CLI when the first argument is a `.css` file:
inline local `@import`s, run Stylelint, optionally minify, write the destination
file. Paths must be absolute or resolved the same way your host would resolve
them before calling.

| Function                                                          | Role                                                                                                                                                  |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `processStylesheet(sourceFile, destFile, config?): Promise<void>` | Read `sourceFile`, run the pipeline, write `destFile`. Options live under `config.processor` (see [Configuration]({{ '/docs/reference/configuration/' | url }})). |

```js
import path from 'node:path';
import { processStylesheet } from 'argot-css/processor';

const root = process.cwd();
await processStylesheet(
  path.join(root, 'styles/main.css'),
  path.join(root, 'dist/styles.css'),
  { processor: { minify: true } },
);
```

Processor behavior and import rules:
[Processor]({{ '/docs/processor/' | url }}).

## Stylelint

```js
// stylelint.config.js
export default {
  extends: ['argot-css/stylelint/config'],
};
```

- `argot-css/stylelint` — named rule exports (at least `colorContrast`).
- `argot-css/stylelint/config` — registers the plugin and enables
  `argot/color-contrast`.
- `argot-css/stylelint-default` — config object used when the processor runs
  without `--lint-config`.

Details: [Linting]({{ '/docs/processor/linting/' | url }}).

## Static tokens and templates

```js
import textTokens from 'argot-css/tokens/color-text.json' with { type: 'json' };
```

Token JSON is Argot’s DTCG-**shaped** vocabulary (descriptions, tiers, optional
relationship metadata)—not a promise of full DTCG interchange.

Static CSS templates are available for projects that prefer a file import over
`generateCss` / `writeTemplate`. CSS import resolution depends on the consumer’s
tooling.

## Related

- [Installation]({{ '/docs/installation/' | url }})
- [CLI]({{ '/docs/reference/cli/' | url }})
- [Technical details]({{ '/docs/reference/technical/' | url }})
- [Palette generator]({{ '/docs/scaffold/palette-generator/' | url }})
- [Semantic tokens]({{ '/docs/scaffold/semantic-tokens/' | url }})
