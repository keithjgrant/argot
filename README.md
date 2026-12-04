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
npx argot styles/index.css dist/styles.css
```

Other common commands:

```bash
npx argot semantics ./styles/vars-semantic.css
npx argot palette ./palette.json ./styles/vars-primitive.css
npx argot scaffold
```

See [Getting started](https://argot-css.dev/docs/getting-started/) on the site.

## Programmatic API

Library entrypoints, options, and return types: [`docs/api.md`](./docs/api.md)
(also shipped in the npm package).

## Contributing

Issues, discussions, and how to work in this repo:
[`CONTRIBUTING.md`](./CONTRIBUTING.md).
