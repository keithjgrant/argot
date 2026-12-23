# Argot

A modular CSS toolset for modern CSS: processor, semantic tokens, palette
generation, optional linting, and a stylesheet scaffold. Published on npm as
**`argot-css`**; the CLI command is **`argot`**.

**Documentation:** [https://argot-css.dev/](https://argot-css.dev/)

Argot is in active development. Semantic token names may still change; feedback
from real projects is welcome.

## Quick start

Requires **Node.js 22.18+** (native ESM).

```bash
npm install --save-dev argot-css
npx argot init
npx argot
```

`argot init` is interactive (TTY). For one-off processing without scaffold:

```bash
npx argot styles/index.css dist/styles.css
```

See [Getting started](https://argot-css.dev/docs/getting-started/) on the site.

## Programmatic API

Library entrypoints, options, and return types:
[JavaScript API](https://argot-css.dev/docs/reference/api/).

## Contributing

Issues, discussions, and how to work in this repo:
[`CONTRIBUTING.md`](./CONTRIBUTING.md).
