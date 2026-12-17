---
layout: docs.njk
title: Installation
description:
  Requirements, install options, package scripts, and library entrypoints.
permalink: /docs/installation/
humanReviewed: true
---

# Installation

For a quick walkthrough (initializing a workspace, processing CSS, semantic
tokens), start at [Getting started]({{ '/docs/getting-started/' | url }}). This
page covers how Argot is installed and imported.

## Requirements

- **Node.js 22.18 or newer** (CLI and Node APIs).
- The package is **native ESM**. There is no CommonJS build.
- Published entrypoints ship compiled JavaScript and TypeScript declarations;
  consumers do not need a TypeScript compiler.

## Install the package

Project dependency:

```bash
npm install argot-css
```

Using one-off commands without installing the dependency:

```bash
npx argot-css <command>
```

Once installed, the binary name is `argot`. Even after installation, you may
prefer to use `npx` to run one-time commands (e.g. `npx argot init`).

## npm scripts

Add the Argot processor to your `package.json`.

```json
{
  "scripts": {
    "argot": "argot styles/index.css dist/styles.css"
  }
}
```

Then run `npm run argot` any time you need to run the processor. Alternately,
you can specify the input/output file paths in your Argot [config
file]{{ '/docs/reference/configuration' | url }}.

[CLI reference]({{ '/docs/reference/cli/' | url }}).

## Optional Stylelint config

The processor runs with a minimal default config when you omit `--lint-config`.
You may instead provide your own via `--lint-config` CLI parameter or by setting
the `processor.lintConfig` key in your [Argot config
file]({{ '/docs/reference/configuration' | url}}).

See [Linting]({{ '/docs/processor/linting/' | url }}).

## Library imports

There is **no root** `argot-css` JavaScript entrypoint. If you wish to use the
Argot API programmatically, import from these named subpaths:

| Subpath                                      | Role                                 |
| -------------------------------------------- | ------------------------------------ |
| `argot-css/palette`                          | Browser-safe palette generation      |
| `argot-css/palette/node`                     | Load/write palette files (Node)      |
| `argot-css/semantics`                        | Semantic CSS template helpers (Node) |
| `argot-css/processor`                        | Programmatic CSS processor (Node)    |
| `argot-css/stylelint`                        | Named Stylelint rule exports         |
| `argot-css/stylelint/config`                 | Shareable Stylelint config           |
| `argot-css/tokens/*`                         | Packaged token JSON                  |
| `argot-css/templates/semantics-core.css`     | Static core template                 |
| `argot-css/templates/semantics-extended.css` | Static core + extended template      |

Full signatures: [JavaScript API]({{ '/docs/reference/api/' | url }}).
