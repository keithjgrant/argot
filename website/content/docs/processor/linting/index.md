---
layout: docs.njk
title: Linting
description: Stylelint configuration in the Argot processor.
permalink: /docs/processor/linting/
humanReviewed: true
---

# Linting

The Argot processor lints your CSS using [Stylelint](https://stylelint.io/).

## Default configuration

If you specify no stylelint config, the Argot processor applies a default
minimal config. This is simply the `stylelint-config-recommended` plugin, which
applies
[a basic ruleset](https://github.com/stylelint/stylelint-config-recommended#readme)
that does not impose any strong opinions.

Default configuration:

```js
import recommended from 'stylelint-config-recommended';

export default {
  extends: [recommended],
};
```

If you wish to add more rules, including the Argot lint rules, do so by
providing your own config. This can be done via the `--lint-config` CLI
parameter, or by specifying a pathname in the `lintConfig` key of your
`.argot.json` configuration file.

## Argot Stylelint plugins

Argot ships custom Stylelint rules meant to enforce aspects of the three-tier
[custom property structure]({{ '/docs/custom-property-structure/' | url }}).

## Shareable config

```js
// stylelint.config.js  (ESM)
export default {
  extends: ['argot-css/stylelint/config'],
};
```

That config:

- Registers Argot’s Stylelint plugins
- Enables `argot/color-contrast`
- Enables `argot/property-name`
- Enables `argot/property-usage`

It does **not** extend `stylelint-config-recommended` by itself. For standalone
lint with recommended rules plus Argot plugins, add
`stylelint-config-recommended` to your config `extends` array.

Alternately, you can apply each Argot rule individually:

```js
import {
  colorContrast,
  propertyName,
  propertyUsage,
} from 'argot-css/stylelint';

export default {
  extends: ['stylelint-config-recommended'],
  plugins: [colorContrast, propertyName, propertyUsage],
  rules: {
    'argot/color-contrast': true,
    'argot/property-name': true,
    'argot/property-usage': true,
  },
};
```

## Package entrypoints

| Import                       | Provides                                                          |
| ---------------------------- | ----------------------------------------------------------------- |
| `argot-css/stylelint`        | Plugin exports (`colorContrast`, `propertyName`, `propertyUsage`) |
| `argot-css/stylelint/config` | Shareable config object                                           |

Stylelint is an optional peer dependency; install it in the consumer project
when you lint outside the bundled processor path.

## Rules

| Rule                                                                  | Status  | Docs      |
| --------------------------------------------------------------------- | ------- | --------- |
| [`argot/color-contrast`]({{ '/docs/processor/linting/color-contrast/' | url }}) | Available | Checks WCAG 2.1 contrast between paired semantic color tokens          |
| [`argot/property-name`]({{ '/docs/processor/linting/property-name/'   | url }}) | Available | Checks custom property declaration names by file tier                  |
| [`argot/property-usage`]({{ '/docs/processor/linting/property-usage/' | url }}) | Available | Ensures primitive custom properties are not used directly when styling |
