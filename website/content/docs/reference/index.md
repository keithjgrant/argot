---
layout: docs.njk
title: Configuration options
description: Argot configuration options
permalink: /docs/reference/
---

# Options

Options may be set via [configuration
file]({{ '/docs/reference/configuration/' | url }}) or, in most cases, via [CLI
commands]({{ '/docs/reference/cli/' | url }}). Command-line arguments always
override config file settings.

## Processor

These four options control the Argot [processor]({{ '/docs/processor/' | url }})
(CLI command `argot` or `argot process`), and are specified under the
`processor` key of the config file.

### Input source

| Config             | CLI                                     | Type     | Default                |
| ------------------ | --------------------------------------- | -------- | ---------------------- |
| `processor.source` | 1st positional argument (`<input.css>`) | `string` | <i>none</i> (required) |

File path to the entry stylesheet for processing. Relative paths resolve from
the current working directory. Must end in `.css`.

Processor source and processor destination must both be provided via the same
method (i.e. if one is passed via CLI, both must be).

### Output destination

| Config                  | CLI                                      | Type     | Default                |
| ----------------------- | ---------------------------------------- | -------- | ---------------------- |
| `processor.destination` | 2nd positional argument (`<output.css>`) | `string` | <i>none</i> (required) |

File path where processed CSS will be written. Relative paths resolve from the
current working directory. Must end in `.css`. Parent directories are created as
needed.

Processor source and processor destination must both be provided via the same
method (i.e. if one is passed via CLI, both must be).

### Stylelint config

| Config                 | CLI                    | Type     | Default                   |
| ---------------------- | ---------------------- | -------- | ------------------------- |
| `processor.lintConfig` | `--lint-config` / `-c` | `string` | built-in Stylelint config |

Path to a Stylelint config file. Relative paths resolve from the current working
directory. When omitted, Argot uses its [built-in
default]({{ '/docs/processor/linting/#default-configuration' | url }}).

### CSS minify

| Config             | CLI         | Type                | Default |
| ------------------ | ----------- | ------------------- | ------- |
| `processor.minify` | <i>none</i> | boolean or `"both"` | `true`  |

Controls whether or not processed CSS is minified using cssnano.

Valid options:

- `true` (default) — minifies processed CSS
- `false` — does not minify CSS during processing
- `"both"` — outputs both minified (`*.min.css`) and unminified (`*.css`) copies
  of processed CSS.

## Scaffold directory

| Config              | CLI           | Type     | Default    |
| ------------------- | ------------- | -------- | ---------- |
| `scaffoldDirectory` | `--directory` | `string` | `./styles` |

Path where output files of [scaffold]({{ '/docs/scaffold' | url }}) will be
written. Relative paths resolve from the current working directory.

## Palette

The following options control the [palette
generator]({{ '/docs/scaffold/palette-generator/' | url}}) when running
`argot palette` and `argot scaffold`. These are specified under the `palette`
key of the config file.

### Palette output file

| Config           | CLI         | Type     | Default                                  |
| ---------------- | ----------- | -------- | ---------------------------------------- |
| `palette.output` | <i>none</i> | `string` | `<scaffoldDirectory>/vars-primitive.css` |

Path where palette custom properties will be written.
