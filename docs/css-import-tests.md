# CSS `@import` suite gaps

Tracking Argot against
[romainmenke/css-import-tests](https://github.com/romainmenke/css-import-tests).

Recorded score when this work started: **109 / 188** (argot column in that
repo’s README).

Work proceeds in **batches by category**: add local regression tests, fix
behavior, then move on. Suite numbers below are from the README table at the
start of this effort; re-run the upstream suite to refresh pass counts after
landing fixes.

## Done

### Escape sequences (`001-core-features/escape-sequences`, 7)

Hex / character escapes in `@import` and `url()`, line continuations in paths,
escaped at-keyword names (PostCSS splits `@i\mport`), and recovery when PostCSS
rejects statement-level `\40import` / `\000040import`.

- `decodeCssEscapes`, `parseStylesheet` / `argotCssParser`
- Entry pipeline uses `parser: argotCssParser`

### Forwards-compat (`001-core-features/forwards-compat`, 11)

Invalid preludes are ignored (not thrown). Unknown modifiers, junk inside
`url()`, block-form `@import`, duplicate `layer` / `supports`, and media lists
that are only partly invalid.

- Invalid / missing imports: drop (warn on missing file) and continue
- Media lists: keep valid queries; drop the import if none remain

## Intentional / deprioritize

| Category                        | Count | Notes                                                   |
| ------------------------------- | ----: | ------------------------------------------------------- |
| `before-other-styles`           |     5 | Argot **allows** `@import` after other rules on purpose |
| `003-should-fail/*`             |     2 | Upstream expects failure; “passing” can be wrong        |
| `004-unimplementable/*`         |     4 | Marked unimplementable upstream                         |
| `005-implementation-specific/*` |     2 | Leading-slash → import-root semantics                   |
| `999-irrelevant/*`              |     6 | Upstream: effectively nobody-cares                      |

Do not expand product contract for these unless that contract changes.

## Remaining batches (should fix)

Order is a suggestion (parser / cascade semantics first, then URL rewriting and
condition edge cases).

### 1. Cycles (`001-core-features/cycles`, 6)

**Theme:** Circular graphs vs browser behavior.

Today Argot **throws** on cycles. Browsers typically break the cycle and keep
applying what they can. Decide throw vs empty/skip, lock it in tests, align with
suite where we want browser parity.

Related: `002-sub-features/002-at-media/cycles`,
`002-sub-features/003-at-layer/cycles`.

### 2. Duplicates (`001-core-features/duplicates`, 2)

**Theme:** Same resource imported more than once.

Browsers re-apply; Argot **dedupes** by resolved path. Was initially a product
choice, but worth reconsidering: keep dedupe (document + suite may stay red) or
match browsers. Also revisit layer interaction (first import wins; later
`layer(…)` drop).

### 3. Case sensitivity (`001-core-features/case-sensitivity`, 2)

**Theme:** At-rule / path casing.

### 4. Input preprocessing (`001-core-features/input-preprocessing`, 2)

**Theme:** BOM / charset-ish preprocessing before parse.

### 5. Invalid URL (`001-core-features/invalid-url`, 2)

**Theme:** Bad URLs ignored rather than fatal (overlaps missing-file warn/drop).

### 6. URL fragments (`001-core-features/url-fragments`, 6)

**Theme:** `#fragment` on import URLs (resolve / strip / identity for dedupe).

Related: `002-sub-features/003-at-layer/url-fragments`.

### 7. Subresource (`001-core-features/subresource`, 5)

**Theme:** Rewrite `url(…)` inside inlined sheets relative to the importing file
(and similar).

Largest practical win for real stylesheets after core prelude fixes.

### 8. Mixed importables (`001-core-features/mixed-importables`, 1)

**Theme:** Mix of loadable and non-loadable imports in one sheet.

### 9. Namespace (`001-core-features/namespace`, 1)

**Theme:** Interaction with `@namespace` (plus any leftover unimplementable
namespace cases stay out of scope).

### 10. At-media leftovers (`002-sub-features/002-at-media`, ~9)

**Theme:** Condition stacking, nesting, and cycle cases not covered by core
media wrapping tests.

### 11. At-layer leftovers (`002-sub-features/003-at-layer`, ~14)

**Theme:** Layer order, anonymous layers, cycles, fragments under `layer()`.

### 12. At-supports leftovers (`002-sub-features/004-at-supports`, 3)

### 13. At-scope leftovers (`002-sub-features/005-at-scope`, 3)

## Local test map

| Area             | Tests                                                                                         |
| ---------------- | --------------------------------------------------------------------------------------------- |
| Escape sequences | `atImport.test.ts` → `escape sequences`; `parseImportParams` / `parseStylesheet` escape cases |
| Forwards-compat  | `atImport.test.ts` → `forwards-compat`; `parseImportParams` → `forwards-compat`               |
| Existing core    | layer / supports / scope / media wrapping, cycles **throw**, dedupe, remote leave-alone       |

## How to work a batch

1. Pull fixtures from `tests/<category>/` in css-import-tests (and READMEs for
   intent).
2. Add focused `should…` tests in `src/processor/*` (one behavior per test).
3. Implement the smallest fix; keep browser-parity vs intentional Argot
   deviations explicit in comments or this doc.
4. Optionally re-run the upstream suite and update the score line at the top of
   this file.
