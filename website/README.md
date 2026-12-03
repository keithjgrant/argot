# Argot documentation website

Static site built with [Eleventy](https://www.11ty.dev/), served at
[https://argot-css.dev/](https://argot-css.dev/). User-facing docs live under
`content/docs/`; token reference pages are generated at build time from
`tokens/*.json` using the same loader as the CSS generator. Token descriptions
and additional metadata live in `lib/guides.js`.

The site imports the token loader from TypeScript source under `src/`. Website
dev, tests, and builds do not require `dist/` or a compiler watch. A watch hook
reloads the native token loader when TypeScript changes, avoiding Eleventy’s
JavaScript-only dependency parser.

## Commands (from repo root)

| Script                     | Role                                                   |
| -------------------------- | ------------------------------------------------------ |
| `npm run website:dev`      | Serve locally with live reload (including token edits) |
| `npm run website:build`    | Output to `website/_site/`                             |
| `npm run website:test`     | Metadata, token coverage, links, URL prefixes, filters |
| `npm run website:format`   | Prettier for supported website files                   |
| `npm run website:lint`     | Stylelint for `website/styles/**/*.css`                |
| `npm run website:lint:fix` | Apply Stylelint fixes                                  |

`prewebsite:build` runs `website:lint`. Dev builds do not lint on every save.

## Stylesheets

Author CSS under `website/styles/`. The entrypoint is `index.css` (layers,
`@import`s into reset, base, primitives, semantics, layout, modules, and
utilities). On each Eleventy build, `eleventy.before` in
`website/eleventy.config.js` runs the Argot **processor** on that file and
writes `website/_site/assets/site.css` (local imports inlined, Stylelint with
`website/stylelint.config.js`, **minify off**).

Style edits under `website/styles/` are watched during `website:dev`; missing
imports fail the build. `prewebsite:build` runs Stylelint on `website/styles/`
before production builds; dev does not lint on every save.

The site pipeline does not prefix, transpile, or minify CSS beyond what the
processor does for `@import` assembly and lint.

## Hosting with a path prefix

To build for a subdirectory such as `/argot/`:

```bash
npm run website:build -- --pathprefix=/argot/
```

Place `website/_site/` inside the host’s `argot/` directory. You can also set
`WEBSITE_PATH_PREFIX` in the build environment.

## JavaScript and package boundary

Token search and tier filtering use client-side JavaScript; the reference works
without JS. Website files and dependencies are **not** included in the published
`argot-css` npm package.
