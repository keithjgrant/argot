---
layout: docs.njk
title: CLI
description:
  argot command-line reference—init, process CSS, semantics, palette, scaffold.
permalink: /docs/reference/cli/
---

# CLI

Package name: **`argot-css`**. Binary name: **`argot`**.

```bash
npm install argot-css
npx argot <command>
# or via package.json scripts after install
```

Requires **Node.js 22.18+**. The package is native ESM.

```text
Usage:
  argot [sourceFile.css] [destFile.css]   Process CSS
  argot init                              Interactive project setup (TTY only)
  argot scaffold [--directory "./path"] [--force] [--dry-run]
                                          Write new project CSS scaffold
  argot semantics [path] [--extended] [--force] [--dry-run]
                                          Write semantic CSS template
  argot semantics [path] --populate <scale> [--color-mode light|dark|both]
                                          Prefill empty semantic color tokens
  argot palette [output.css] [--force] [--dry-run]
                                          Write primitive palette CSS
  argot palette --add [<color> | <name> <color>] [--dry-run]
                                          Add a seed color and regenerate CSS
  argot palette --remove [<name>] [--dry-run]
                                          Remove a seed color and regenerate CSS
  argot help                              Show help
```

Dispatch rules:

- `init`, `process`, `scaffold`, `semantics`, `palette`, and `help` / `--help` /
  `-h` are subcommands.
- If the first argument ends with `.css`, the CLI runs the **processor**
  (equivalent to `process`).
- With **no arguments**, if config defines `processor.source` and
  `processor.destination`, the processor runs from those paths. Otherwise usage
  is printed.

Deep dives: [Getting started]({{ '/docs/getting-started/' | url }}),
[Processor]({{ '/docs/processor/' | url }}), [Semantic
tokens]({{ '/docs/scaffold/semantic-tokens/' | url }}), [Palette
generator]({{ '/docs/scaffold/palette-generator/' | url }}), [Init &
scaffold]({{ '/docs/scaffold/' | url }}).

---

## `argot init`

Interactive setup. **Requires a TTY** (local terminal). Non-interactive
environments should use `scaffold`, `palette`, and `semantics` instead.

```bash
npx argot init
```

**No existing Argot config**

- **Recommended defaults** — core semantic set; scaffold under `styles/`;
  processor `styles/index.css` → `dist/styles.css`. Still prompts for palette
  seeds and optional semantic prefill.
- **Customize** — paths, palette curves/format, core vs extended semantics, then
  seeds and prefill.
- Writes or updates config, generates scaffold/palette/semantics artifacts, and
  may write `demo.html`.

**Config already present**

Opens a gap menu: add/edit seeds, regenerate primitives, rewrite the semantic
template, scaffold missing files only, or show status.

See [Getting started]({{ '/docs/getting-started/' | url }}) and
[Scaffold]({{ '/docs/scaffold/' | url }}).

---

## `argot <input.css> <output.css>`

Assemble local `@import`s, lint, minify, write output.

```bash
argot styles/index.css dist/styles.css
argot styles/index.css dist/styles.css --lint-config=./stylelint.config.js
argot styles/index.css dist/styles.css -c ./stylelint.config.js
argot
# bare `argot` uses processor.source / processor.destination from config
```

| Argument / flag        | Meaning                                                                 |
| ---------------------- | ----------------------------------------------------------------------- |
| `input.css`            | Entry stylesheet (required unless both paths are in config)             |
| `output.css`           | Destination (required unless both paths are in config). Parents created |
| `--lint-config` / `-c` | Stylelint config file. When omitted, built-in default                   |

Paths resolve against the current working directory. Does not run palette,
semantics, or scaffold generation.

---

## `argot scaffold [--directory="output/path"]`

Write a starter layered CSS tree (entrypoint, reset, base, token hooks,
modules). Prefer `argot init` for greenfield interactive setup.

```bash
argot scaffold
argot scaffold --directory="./path/to/project"
argot scaffold --force
argot scaffold --dry-run
```

