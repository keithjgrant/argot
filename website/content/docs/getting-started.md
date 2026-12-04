---
layout: docs.njk
title: Getting started
description:
  First-hour walkthrough—process CSS, adopt semantic tokens, optional palette
  and lint.
permalink: /docs/getting-started/
humanReviewed: true
---

# Getting started

This page is a quick introduction to some of Argot’s features. For package
requirements, install options, and library entrypoints, see
[Installation]({{ '/docs/installation/' | url }}).

Argot offers several useful features. Here are some places you might want to
start.

<div class="alert" data-alert="danger" style="--_prose-flow: var(--space-xl)">
  We're looking for feedback on the initial flow when scaffolding a project. Please
  <a href="https://github.com/keithjgrant/argot/issues/27">leave a comment</a>
  if you have suggestions.
</div>

## Process a stylesheet

To use the Argot **CSS processor**, first install the package, `argot-css`:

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

_Semantic_ tokens are a key part of Argot's recommended [custom property
strategy]({{ '/docs/custom-property-structure/' | url }}).

Begin by **generating an empty template** of [semantic custom
properties]({{ '/docs/custom-property-structure/#2.-semantic' | url }}), then
fill in values (usually from your primitives):

```bash
argot semantics ./styles/vars-semantic.css
# or include extended-tier names:
argot semantics --extended ./styles/vars-semantic.css
```

Assign values to the semantic properties:

```css
:root {
  --bg-main: var(--gray-2);
  --bg-inset: var(--gray-1);
  --bg-raised: var(--gray-4);
  /* … */

  --text-primary: var(--gray-16);
  --text-secondary: var(--gray-14);
  /* … */
}
```

Use the semantic properties throughout your stylesheet for consistency:

```css
.card {
  background: var(--bg-raised);
  color: var(--text-primary);
  border-radius: var(--border-radius-md);
  box-shadow: var(--box-shadow);
}
```

Browse the full set of semantic tokens and their intended use: [Browse
tokens]({{ '/docs/tokens/' | url }}).

## Generate a color palette

Create a stylesheet partial with all your site's colors. Create an `.argot.json`
config file and add _seed colors_ using any valid CSS color format:

```json
{
  "palette": {
    "output": "output": "styles/vars-primitive.css",
    "seedColors": [
      { "name": "gray", "color": "#767b80" },
      { "name": "blue", "color": "oklch(60%, 0.12 250deg)" }
    ]
  }
}
```

If you need help finding your seed colors, we recommend the
[Theme Machine](https://tools.keithjgrant.com/theme-machine/).

Once your seed colors are defined, run the Argot palette command to generate a
stylesheet with 16 shades of each seed color.

```bash
argot palette
```

Details: [Palette generator]({{ '/docs/scaffold/palette-generator/' | url }}).

## Start a stylesheet scaffold

The **scaffold** command builds a full starter set of stylesheet partials.

```bash
argot scaffold --directory "./styles"
```

This builds a structured set of CSS partials, including an `index.css`
entrypoint, semantic properties, color palettes (if defined in your config), CSS
reset, and placeholder files to begin building your site.

```text
styles/
  index.css           # entrypoint with default layers defined
  vars-primitive.css  # color primitive custom properties
  vars-semantic.css   # semantic tokens custom properties (template)
  reset.css           # unopinionated CSS reset
  base.css            # empty starter for document defaults
  layout.css          # empty starter for layout styles
  modules/
    index.css         # empty starter to @import each module partial
```

See [Scaffold]({{ '/docs/scaffold/' | url }}) and
[Architecture]({{ '/docs/scaffold/architecture/' | url }}).

## Suggested npm scripts

```json
{
  "scripts": {
    "argot": "argot styles/index.css dist/styles.css",
    "argot:tokens": "argot semantics ./styles/vars-semantic.css",
    "argot:palette": "argot palette ./styles/vars-primitive.css --force"
  }
}
```

See [CLI documentation]({{ '/docs/reference/cli/' | url }}) for full details on
using the CLI.

## Next reading

- [Custom property structure]({{ '/docs/custom-property-structure/' | url }}) —
  primitive → semantic → module
- [Installation]({{ '/docs/installation/' | url }}) — library subpaths, checkout
  workflow
- [CLI reference]({{ '/docs/reference/' | url }}) — command cheat sheet
