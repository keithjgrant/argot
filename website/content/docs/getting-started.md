---
layout: docs.njk
title: Getting started
description:
  First-hour walkthrough—process CSS, adopt semantic tokens, optional palette
  and lint.
permalink: /docs/getting-started/
---

# Getting started

This page is a quick introduction to some of Argot’s features. For package
requirements, install options, and library entrypoints, see
[Installation]({{ '/docs/installation/' | url }}).

Argot offers several useful features. Here are some places you might want to
start.

## Process a stylesheet

To use the Argot CSS processor, first install the package, `argot-css`:

```bash
npm install --save-dev argot-css
```

Node.js **22.18+** is required. The CLI binary is `argot`.

Add this script to your package.json, adjusting the input and output filenames
as needed:

```json
{
  "scripts": {
    "argot": "argot styles/index.css dist/output.css"
  }
}
```

Run `npm argot` to execute the script.

Argot will:

1. Inline local `@import`s (including mid-file imports)
2. Run Stylelint (default recommended + Argot color-contrast, or your config)
3. Minify with cssnano
4. Write the result to the specified output file.

Example index.css:

```css
@layer reset, base, theme, layout, modules;

@import 'reset.css' layer(reset);
@import 'base.css' layer(base);
@import 'variables.css' layer(theme);
@import 'layout.css' layer(layout);
@import 'modules/index.css' layer(modules);
```

Specify your custom lint config with the `--lint-config` parameter:

```bash
argot styles/index.css dist/styles.css --lint-config "./stylelint.config.js"
```

For a deeper look, see [Processor]({{ '/docs/processor/' | url }}).

## Adopt semantic token names

Generate an empty template of shared intent-based custom properties, then fill
in values (usually from your primitives):

```bash
argot semantics ./styles/vars-semantic.css
# or include extended-tier names:
argot semantics --extended ./styles/vars-semantic.css
```

Assign values:

```css
:root {
  --text-primary: var(--gray-16);
  --bg-body: var(--gray-2);
  /* … */
}
```

Use semantic names in components:

```css
.card {
  background: var(--bg-raised);
  color: var(--text-primary);
}
```

Browse the full vocabulary: [Browse tokens]({{ '/docs/tokens/' | url }}). Read
the model: [Custom property
structure]({{ '/docs/custom-property-structure/' | url }}).

## 3. Optional: generate a primitive palette

Define seed colors as numeric OKLCH, then emit `--name-1` … `--name-16` scales:

```json
{
  "version": 1,
  "seedColors": [
    { "name": "gray", "l": 0.6, "c": 0.015, "h": 250 },
    { "name": "brand", "l": 0.6, "c": 0.2, "h": 250 }
  ],
  "options": {
    "lightnessCurve": "inclusive",
    "chromaCurve": "weighted"
  }
}
```

```bash
argot palette ./palette.json ./styles/vars-primitive.css
```

Existing output needs `--force`. Preview with `--dry-run`. Map those primitives
into your semantic file from step 2.

Details: [Palette generator]({{ '/docs/scaffold/palette-generator/' | url }}).

## 4. Optional: start from a scaffold

```bash
argot scaffold
```

Drops a layered CSS tree (entrypoint, reset, base, primitives/semantics hooks,
modules). Fill values, then process the entry file. See
[Scaffold]({{ '/docs/scaffold/' | url }}) and
[Architecture]({{ '/docs/scaffold/architecture/' | url }}).

## Suggested npm scripts

```json
{
  "scripts": {
    "css": "argot styles/index.css dist/styles.css",
    "tokens": "argot semantics ./styles/vars-semantic.css",
    "palette": "argot palette ./palette.json ./styles/vars-primitive.css --force"
  }
}
```

## Next reading

- [Custom property structure]({{ '/docs/custom-property-structure/' | url }}) —
  primitive → semantic → module
- [Installation]({{ '/docs/installation/' | url }}) — library subpaths, checkout
  workflow
- [CLI reference]({{ '/docs/reference/' | url }}) — command cheat sheet
