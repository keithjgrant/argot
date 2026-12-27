---
layout: docs.njk
title: Property name rule
description:
  Stylelint rule argot/property-name checks custom property names against the
  three-tier structure.
permalink: /docs/processor/linting/property-name/
humanReviewed: true
---

# Property name rule

**Rule name:** `argot/property-name`

Checks that CSS custom property declarations follow Argot’s [three-tier custom
property structure]({{ '/docs/custom-property-structure/' | url }}): primitive,
semantic, and module names, based on which file the declaration appears in.

This rule only looks at custom property names in declarations (the `--…`
property). It does not check selectors, values, or how tokens are referenced
elsewhere.

## Enable

You can enable all Argot stylelint rules by extending the shared config:

```js
export default {
  extends: ['argot-css/stylelint/config'],
};
```

Or explicitly add the property-name rule:

```js
import { propertyName } from 'argot-css/stylelint';

export default {
  plugins: [propertyName],
  rules: {
    'argot/property-name': true,
  },
};
```

The option value `true` enables the rule with the default settings below. Pass
an options object to override file globs and/or name patterns (see
[Options](#options)).

## How file tier is chosen

For each custom property declaration, the rule classifies the source file using
configurable globs (matched with Node’s
[`path.matchesGlob`](https://nodejs.org/api/path.html#pathmatchesglobpath-pattern)):

| Tier      | Default globs                                       |
| --------- | --------------------------------------------------- |
| Primitive | `**/vars-primitive.css`, `**/primitives.css`        |
| Semantic  | `**/vars-semantic.css`, `**/semantics.css`          |
| Module    | everything else (any file that matches neither set) |

If a path matches **both** primitive and semantic globs, the declaration is
treated as an **overlapping** file (see below). Non-custom-property declarations
are ignored. Declarations without a resolvable source path are skipped.

## Name patterns

Patterns are tested against the custom property name (**without** the leading
`--`). Defaults:

| Tier      | Default pattern (name after `--`)  | Examples that match                         |
| --------- | ---------------------------------- | ------------------------------------------- |
| Primitive | `^([a-z][a-z0-9]*)(-[a-z0-9]+)*$`  | `gray-1`, `font-body`, `space-md`           |
| Semantic  | same as primitive                  | `text-primary`, `bg-raised`, `border-color` |
| Module    | `^(_[a-z][a-z0-9]*)(-[a-z0-9]+)*$` | `_card-padding`, `_gap`                     |

So by default:

- Primitive and semantic names are lowercase **kebab-case** starting with a
  letter.
- Module names are also kebab-case but with a **leading underscore**.

### What each tier must match

| File tier                        | Allowed name patterns             |
| -------------------------------- | --------------------------------- |
| Primitive only                   | Primitive pattern                 |
| Semantic only                    | Semantic **or** module pattern    |
| Primitive and semantic (overlap) | Primitive **or** semantic pattern |
| Neither (module / other CSS)     | Module pattern                    |

The module pattern is allowed in semantic properties file, so you can use module
properties as a semi-private variable to construct global semantic properties.
For example:

```css
:root {
  --_shadow-color-a: light-dark(rgb(0 0 0 / 0.1), rgb(0 0 0 / 0.5));
  --_shadow-color-b: light-dark(rgb(0 0 0 / 0.05), rgb(0 0 0 / 0.4));
  --box-shadow:
    1px 5px 5px var(--_shadow-color-a), 2px 7px 10px var(--_shadow-color-b);
}
```

### Accept / reject examples

**Primitive file** (`styles/vars-primitive.css`):

```css
/* Accept */
:root {
  --gray-1: #111111;
  --font-sans-serif: system-ui, sans-serif;
}

/* Reject — uppercase, module-style, or otherwise off-pattern */
:root {
  --GRAY-1: #111111;
  --_card-padding: 1rem;
}
```

**Semantic file** (`styles/vars-semantic.css`):

```css
/* Accept — semantic or module-shaped names */
:root {
  --text-primary: var(--gray-16);
  --_shadow-color: light-dark(rgb(0 0 0 / 0.1), rgb(0 0 0 / 0.5));
  --box-shadow: 1px 5px 4px var(--_shadow-color);
}

/* Reject */
:root {
  --Text-Primary: #111111;
}
```

**All other CSS** (component / module file):

```css
/* Accept */
.card {
  --_card-padding: 1rem;
  --_card-radius: 8px;
}

/* Reject — missing leading underscore */
.card {
  --card-padding: 1rem;
  --text-primary: #111;
}
```

## Overlapping primitive and semantic files

If the same path matches both `primitiveFiles` and `semanticFiles`, a name is
valid when it matches **either** the primitive or the semantic pattern, as there
is no way to distinguish which property type is intended. Names that match
neither pattern are reported once (as a semantic-pattern failure in the message
text).

This only matters when you customize globs so one file is listed in both lists,
or when primitive and semantic patterns differ.

## Reporting

Failures use a single message shape:

```text
Expected <tier> custom property "<name>" to match pattern "<pattern>" (argot/property-name)
```

`<tier>` is `primitive`, `semantic`, or `module` depending on which check
failed. Each bad declaration is reported on that declaration line.

## Options

You can configure your primitive/semantic token filenames as well as the
expected naming pattern for all three property tiers. Specify these by passing
an object for the rule options:

```js
import { propertyName } from 'argot-css/stylelint';

export default {
  plugins: [propertyName],
  rules: {
    'argot/property-name': {
      primitiveFiles: ['**/tokens/raw.css'],
      semanticFiles: ['**/tokens/intent.css'],
      patterns: {
        // string or RegExp; tested against the name without `--`
        primitive: /^color-[a-z0-9-]+$/,
        semantic: /^theme-[a-z0-9-]+$/,
        module: /^__[a-z0-9-]+$/,
      },
    },
  },
};
```

Any omitted fields retain the default values.

| Option               | Type               | Default                                          | Role                                 |
| -------------------- | ------------------ | ------------------------------------------------ | ------------------------------------ |
| `primitiveFiles`     | `string[]`         | `['**/vars-primitive.css', '**/primitives.css']` | Globs for primitive properties files |
| `semanticFiles`      | `string[]`         | `['**/vars-semantic.css', '**/semantics.css']`   | Globs for semantic properties files  |
| `patterns.primitive` | `string \| RegExp` | kebab-case                                       | Pattern for primitive property names |
| `patterns.semantic`  | `string \| RegExp` | kebab-case                                       | Pattern for semantic property names  |
| `patterns.module`    | `string \| RegExp` | underscore + kebab-case                          | Pattern for module property names    |

String patterns are compiled with `new RegExp(pattern)`.

When you replace `primitiveFiles` / `semanticFiles`, the default filename
conventions no longer apply unless you include those globs yourself. Files that
no longer match either list are linted as **module** files.

## Related

- [Linting overview]({{ '/docs/processor/linting/' | url }})
- [Custom property structure]({{ '/docs/custom-property-structure/' | url }})
