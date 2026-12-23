---
layout: docs.njk
title: Semantic tokens
description:
  Shared intent-based custom property vocabulary, templates, and reference.
permalink: /docs/tokens/
humanReviewed: true
---

# Semantic tokens

Argot defines a **shared vocabulary** of CSS custom property names for common UI
needs: background colors, text, borders, type, spacing, and more. The goal
behind this is for your key _semantic_ custom property names to stay stable
across projects. The values will differ for every site you design, but the
language will always be the same.

The vocabulary is the second tier in [custom property
structure]({{ '/docs/custom-property-structure/' | url }}) (primitive →
**semantic** → module).

### Core vs extended sets

| Tier         | Intent                                               |
| ------------ | ---------------------------------------------------- |
| **Core**     | Common UI needs most projects share                  |
| **Extended** | Optional extras (e.g. chart series, some icon roles) |

Default CLI and library generation emit core only. Pass the `--extended` flag or
include `"semantics": { "set": "extended" }` in your [Argot
config]({{ '/docs/reference/configuration/' | url }}) to use the extended set.

### Pairings and linting

Many color tokens declare **`pairsWith`** partners (e.g. text on surfaces). The
[color-contrast]({{ '/docs/processor/linting/color-contrast/' | url }}) rule
uses those relationships when both sides resolve to concrete colors. Pair
metadata is guidance plus lint fuel—not a guarantee that every theme assignment
passes WCAG.

## Browse the reference

The [token catalog]({{ '/docs/tokens/reference/' | url }}) lists all semantic
property tokens and their intended use.

Each group includes descriptions, core/extended tier, and other metadata. The
`pairsWith` key lists intended color pairings (e.g. `--text-primary` is intended
for use on backgrounds `--bg-main`, `--bg-raised`, and `--bg-inset`). The
`argot/color-contrast` [lint
rule]({{ '/docs/processor/linting/color-contrast/' | url }}) checks these
pairings for adequate WCAG color contrast ratios.

## Emit a CSS template

The argot `semantics` CLI command will generate a template CSS partial with the
semantic custom properties in a `:root` block. Most values will remain empty
after generation, ready for you to fill in with your design values.

```bash
argot semantics                         # ./vars-semantic.css (core)
argot semantics ./styles/vars-semantic.css --extended
argot semantics --populate gray         # fill empty color tokens from a scale
```

See [CLI documentation]({{ '/docs/reference/cli/' | url }}) for all command line
options. Use [`argot init`]({{ '/docs/getting-started/' | url }}) for
interactive guidance.

The file is populated with a `:root { … }` block of declarations, grouped with
comments matching the token sections. **Assign values** after generation.

The Argot [custom property
structure]({{ '/docs/custom-property-structure/' | url }}) recommends you
populate color values by referencing primitives from a palette:

```css
:root {
  /* color — text */
  --text-primary: light-dark(var(--gray-16), var(--gray-1));
  --text-secondary: light-dark(var(--gray-14), var(--gray-3));
  /* … */
}
```

The `argot semantics` command will not overwrite existing files by default. Use
the `--force` flag to do so.

## With the scaffold

When you use the [full Argot scaffold]({{ '/docs/scaffold/' | url }}), the
semantic custom properties sheet is generated as part of the scaffold, and is
imported from the entrypoint `index.css` after primitives:

```css
@import 'vars-primitive.css' layer(theme);
@import 'vars-semantic.css' layer(theme);
```

Components and base styles should reference semantic names rather than primitive
colors, so your theme can be modified cohesively. See
[Architecture]({{ '/docs/scaffold/architecture/' | url }}).

## Related

- [Browse tokens]({{ '/docs/tokens/reference/' | url }})
- [Palette generator]({{ '/docs/scaffold/palette-generator/' | url }})
- [Init & scaffold]({{ '/docs/scaffold/' | url }})
- [Getting started]({{ '/docs/getting-started/' | url }})
