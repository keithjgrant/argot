---
layout: docs.njk
title: Configuration options
description: Argot configuration options
permalink: /docs/reference/
humanReviewed: true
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

Processor input source and output destination must both be provided via the same
method (i.e. if one is passed via CLI, both must be).

### Output destination

| Config                  | CLI                                      | Type     | Default                |
| ----------------------- | ---------------------------------------- | -------- | ---------------------- |
| `processor.destination` | 2nd positional argument (`<output.css>`) | `string` | <i>none</i> (required) |

File path where processed CSS will be written. Relative paths resolve from the
current working directory. Must end in `.css`. Parent directories are created as
needed.

Processor input source and output processor destination must both be provided
via the same method (i.e. if one is passed via CLI, both must be).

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

- `true` — minifies processed CSS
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
`argot palette` and `argot scaffold`.

These are specified under the `palette` key of the config file. The `--force`
and `--dry-run` flags documented below apply only to `argot palette` CLI command
and cannot be set in config.

### Palette seed colors

| Config               | CLI         | Type               | Default |
| -------------------- | ----------- | ------------------ | ------- |
| `palette.seedColors` | <i>none</i> | `array` of objects | `[]`    |

An array of seed color definitions. Each seed color will be used to produce a
scale of 16 color shades. Each seed color object contains a color and an
optional name:

```json
{
  "name": "green",
  "color": "#009366"
}
```

A color name will be generated if one is not provided. The resulting shades will
be the `name` followed by a numbers 1 through 16 (e.g. `green-4`), with 1 near
white and 16 near black.

The `color` value may be expressed in any valid CSS color format.

These seeds are only used during palette generation. Once you are satisfied with
your site's colors, it is safe to delete them, but it may be beneficial to keep
them for future reference or for redesigns.

### Lightness curve

| Config                   | CLI         | Type     | Default   |
| ------------------------ | ----------- | -------- | --------- |
| `palette.lightnessCurve` | <i>none</i> | `string` | `uniform` |

Controls the lightness values of the 16 generated shades of each hue.

Valid options:

- `uniform` — Uses hand-crafted lightness scales and ensures all palette hues
  share uniform lightness. Seed colors may be rounded slightly.
- `inclusive` — Preserves seed colors and evenly spaces shades around them.
- `centered` — Places seed colors at the middle of each set of shades.

See [palette generator]({{ '/docs/scaffold/palette-generator/' | url }}) for
more details.

### Chroma curve

| Config                | CLI         | Type     | Default    |
| --------------------- | ----------- | -------- | ---------- |
| `palette.chromaCurve` | <i>none</i> | `string` | `centered` |

Controls the chroma values (vividness) of the 16 generated shades of each hue.

Valid options:

- `centered` — Shades near the center of the scale have the highest chroma.
- `weighted` — Shades near the seed color have the highest chroma. Useful for
  light/pastel palettes.

See [palette generator]({{ '/docs/scaffold/palette-generator/' | url }}) for
more details.

### Color format

| Config           | CLI         | Type     | Default |
| ---------------- | ----------- | -------- | ------- |
| `palette.format` | <i>none</i> | `string` | `oklch` |

The color format of the generated palette CSS.

Valid options:

- `hex`
- `rgb`
- `hsl`
- `hwb`
- `oklch`
- `oklab`
- `lch`
- `lab`

Note that `hex`, `rgb`, `hsl`, or `hwb` color formats can only specify colors in
the sRGB gamut; computed colors will be rounded to the nearest sRGB value. The
newer color formats can express wide gamut colors; computed colors will be
rounded to the nearest P3 gamut value (most hardware is not capable of
displaying colors outside this range).

### Palette output file

| Config      | CLI                                                | Type     | Default                                  |
| ----------- | -------------------------------------------------- | -------- | ---------------------------------------- |
| <i>none</i> | first positional argument<br />for `argot palette` | `string` | `<scaffoldDirectory>/vars-primitive.css` |

When running `argot palette`, you may specify a custom output path as the first
positional argument. Note that doing so may break the `@import` of this file in
an `index.css` generated by scaffolding; you will have to update the path by
hand.

This option is not available via config, and the default
`<scaffoldDirectory>/vars-primitive.css` is always used when running
`argot init` or `argot scaffold` (see
[scaffold directory](#scaffold-directory)).

### Force overwrite

| Config      | CLI       | Type      | Default |
| ----------- | --------- | --------- | ------- |
| <i>none</i> | `--force` | `boolean` | `false` |

The `argot scaffold`, `argot palette` and `argot semantics` commands will not
overwrite existing files unless this flag is set.

### Dry run

| Config      | CLI                                   | Type      | Default |
| ----------- | ------------------------------------- | --------- | ------- |
| <i>none</i> | `--dry-run`<br /> for `argot palette` | `boolean` | `false` |

Running `argot palette --dry-run` will validate your palette config and generate
CSS without writing it to disc.

## Semantic properties

The following options control Argot's [semantic
tokens]({{ '/docs/tokens/' | url }}).

### Semantic token set

| Config          | CLI          | Type     | Default |
| --------------- | ------------ | -------- | ------- |
| `semantics.set` | `--extended` | `string` | `core`  |

Controls whether to generate the core or extended set of semantic properties.

Supported values:

- `core`
- `extended`

On the CLI, pass `--extended` to select the extended set. The config file
`semantics.set` value is also honored when the flag is omitted.

### Semantic prefill scale

| Config              | CLI                 | Type                | Default |
| ------------------- | ------------------- | ------------------- | ------- |
| `semantics.prefill` | `--populate <name>` | `string` or `false` | `false` |

When set to a **palette scale name** (e.g. `"gray"`), init/scaffold and related
commands will prefill empty semantic **color** tokens using colors from that
scale. This includes basic background, text, and border colors.

Set to `false` to leave semantic custom properties unset.

The CLI command `argot semantics --populate <scale>` can be used to apply this
without running the full `argot init` (see
[CLI]({{ '/docs/reference/cli/' | url }})).

### Semantic color scheme

| Config                  | CLI                       | Type     | Default      |
| ----------------------- | ------------------------- | -------- | ------------ |
| `semantics.colorScheme` | `--color-mode` (populate) | `string` | `light dark` |

Controls whether your [semantic prefills](#semantic-prefill-scale) are done in
light mode, dark mode, or both (using the CSS `light-dark()` function).

Supported config values:

- `light`
- `dark`
- `light dark` (default)
- `dark light`

The CLI uses `--color-mode light|dark|both`.

### Semantic output file

| Config      | CLI                                                  | Type     | Default                                 |
| ----------- | ---------------------------------------------------- | -------- | --------------------------------------- |
| <i>none</i> | first positional argument<br />for `argot semantics` | `string` | `<scaffoldDirectory>/vars-semantic.css` |

When running `argot semantics`, you may specify a custom output path as the
first positional argument. Note that doing so may break the `@import` of this
file in an `index.css` generated by scaffolding; you will have to update the
path by hand.

This option is not available via config, and the default
`<scaffoldDirectory>/vars-semantic.css` is always used when running `argot init`
or `argot scaffold` (see [scaffold directory](#scaffold-directory)).
