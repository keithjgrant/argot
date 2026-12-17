---
layout: docs.njk
title: Configuration file
description: Argot configuration file structure
permalink: /docs/reference/configuration/
humanReviewed: true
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
    "source": "styles/index.css",
    "destination": "dist/styles.css",
    "lintConfig": "stylelint.config.js",
    "minify": true
  },
  "scaffoldDirectory": "styles",
  "palette": {
    "output": "styles/vars-primitive.css",
    "seedColors": [
      {
        "name": "gray",
        "color": "oklch(66% 0.01 242deg)"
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
    "output": "styles/vars-semantic.css",
    "set": "core",
    "prefill": "gray",
    "colorScheme": "light dark"
  }
}
```

All fields are optional, but some CLI commands may require some values as
command-line arguments if not provided in your config file.

Interactive setup via
[`argot init`]({{ '/docs/reference/cli/#argot-init' | url }}) writes a config
for you based on the options you select.

Options are grouped under the feature they affect. Note that init and
scaffolding use both palette and semantics, so options from those sections apply
when running `argot scaffold` or `argot init`.

See [Configuration options]({{ '/docs/reference/' | url }}) for explanation of
all options.

## Related

- [CLI]({{ '/docs/reference/cli/' | url }})
- [Configuration options]({{ '/docs/reference/' | url }})
- [Technical details]({{ '/docs/reference/technical/' | url }})
- [Installation]({{ '/docs/installation/' | url }})
