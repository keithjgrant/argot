# Contributing

Help is welcome — especially bikeshedding token names, deciding what belongs in
the **core** set vs project-specific **extended** names, and comparing against
real design systems.

- [GitHub issues](https://github.com/keithjgrant/argot/issues)

Useful feedback includes:

- Tokens missing for common UI needs
- Names that feel vague, redundant, or framework-specific
- Naming that collides with how you already think about design
- Gaps revealed by comparing against the files in [`examples/`](./examples/)

The aim is a vocabulary general enough for many projects. Feedback grounded in
real-world use is especially helpful.

## Repository layout

| Path                       | Purpose                                                                                               |
| -------------------------- | ----------------------------------------------------------------------------------------------------- |
| [`tokens/`](./tokens/)     | **Source of truth** — DTCG-shaped JSON for semantic token names, descriptions, and core/extended tier |
| [`src/`](./src/)           | TypeScript library and CLI (+ Stylelint plugin)                                                       |
| [`examples/`](./examples/) | Variable names from other frameworks for comparison (reference only, not dependencies)                |
| [`website/`](./website/)   | Eleventy documentation site ([site README](./website/README.md))                                      |
| [`docs/`](./docs/)         | Maintainer notes and the packaged [public API](./docs/api.md)                                         |

Additional planning docs: [`docs/product-scope.md`](./docs/product-scope.md),
[`docs/architecture.md`](./docs/architecture.md),
[`docs/roadmap.md`](./docs/roadmap.md),
[`docs/token-source-and-tooling.md`](./docs/token-source-and-tooling.md).

The `examples/` tree (Bootstrap, Bulma, PatternFly, Materialize, and others) is
**reference material** to see how established systems name similar concepts. Do
not copy it wholesale into templates.

## Development

**Node.js 22.18+** required. Library source is under `src/`; Node runs it with
type stripping (no emit). Use `.ts` extensions on relative imports,
`import type` for type-only imports, and erasable syntax (no runtime enums or
parameter properties).

| Script                                      | Role                                                  |
| ------------------------------------------- | ----------------------------------------------------- |
| `npm run cli -- help`                       | CLI from TypeScript source (no `dist/` build)         |
| `npm run cli -- semantics ./out.css`        | Generate a semantic template from source              |
| `npm run build`                             | Emit ESM, declarations, and source maps to `dist/`    |
| `npm run tsc`                               | Strict typecheck without emitting                     |
| `npm test`                                  | Build, declaration checks, unit and integration tests |
| `npm run test:types`                        | Consumer type tests (Node + browser)                  |
| `npm run test:package`                      | Pack hook and tarball export checks                   |
| `npm run build:template`                    | Regenerate checked-in `templates/semantics*.css`      |
| `npm run prettier` / `npm run prettier:fix` | Formatting                                            |
| `npm run checks`                            | Build, ESLint, and tests (pre-publish)                |

`npm pack` and publishing run `prepack` → `npm run build`. The published
`bin/argot.js` loads `dist/`; from a checkout prefer `npm run cli -- …` during
development. The `argot-css/palette` entrypoint is browser-safe; filesystem
helpers live at `argot-css/palette/node`.

### Try palette generation locally

```bash
cp scripts/fixtures/argot.json .argot.json
npm run cli -- palette ./out.css
```

Or use a portable
[`scripts/fixtures/palette.json`](./scripts/fixtures/palette.json) with
`loadPaletteDefinition` (see [`docs/api.md`](./docs/api.md)).

### Documentation website

See [`website/README.md`](./website/README.md) for Eleventy dev, build, CSS
partials, and path-prefix hosting.
