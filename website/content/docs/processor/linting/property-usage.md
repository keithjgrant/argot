---
layout: docs.njk
title: Property usage rule
description:
  Stylelint rule argot/property-usage keeps primitive custom properties out of
  direct element styling.
permalink: /docs/processor/linting/property-usage/
humanReviewed: true
---

# Property usage rule

**Rule name:** `argot/property-usage`

Checks that primitive custom properties are only referenced when defining other
custom properties, and are not directly referenced when styling elements on the
page. This is part of Argot's recommended [three-tier custom property
structure]({{ '/docs/custom-property-structure/' | url }}).

You can optionally enable a [stricter check](#options), only allowing primitive
properties to be used when defining semantic properties (but not module
properties).

## Enable

You can enable all Argot stylelint rules by extending the shared config:

```js
export default {
  extends: ['argot-css/stylelint/config'],
};
```

Or explicitly add the property-usage rule:

```js
import { propertyUsage } from 'argot-css/stylelint';

export default {
  plugins: [propertyUsage],
  rules: {
    'argot/property-usage': true,
  },
};
```

The option value `true` enables the rule with the default settings below. Pass
an options object to override file globs or strictness (see
[Options](#options)).

## How primitives are identified

The rule builds a set of primitive custom property names from:

1. Custom property declarations in the current CSS tree whose source file
   matches `primitiveFiles` globs. This works primarily during the Argot
   [processor flow]({{ '/docs/processor/' | url }}) where the original source of
   `@import`ed partials is known.
2. Files on disk matching those same globs, searched from the nearest project
   root above the linted file (`package.json` or `.argot.json`), falling back to
   the process working directory. Any custom properties found this way in files
   that match `primitiveFiles` globs are considered primitive custom properties.
   This way you can lint a single file and check it against primitives elsewhere
   in your project (e.g. running stylelint in your IDE).

The default primitive globs are:

- `**/vars-primitive.css`
- `**/primitives.css`

Only names discovered this way are enforced. Any `var()` functions referencing
other custom properties are interpreted as semantic/module properties and are
ignored.

## What is allowed

| Primitive property in `var()` appears in…        | Default | `allowPrimitivesInModules: false` |
| ------------------------------------------------ | ------- | --------------------------------- |
| A normal CSS property (`color`, `padding`, …)    | Reject  | Reject                            |
| A custom property in a semantic file             | Allow   | Allow                             |
| A custom property in a primitive file            | Allow   | Allow                             |
| A custom property in any other file (module CSS) | Allow   | Reject                            |

Nested functions are also checked. For example,
`background: light-dark(var(--gray-1), var(--gray-16))` is rejected when
`--gray-1` and/or `--gray-16` are primitive properties.

### Accept / reject examples

The examples below assume `--gray-1` and `--font-sans-serif` are declared in
`vars-primitive.css`.

**Accept — define semantic/module properties using primitives:**

```css
/* vars-semantic.css */
:root {
  --text-primary: var(--gray-1);
  --_shadow-color: var(--gray-16);
  --box-shadow: 0 1px 2px var(--_shadow-color);
}

/* modules/card.css */
.card {
  --_card-bg: var(--gray-1);
  color: var(--text-primary);
  background: var(--_card-bg);
}
```

**Reject — style elements directly using primitives:**

```css
.card {
  color: var(--gray-1);
  font-family: var(--font-sans-serif);
  background: light-dark(var(--gray-1), var(--gray-16));
}
```

**Reject — module definitions when modules cannot use primitives:**

When stricter checking is set (see [Options](#options)):

```js
rules: {
  'argot/property-usage': {
    allowPrimitivesInModules: false,
  },
}
```

```css
/* modules/card.css */
.card {
  --_card-bg: var(--gray-1);
}
```

## Reporting

When a primitive property is used to style a normal property directly:

```text
Unexpected primitive custom property "--gray-15" used in "background-color"
```

When `allowPrimitivesInModules` is set to `false` and a primitive is used to set
a module property:

```text
Unexpected primitive custom property "--gray4" used to define module property "--_card-bg"
```

Each distinct primitive name is reported once per declaration.

## Options

You can configure your primitive/semantic token filenames, as well as opting in
to stricter checking with the options object.

```js
import { propertyUsage } from 'argot-css/stylelint';

export default {
  plugins: [propertyUsage],
  rules: {
    'argot/property-usage': {
      primitiveFiles: ['**/tokens/raw.css'],
      semanticFiles: ['**/tokens/intent.css'],
      stylesDirectories: ['styles', 'packages/ui/styles'],
      ignoreDirectories: ['node_modules', 'dist', 'coverage'],
      allowPrimitivesInModules: false,
    },
  },
};
```

Any omitted fields retain the default values.

| Option                     | Type       | Default                                                    | Role                                                                                                 |
| -------------------------- | ---------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `primitiveFiles`           | `string[]` | `['**/vars-primitive.css', '**/primitives.css']`           | Globs for primitive property files                                                                   |
| `semanticFiles`            | `string[]` | `['**/vars-semantic.css', '**/semantics.css']`             | Globs for semantic properties files                                                                  |
| `stylesDirectories`        | `string[]` | `['.']`                                                    | Directories under the project root searched for primitive files.                                     |
| `ignoreDirectories`        | `string[]` | `node_modules`, `.git`, `dist`, `build`, `out`, `coverage` | Directories excluded from search for primitive/semantic properties                                   |
| `allowPrimitivesInModules` | `boolean`  | `true`                                                     | When `false`, primitives may only be used to define custom properties in primitive or semantic files |

## Related

- [Linting overview]({{ '/docs/processor/linting/' | url }})
- [Property name rule]({{ '/docs/processor/linting/property-name/' | url }})
- [Custom property structure]({{ '/docs/custom-property-structure/' | url }})
