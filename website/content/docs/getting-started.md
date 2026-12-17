---
layout: docs.njk
title: Getting started
description:
  Install Argot, run interactive init, and process CSS in a few minutes.
permalink: /docs/getting-started/
humanReviewed: true
---

# Getting started

Argot is design to get you quickly from zero to a working stylesheet., then give
you a processor for daily development.

## Install

```bash
npm install --save-dev argot-css
```

Once installed, the CLI binary is `argot`.

For more details on package requirements and library entrypoints, see
[Installation]({{ '/docs/installation/' | url }}).

## Initialize a project

To build a CSS workspace, use the interactive CLI command:

```bash
npx argot init
```

This will give you the option to **use recommended defaults** for a more
streamlined process, or **customize setup** for fine tuned control. Either path
will create an `.argot.json` [config
file]({{ '/docs/reference/configuration' | url }}) and write a CSS project
scaffold.

This includes adding _seed colors_ for your color palette. For every seed color
you add, Argot will generate a 16-shade scale of colors.

If an Argot config already exists, `argot init` opens a menu providing several
options for modifying your color palette regenerating portions of your project
scaffold.

Details: [Init & scaffold]({{ '/docs/scaffold/' | url }}),
[Configuration]({{ '/docs/reference/configuration/' | url }}).

### Iterate on color palette

After initializing, you can continue to iterate on your palette colors, either
by running `argot init` again, or with the palette add/remove commands:

```bash
npx argot palette --add '#663399'
npx argot palette --add brand '#663399'
npx argot palette --remove brand
```

These update seed colors in config and regenerate primitive custom properties
CSS.

## Process a stylesheet

The Argot CSS processor can be used whether or not you initialized your
stylesheet with Argot. It will process a given CSS entry file and write to an
output file.

```bash
npx argot styles/index.css dist/styles.css
```

If your Argot config file specifies `processor.source` and
`processor.destination` files, you can run the processor with no path args:

```bash
npx argot
```

Add this script to your package.json, adjusting the input and output filenames
as needed:

```json
{
  "scripts": {
    "build:css": "argot"
  }
}
```

The Argot processor will:

1. Inline local `@import`s
2. Run Stylelint (built-in default, or your `--lint-config` / config file)
3. Minify with cssnano
4. Write the result to the specified output file

For more details, see [Processor]({{ '/docs/processor/' | url }}).

## Use semantic tokens

Argot defines a shared vocabulary of CSS custom property names for common UI
needs. These are all added to your `vars-semantic.css` stylesheet partial when
initializing a project. For example, `--text-primary` for you main text color or
`--bg-inset` for inset element background colors.

See [Semantic tokens]({{ '/docs/scaffold/semantic-tokens/' | url }}) for more
details.

## Next reading

- [Custom property structure]({{ '/docs/custom-property-structure/' | url }}) —
  primitive → semantic → module
- [Init & scaffold]({{ '/docs/scaffold/' | url }}) — setup system and file tree
- [CLI reference]({{ '/docs/reference/cli/' | url }}) — full command list
- [Installation]({{ '/docs/installation/' | url }}) — library subpaths
