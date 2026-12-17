---
layout: docs.njk
title: Init & scaffold
description:
  Interactive project setup with argot init, the starter CSS tree, and
  non-interactive scaffold.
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

Two different commands are available for scaffolding:

1. `argot init` interactively walks you through Argot's config options and color
   palette setup before scaffolding your project.
1. `argot scaffold` builds your scaffold directly based on an existing config
   file and/or command-line parameters.

If you're not sure, use `argot init`. If you'd prefer to hand-build your config
file, use `argot scaffold`.

## Interactive init command

Running the init command will walk you through configuration of your project and
will create a [config file]({{ '/docs/reference/configuration' | url }}) based
on your selections. Finally, it will produce a project scaffold based on this
config. Run the command to begin:

```bash
npx argot init
```

<div class="alert" data-alert="info">
You can run the init process without installing Argot. To do so, you must use
the full package name as your executable command: <code>npx argot-css init</code>.
</div>

The init menu will give you an option:

- **Use recommended defaults** — This will greatly reduce the number of
  questions you will be asked, using default directory names and the **core**
  set of semantic tokens. It will still prompts you for palette seed colors and
  whether or not to prefill some of your semantic variable color values.
- **Customize setup** — This will give you full control over all options,
  including your styles directory, processor paths, palette curves and output
  CSS color format.

Before writing, init shows a plan and asks you to confirm. Existing paths can be
skipped or overwritten one by one.

Outputs include:

- Argot config (often `.argot.json`, or another resolved write target)
- Scaffold partials under the styles directory.
- `vars-primitive.css` from your seed colors (left empty if no seeds are
  provided).
- `vars-semantic.css` template of semantic custom properties. Key text and
  background colors are prefilled if you choose that option.
- `demo.html` at the project root for a preview of your palette and pre-filled
  semantic colors.

### Re-running init (config already present)

If Argot config file already exists, `argot init` opens a **gap menu** instead
of the first-run wizard:

- Add or edit palette seed colors
- Regenerate color primitives CSS
- Rewrite the semantic template CSS (respects `semantics.prefill` when set)
- Scaffold **missing** files only
- Show status / what exists

Quit when finished. You can return anytime as the project evolves.

## Scaffold command

If you have a config file defined (or want to use all default values), you can
build a scaffold project with this command:

```bash
npx argot scaffold [--directory "path/to/directory"] [--force] [--dry-run]
```

This will read your existing config and output the scaffold files in the
directory specified (defaults to `styles/`). The command refuses to overwrite
existing project files unless you pass an explicit `--force` flag. You can also
run with `--dry-run` to see a list of files it would produce and verify no files
already exist there.

You can specify the [target scaffold
directory]({{ '/docs/reference/#scaffold-directory' | url }}) either via CLI
flag or Argot configuration file.

This command is useful if you make adjustments to your config after running
`init` and want to update your generated files; use the `--force` command to
overwrite previously-generated files. Be aware of any changes you have made to
the stylesheets after generation will be lost.

## What you get

A typical layout looks like this (shown here in the default `styles/` scaffold
directory):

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
demo.html             # theme preview webpage
```

See [Architecture]({{ '/docs/scaffold/architecture' | url }}) for details on
each of these files and the CSS layer structure.

This file tree is independent of the processor. You can adopt it without Argot’s
build pipeline, or process CSS that never came from a scaffold.

## After setup

If you wish to continue refining your theme after building the scaffold, you can
do so with the `palette` and `semantics` commands.

### Palette iteration

You can change your seed colors without re-running the whole wizard:

```bash
npx argot palette --add '#663399'
npx argot palette --add brand '#663399'
npx argot palette --remove brand
```

Or re-run `npx argot init` and use the gap menu seed editor. Each approach
updates config and regenerates primitive CSS.

### Semantic tokens

Assign or refine values in `vars-semantic.css`. Prefill empty color slots from a
palette scale:

```bash
npx argot semantics --populate gray
```

Browse the vocabulary: [Browse tokens]({{ '/docs/tokens/' | url }}). Model:
[Custom property structure]({{ '/docs/custom-property-structure/' | url }}).

### Process CSS

Running init will also populate `processor.source` and `processor.destination`
in your config, so the Argot processor is ready to run:

```bash
npx argot
```

Details: [Processor]({{ '/docs/processor/' | url }}), [Getting
started]({{ '/docs/getting-started/' | url }}).

## Next

- [Architecture]({{ '/docs/scaffold/architecture/' | url }}) — cascade layers
  and file responsibilities
- [Palette generator]({{ '/docs/scaffold/palette-generator/' | url }}) — seeds
  and scales
- [Semantic tokens]({{ '/docs/scaffold/semantic-tokens/' | url }}) — shared
  vocabulary
- [Configuration]({{ '/docs/reference/configuration/' | url }}) — `.argot.json`
  shape
- [Getting started]({{ '/docs/getting-started/' | url }}) — install + init +
  process
