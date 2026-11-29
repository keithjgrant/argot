---
layout: docs.njk
title: Configuration file
description: Argot configuration file structure and options
permalink: /docs/reference/configuration/
---

# Configuration file

You can configure Argot by providing a configuration file. This is optional, but
allows for more controls than the CLI alone. Provide the config via:

- An `argot` key in your `package.json` file
- A `.argot.json`, `argot.json`, `.argotrc.json`, or `argot.config.json` file

At this time, only JSON files are supported.

[CLI flags]({{ '/docs/reference/' | url }}), when given, always take precedence
over configuration file settings.

## Example `.argot.json`

Example shape:

```json
{
  "processor": {
    "source": "styles/styles.css",
    "destination": "dist/styles.css",
    "lintConfig": "stylelint.config.js",
    "minify": true
  },
  "scaffold": {
    "directory": "styles"
  },
  "palette": {
    "output": "styles/primitives.css",
    "seedColors": [
      {
        "name": "gray",
        "color": "lch(66% 0.01 242deg)"
      },
      {
        "name": "green",
        "color": "#009366"
      }
    ],
    "lightnessCurve": "uniform",
    "chromaCurve": "centered",
    "format": "oklch"
  },
  "semantics": {
    "output": "styles/semantics.css",
    "set": "core"
  }
}
```

All fields are optional, but CLI commands may require some values as
command-line arguments if not provided in your config file.

## Related

- [CLI]({{ '/docs/reference/' | url }})
- [Technical details]({{ '/docs/reference/technical/' | url }})
- [Installation]({{ '/docs/installation/' | url }})
