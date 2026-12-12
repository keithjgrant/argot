---
layout: docs.njk
title: Scaffold
description:
  Starter CSS tree—layers, reset, base, primitives, semantics, and modules you
  own.
permalink: /docs/scaffold/
humanReviewed: true
---

# Scaffold

The scaffold produces a small CSS project template: an entry stylesheet, CSS
reset, hooks for primitives and semantics, and placeholders for base styles and
modules. After scaffolding, those files are ordinary project source: do with
them as you see fit. Modify them in any way you wish, and build them with the
[processor]({{ '/docs/processor/' | url }}) (or any other tool you prefer).

Scaffold is independent of the processor. You can adopt the tree without Argot’s
processor, or process CSS that did not come from a scaffold.

## Command

```bash
argot scaffold [--directory=path/to/directory]
```

Default target `./styles` (or a path you pass). The command refuses to overwrite
existing project files unless you pass an explicit `--force` flag. You can also
run with `--dry-run` to see a list of files it would produce and verify no files
already exist there.

You can specify the
[target scaffold directory](http://localhost:8080/docs/reference/#scaffold-directory)
either via CLI flag or Argot configuration file.

## What you get

A typical layout (shown here in the default `styles/` target directory):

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

`vars-primitive.css` is written using Argot's [Palette
generator]({{ '/docs/scaffold/palette-generator/' | url}}) and
`vars-semantic.css` is generated using Argot's [semantic
tokens]({{ '/docs/scaffold/semantic-tokens/' | url }}). `base.css`,
`layout.css`, and `modules/index.css` are empty placeholder files for you to
start building your project.

## Next

- [Architecture]({{ '/docs/scaffold/architecture/' | url }}) — cascade layers
  and file responsibilities
- [Custom property structure]({{ '/docs/custom-property-structure/' | url }}) —
  primitive → semantic → module
- [Getting started]({{ '/docs/getting-started/' | url }})