Refuses overwrite of existing files unless forced with `--force`. File map:
[Architecture]({{ '/docs/scaffold/architecture/' | url }}).

---

## `argot semantics [path] [--extended] [--force] [--dry-run]`

Write a semantic custom-property template (`:root` declarations).

```bash
argot semantics
argot semantics ./styles/vars-semantic.css
argot semantics --extended
argot semantics ./styles/vars-semantic.css --extended
argot semantics ./styles/vars-semantic.css --dry-run
argot semantics ./styles/vars-semantic.css --force
```

| Argument / flag | Meaning                                                                           |
| --------------- | --------------------------------------------------------------------------------- |
| `path`          | Output file (default under scaffold directory: `vars-semantic.css`)               |
| `--extended`    | Include extended-tier tokens (default: core only, or `semantics.set` in config)   |
| `--force`       | Allow replacing an existing output file                                           |
| `--dry-run`     | Validate and render without writing (still requires `--force` if the path exists) |

### Prefill empty color tokens

```bash
argot semantics --populate gray
argot semantics ./styles/vars-semantic.css --populate gray --color-mode both
argot semantics --populate gray --force
```

| Argument / flag                  | Meaning                                                            |
| -------------------------------- | ------------------------------------------------------------------ |
| `--populate <scale>`             | Fill empty semantic **color** tokens from a primitive scale name   |
| `--color-mode light\|dark\|both` | How light/dark pairs are written (default `both`)                  |
| `--force`                        | Replace existing semantic color values instead of only empty slots |

Creates parent directories as needed. Existing files are refused without
`--force` when writing a full template. Output directories and final-path
symlinks are refused.

---

## `argot palette [output.css] [--force] [--dry-run]`

Generate primitive palette CSS from config seed colors.

```bash
argot palette
argot palette ./styles/vars-primitive.css
argot palette ./styles/vars-primitive.css --dry-run
argot palette ./styles/vars-primitive.css --force
argot palette --help
```

| Argument / flag | Meaning                                                                           |
| --------------- | --------------------------------------------------------------------------------- |
| `output.css`    | Destination (default `vars-primitive.css` under the scaffold directory)           |
| `--force`       | Allow replacing an existing output file                                           |
| `--dry-run`     | Validate and render without writing (still requires `--force` if the path exists) |
| `--help` / `-h` | Palette-specific usage                                                            |

### Add or remove seeds

Updates config seed colors and regenerates primitive CSS (generator-owned output
is overwritten as part of the mutation).

```bash
argot palette --add '#663399'
argot palette --add brand '#663399'
argot palette --remove brand
argot palette --add '#99a' --dry-run
```

| Flag / args            | Meaning                                   |
| ---------------------- | ----------------------------------------- |
| `--add <color>`        | Add an unnamed seed (name may be derived) |
| `--add <name> <color>` | Add a named seed                          |
| `--remove <name>`      | Remove a seed by name                     |
| `--dry-run`            | Apply logic without writing config or CSS |

Existing files on plain `argot palette` (no `--add` / `--remove`) are refused
without `--force`. See [Palette
generator]({{ '/docs/scaffold/palette-generator/' | url }}) for curves, format,
and gamut.

---

## `argot help`

```bash
argot help
argot --help
argot -h
```

Prints top-level usage to stdout.

---

## Exit status and errors

Failures (unknown command, invalid args, missing files, validation errors) print
to stderr and exit **nonzero**. Successful writes may print a short confirmation
(e.g. palette `Wrote …`, semantics `Wrote …`, processor destination message).

---

## Library vs CLI

Most generation and palette logic is also available as package subpath imports
(no subprocess). See [Installation]({{ '/docs/installation/' | url }}) and
[Technical details]({{ '/docs/reference/technical/' | url }}). There is **no**
root `argot-css` JS entrypoint—import named subpaths only.

Library details: [JavaScript API]({{ '/docs/reference/api/' | url }}).
