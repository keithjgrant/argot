---
layout: docs.njk
title: Color contrast rule
description:
  Stylelint rule argot/color-contrast checks WCAG contrast for paired semantic
  tokens.
permalink: /docs/processor/linting/color-contrast/
humanReviewed: true
---

# Color contrast rule

**Rule name:** `argot/color-contrast`

Checks that paired semantic color tokens meet a WCAG 2.1 recommended contrast
ratios when both sides of a pair are declared and resolve to concrete colors.

## Enable

You can enable all Argot stylelint rules by extending the shared config:

```js
export default {
  extends: ['argot-css/stylelint/config'],
};
```

Or explicitly add the color-contrast rule:

```js
import { colorContrast } from 'argot-css/stylelint';

export default {
  plugins: [colorContrast],
  rules: {
    'argot/color-contrast': true,
  },
};
```

## What it looks at

This rule looks for custom properties that match [semantic token
names]({{ '/docs/tokens/' | url }}) and attempts to resolve their color values.
It then compares those tokens with the colors of their `pairsWith` tokens for
WCAG color contrast.

If either side of a pair is missing, unresolved, or not a parseable color, that
pair is skipped.

This **does not** guarantee color contrast accessibility of your entire project,
but is instead meant to ensure the values you use for general design tokens
provide an adequate starting point.

## Reporting

When a pair fails the contrast recommendation, Stylelint reports **on both
declarations**, for example:

```text
"--text-primary" and "--bg-main" have an insufficient contrast ratio of 5.4:1 (goal: 7:1) (argot/color-contrast)
"--bg-main" and "--text-primary" have an insufficient contrast ratio of 5.4:1 (goal: 7:1) (argot/color-contrast)
```

Each unique unordered pair is reported once per side (not duplicated further).

### Accept (strong contrast)

```css
:root {
  --gray-1: #ffffff;
  --gray-16: #000000;
  --text-primary: var(--gray-1);
  --bg-main: var(--gray-16);
}
```

### Reject (weak contrast)

```css
:root {
  --gray-1: #ffffff;
  --gray-16: #eeeeee;
  --text-primary: var(--gray-1);
  --bg-main: var(--gray-16);
}
```

## How pairs are defined

Certain [semantic color tokens]({{ '/docs/tokens/reference/' | url }}) have
defined "pairs with" tokens. This indicates when a foreground token (`--text-*`)
is intended for use on a background token (`--bg-*`). The browsable reference
shows these relationships under each token’s **Pairs with** section.

For example, the
[--text-primary]({{ '/docs/tokens/reference/color-text/#text-primary' | url }})
token pairs with `--bg-main`, `--bg-raised`, and `--bg-inset`. Its color
contrast is checked against each of these background colors (and vice-versa).
Similarly, `--text-warning` is checked against its paired background color,
`--bg-warning`.

This is meant to help you when you begin filling in your semantic variables
after starting a [project scaffold]({{ '/docs/scaffold/' | url}}). If you run
this with the [semantics
prefill]({{ '/docs/reference/#semantic-prefill-scale' | url }}) option, the
pre-filled starter values should already meet color contrast requirements.

### Contrast ratio minimums

Different minimum color ratios are applied to different pairs:

- All text colors must meet **AAA** 7:1 ratio with their paired backgrounds,
  _except_:
- `--text-subtle`, `--text-disabled`, `--text-interactive-hover`, and
  `--text-interactive-active` must meet **AA** 4.5:1 contrast ratio.
- All icon colors must meet UI contrast ratios of 3:1.

## How colors are resolved

The lint rule makes its best effort to resolve colors assigned to semantic
properties. This includes:

- Raw color assignment of most CSS color formats<br> &nbsp;
  `--text-secondary: #223`
- Primitive color tokens<br> &nbsp; `--text-secondary: var(--gray-2)`
- Assignment of other semantic tokens<br> &nbsp; `--bg-main: var(--bg-body)`
- Both values of a CSS `light-dark()` function<br>
  &nbsp;`--bg-main: light-dark(var(--blue-2), var(--blue-14))`

For `light-dark` values, _both_ values are checked for contrast against other
colors from the same color scheme. For example, the following CSS will check the
contrast of `--gray-15` on `--gray-2` as well as `--gray-1` on `--gray-13`. If
one token has a single value, and its pair token has a `light-dark` value, the
single value will be checked against both light and dark scheme colors.

```css
:root {
  --text-primary: light-dark(var(--gray-15), var(--gray-1));
  --bg-main: light-dark(var(--gray-2), var(--gray-13));
}
```

### Not supported

The following color types are not yet supported:

- Named CSS colors: e.g. `rebeccapurple` or `darkslateblue`
- Relative color syntax: e.g. `oklch(from var(--green-3) l + 20% c h))`
- Mixed colors*: e.g. `color-mix(var(--green-3) 80%, white 20%)`
- Semantic properties assigned different values in media queries

<p class="note">*Very basic `color-mix` functions, with only colors and no mix percentage values are supported, but this is rarely how the function is used. This is
essentially placeholder behavior for more robust implementation in the future.</p>

## Related

- [Linting overview]({{ '/docs/processor/linting/' | url }})
- [Custom property structure]({{ '/docs/custom-property-structure/' | url }})
- [Browse tokens]({{ '/docs/tokens/reference/' | url }})
