# Agent notes

## Coding conventions

- Key/entrypoint functions should appear above other functions in a file; define
  in-file helper functions below the function(s) that invoke them. If a file
  exports multiple functions, follow this convention as much as is reasonable.
- Prefer verb phrases for function names so it is clear what they do.
- If a file needs many types or large type definitions, prefer defining them in
  a separate file. When they are in the same file, ensure all types are defined
  above function definitions.
- Avoid long functions. If a function body exceeds ~80 lines, look for ways to
  refactor so long as it doesn't compromise readability.
- Avoid deep nesting or long if-else chains. Prefer early returns and small
  helpers.

## Testing conventions

- Name tests with `should…` so each name is a single falsifiable behavior.
- Prefer one property per test. Split conjunctions (`and`, multi-step scripts)
  into separate tests.
- Use `describe` blocks to group tests of the same function or behavior.
- Nest at most two `describe` levels unless deeper grouping clearly helps. Use
  the outer `describe` as the noun (`generateCss`, `--dry-run`) so titles read
  as `{noun} should {verb}`.
- For expensive setup (`npm pack`, Eleventy builds), share one fixture per suite
  via `before`/`after`; do not re-run the setup per assertion.
- `scripts/modules.test.js` and `scripts/package.test.js` are distribution
  checks (package `exports` / packed consumer), not `src/` unit tests—see the
  comment at the top of each file.
