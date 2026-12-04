---
layout: docs.njk
title: CLI
description:
  argot command-line reference—process CSS, semantics, palette, scaffold, help.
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
  argot <input.css> <output.css> [options]    Process CSS
  argot process <input.css> <output.css>      Process CSS
  argot scaffold [--directory=path/to/dir]    Scaffold stylesheets for new project
  argot semantics [path] [--extended] [--force] [--dry-run]
                                              Write semantic CSS template
  argot palette [out.css] [--force] [--dry-run]
                                              Write primitive palette CSS
  argot help                                  Show help
```

Dispatch rules:

- `process`, `scaffold`, `semantics`, `palette`, and `help` / `--help` / `-h`
  are subcommands.
- If the first argument ends with `.css`, the CLI runs the **processor**
  (equivalent to `process` subcommand).

Deep dives: [Processor]({{ '/docs/processor/' | url }}), [Semantic
tokens]({{ '/docs/scaffold/semantic-tokens/' | url }}), [Palette
generator]({{ '/docs/scaffold/palette-generator/' | url }}),
[Scaffold]({{ '/docs/scaffold/' | url }}).

---

## `argot <input.css> <output.css>`

Assemble local `@import`s, lint, minify, write output.

```bash
argot styles/index.css dist/styles.css
argot styles/index.css dist/styles.css --lint-config=./stylelint.config.js
argot styles/index.css dist/styles.css -c ./stylelint.config.js
```

| Argument / flag        | Meaning                                                                                       |
| ---------------------- | --------------------------------------------------------------------------------------------- |
| `input.css`            | Entry stylesheet (required)                                                                   |
| `output.css`           | Destination (required). Parent directories are created.                                       |
| `--lint-config` / `-c` | Stylelint config file. When omitted, built-in default (recommended + `argot/color-contrast`). |

Paths resolve against the current working directory. Does not run palette,
semantics, or scaffold generation.

---

## `argot scaffold [--directory="output/path"]`

Write a starter layered CSS tree (entrypoint, reset, base, token hooks,
modules).

```bash
argot scaffold
argot scaffold --directory="./path/to/project"
argot scaffold --force
```

Refuses overwrite of existing files unless forced with `--force` flag. File map:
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
| `path`          | Output file (default `./vars-semantic.css`)                                       |
| `--extended`    | Include extended-tier tokens (default: core only)                                 |
| `--force`       | Allow replacing an existing output file                                           |
| `--dry-run`     | Validate and render without writing (still requires `--force` if the path exists) |

Creates parent directories as needed. Existing files are refused without
`--force`. Output directories and final-path symlinks are refused.

---

## `argot palette [output.css] [--force] [--dry-run]`

Generate primitive palette CSS from config (`.argot.json` / `argot.config.*`)
seed colors.

```bash
argot palette
argot palette ./styles/vars-primitive.css
argot palette ./styles/vars-primitive.css --dry-run
argot palette ./styles/vars-primitive.css --force
argot palette --help
```

| Argument / flag | Meaning                                                                           |
| --------------- | --------------------------------------------------------------------------------- |
| `output.css`    | Destination (default `./vars-primitive.css` under the scaffold directory)         |
| `--force`       | Allow replacing an existing output file                                           |
| `--dry-run`     | Validate and render without writing (still requires `--force` if the path exists) |
| `--help` / `-h` | Palette-specific usage                                                            |

Existing files are refused without `--force`. See [Palette
generator]({{ '/docs/scaffold/palette-generator/' | url }}) for the definition
schema (`seedColors`, curves, format, gamut).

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

Full typed API notes ship in the package as
[`docs/api.md`](https://github.com/keithjgrant/argot/blob/main/docs/api.md).
