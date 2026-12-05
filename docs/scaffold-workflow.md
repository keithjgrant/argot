# Scaffolding workflow — planning

**Tracking:**
[GitHub issue #27 — Improve scaffolding flow](https://github.com/keithjgrant/argot/issues/27)

**Status:** Planning (not committed to a release). Update this doc as decisions
land.

---

## Goal

Make it easy to adopt Argot’s layered stylesheet tree, primitive palette, and
semantic token _names_ without treating setup as a single brittle moment. Users
should be able to start before seed colors exist, iterate on palette choices,
and invoke helpers without awkward `package.json` scripts for one-off work.

---

## Current behavior (baseline)

| Command             | Role today                                                                                            | Config                                                                                | Typical repeat use                                       |
| ------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| `argot scaffold`    | Writes full tree: entrypoint, reset, base, layout, modules, `vars-primitive.css`, `vars-semantic.css` | `.argot.json` / `package.json` `argot` — `scaffold.directory`, `palette`, `semantics` | One-time; `--force` replaces scaffold-owned files        |
| `argot palette`     | Regenerates primitive CSS from `palette.seedColors`                                                   | Read-only load via `getConfig()`                                                      | Occasional regen with `--force` after hand-editing JSON  |
| `argot semantics`   | Writes empty semantic template                                                                        | `semantics.set` (`core` / `extended`)                                                 | One-time (or deliberate template refresh with `--force`) |
| `argot` (processor) | Build step                                                                                            | Lint config, paths                                                                    | Ongoing — belongs in `package.json` scripts              |

**Implementation notes:**

- Scaffold already calls `writePalette` and `writeTemplate` in one shot
  (`src/scaffold/writeScaffold.ts`), so an empty or missing `palette.seedColors`
  still produces primitives (defaults / empty definition).
- Palette CLI never writes back to config — seed changes are manual JSON edits
  plus `argot palette … --force`.
- Public docs position scaffold / semantics as one-off and palette as
  generator-owned output (`website/content/docs/scaffold/index.md`,
  `website/content/docs/beta-release.md`). Getting started still lists
  `argot:tokens` and `argot:palette` scripts, which conflicts slightly with
  “don’t pollute package.json for one-use commands.”

**External tools:**

- [Theme Machine](https://tools.keithjgrant.com/theme-machine/) — same algorithm
  family as Argot palette; linked from getting started and beta release.
- Site placeholder: `website/content/theme-builder.md` — future home for Theme
  Machine on argot.keithjgrant.com (or equivalent).

---

## Pain points

1. **Order dependency** — Docs suggest defining seeds before palette, but
   scaffold can run first with no seeds. Users may not know what to do next or
   may regenerate primitives before seeds are stable.

2. **Iteration loop is clunky** — Tune seed in JSON → save →
   `npx argot palette ./styles/vars-primitive.css --force`. No first-class
   “add/remove seed” or “preview this hex.”

3. **Semantics remain mostly manual** — Empty template is correct for ownership,
   but filling dozens of `--bg-*` / `--text-*` from gray/brand scales is
   tedious; issue #27 proposes helpers (e.g. populate from `gray-{n}`).

4. **Invocation ergonomics** — Processor deserves a script; scaffold/palette
   setup does not. Users need a clear default: `npx argot …` after
   `npm i -D argot-css`, without copy-pasting three script entries.

5. **Existing projects** — Unclear whether to run full scaffold, cherry-pick
   files from `templates/`, or only add `vars-*` + config. Risk of path/layer
   conventions clashing with incumbent CSS architecture.

6. **Messaging tension** — Beta release says post-scaffold commands won’t
   “actively manipulate” consumer code; palette `--add` / config mutation is
   intentional ongoing tooling and should be documented as such without blurring
   processor vs generator boundaries.

---

## User journeys to support

| Journey                    | Minimum viable experience                                                             |
| -------------------------- | ------------------------------------------------------------------------------------- |
| Greenfield, colors unknown | Scaffold → edit `.argot.json` when ready → regenerate primitives once                 |
| Greenfield, colors known   | Config first (or Theme Machine) → scaffold _or_ palette + semantics à la carte        |
| Iterate brand colors       | Change seeds without hand-editing JSON arrays; regen primitives safely                |
| Adopt semantics only       | `argot semantics` into existing `styles/` path; no full tree                          |
| Adopt palette only         | Config + `argot palette` into existing primitives file                                |
| Brownfield                 | Documented “surgical” path: which files to copy, layer order, optional processor-only |

---

## Recommended UX

Target experience for greenfield and iteration. **Planning direction** — not all
of this ships at once; see [Proposed phasing](#proposed-phasing-draft). Init
behavior defers to
[Decisions — init resume](#init-resume--no-currentstep-in-committed-config).

### Mental model (what docs should teach)

Setup is four phases with different cadence:

| Phase          | What                                     | Cadence            | Ownership after setup      |
| -------------- | ---------------------------------------- | ------------------ | -------------------------- |
| **Structure**  | Layers, entrypoint, reset, module stubs  | Once               | User edits freely          |
| **Primitives** | Seeds in config → `vars-primitive.css`   | **Iterate**        | Config + generator regen   |
| **Semantics**  | Map token names to `var(--gray-n)`, etc. | Once + hand-tuning | User (optional bootstrap)  |
| **Build**      | `argot styles/index.css dist/styles.css` | Every dev/build    | `package.json` script only |

The product story: **scaffold gets CSS building immediately; palette is what you
poke at until it feels right.** Scaffold/semantics are not “finished” in one
command — only structure and token _names_ are.

### Greenfield — default path

One interactive front door when stdin is a TTY; the same steps remain available
as separate non-interactive commands.

```bash
npm i -D argot-css
npx argot init    # planned; until then: scaffold + manual config + palette
```

Suggested `init` flow (or interactive `scaffold`):

1. **Styles directory** — default `styles/`; dry-run file list; confirm
   overwrite rules.
2. **Ensure config** — create `.argot.json` if missing with
   `scaffold.directory`, `palette.output`, and **at least one seed (`gray`)** so
   primitives are never empty and semantics can reference neutrals immediately.
3. **Write scaffold** — full tree + empty semantic template + primitives from
   current seeds.
4. **Palette loop (skippable)** — “Add a seed? (name + color)” using
   `palette --add` + regen; link to
   [Theme Machine](https://tools.keithjgrant.com/theme-machine/) for visual
   picking and paste-later.
5. **Exit message** — three next steps only:
   - Add a **processor** script to `package.json` (paths shown).
   - Optional: `npx argot semantics --populate gray` when implemented (starter
     theme, not final design).
   - Browse semantic token docs (`/docs/tokens/` on the site) to hand-tune
     `vars-semantic.css`.

Re-running `npx argot init` later should **infer** what’s already done and only
offer gaps (no wizard checkpoint in config).

### Steady state (after day one)

Only the processor lives in `package.json`. Palette changes use `npx`:

```bash
npx argot palette --add brand "#009366"
npx argot palette --remove dust
```

Config and generator-owned `vars-primitive.css` update together; semantics stay
user-owned unless the user runs an explicit populate/refresh with `--force`.

### Colors-first alternate path

For users who define brand before file layout:

1. Pick seeds in Theme Machine or edit `.argot.json`.
2. `npx argot scaffold` (reads config; writes scales on first palette output).

Docs should show **one primary path** (scaffold/init → iterate palette → tune
semantics) and a short “already have seeds?” alternate — not three equally
weighted sections in conflicting order.

### Semantics

1. Scaffold writes an **empty** template (clear ownership).
2. Optional **`semantics --populate gray`** fills only **empty** slots with
   heuristics (`var(--gray-n)`, etc.) so the site looks usable before
   hand-tuning.
3. Refuse to overwrite non-empty values without `--force`.
4. No ongoing CLI regeneration of semantics after the user has edited the file.

### Brownfield

Keep adoption boring and explicit — no merge into existing entry CSS unless
requested later:

| Level            | Actions                                                                                       |
| ---------------- | --------------------------------------------------------------------------------------------- |
| Processor only   | Install, point at existing entry CSS                                                          |
| Tokens + palette | `.argot.json`, `vars-primitive.css`, `@import` in entry; `npx argot palette`                  |
| Full layers      | Copy missing files from scaffold/templates or partial scaffold; wire `@import` order manually |

### Out of scope for “smooth” (avoid)

- `package.json` scripts for scaffold, semantics, or palette iteration.
- Implicit regen of semantics or consumer-owned partials during `argot` process.
- A second long-lived top-level command if `init` and interactive `scaffold`
  duplicate each other — prefer one orchestrator.

### Theme builder on the Argot site

Complements CLI: visual seed picking and JSON export. Does not replace
`palette --add` / config write for the iteration loop. Ship site UI after CLI
mutation works.

### Build order for implementers

1. Config path + write; `palette --add` / `--remove` + primitive regen.
2. Default **gray** when creating config; docs for brownfield + invocation
   (`npx` vs scripts).
3. Idempotent interactive `init` (or `scaffold --interactive`).
4. Guarded `semantics --populate`.
5. Theme builder / Theme Machine embed.

---

## Candidate improvements

### A. Interactive scaffold CLI

Walk through: target directory, dry-run preview, whether seeds exist, optional
open Theme Machine link, confirm overwrite rules.

| Pros                                                                | Cons                                                        |
| ------------------------------------------------------------------- | ----------------------------------------------------------- |
| Single entry for newcomers; can reorder steps (config before files) | Harder to test and localize; non-interactive CI must remain |
| Can defer palette write until seeds validated                       | Duplicates flags already on `scaffold`                      |

**Fit:** Strong for first-run UX; should not replace non-interactive
`argot scaffold`.

**Open design:** Opt-in (`argot scaffold --interactive` or bare `argot scaffold`
with TTY detect)?

---

### B. `argot palette --add` / `--remove` (and related)

Mutate `palette.seedColors` in the discovered config file and regenerate
`vars-primitive.css` (path from `palette.output` or scaffold directory).

Issue #27 wording: `--add-seed "#360"` — needs naming rules (`name` + `color`),
duplicate detection, and idempotent remove.

| Pros                                               | Cons                                                                     |
| -------------------------------------------------- | ------------------------------------------------------------------------ |
| Tight iteration loop; config stays source of truth | Requires **config write** API (today read-only); formatting/merge policy |
| Natural companion to `--force` on output only      | JSONC / `package.json` `argot` block need defined behavior               |

**Implementation sketch:**

1. `loadConfig` + resolve config path (new: expose path from searcher).
2. Parse, validate with existing `validatePaletteDefinition` / seed rules.
3. Apply mutation; write file (preserve formatting if possible, or documented
   pretty-print).
4. `writePalette` to resolved output (default `--force` for generator-owned
   file? or require explicit flag).

**Related flags to consider:** `--add name color`, `--remove name`,
`--list-seeds`, `--dry-run`.

---

### C. Theme Machine on Argot site

Embed or port color selection UI; export `.argot.json` fragment or download +
instructions.

| Pros                                                       | Cons                                                                    |
| ---------------------------------------------------------- | ----------------------------------------------------------------------- |
| Matches mental model in getting started; one brand surface | Separate front-end effort; keeping parity with standalone Theme Machine |
| Could call palette preview API if added later              | Not required for CLI iteration if B exists                              |

**Fit:** Medium-term polish; CLI iteration (B) unblocks power users earlier.

---

### D. Semantic populate helpers (issue #27)

e.g. `argot semantics --populate gray` → fill empty semantic slots with
`var(--gray-n)` heuristics.

| Pros                               | Cons                                                                     |
| ---------------------------------- | ------------------------------------------------------------------------ |
| Faster time-to-usable theme        | Heuristics can be wrong; must not overwrite user edits without `--force` |
| Bridges primitive → semantic story | Needs clear mapping table and docs per token                             |

**Fit:** Valuable but second phase after palette iteration; higher risk of
destroying consumer-owned CSS if flags are loose.

---

### E. Unified “setup” command (optional)

`argot init` could: ensure `.argot.json`, optional scaffold, print next steps.
Might subsume interactive scaffold. Should be **idempotent** (see
[Decisions — init resume](#init-resume--no-currentstep-in-committed-config)) —
safe to re-run across sessions without a saved wizard step.

**Fit:** Evaluate after A/B; avoid proliferating top-level commands without
need.

---

## Existing projects — include?

**Recommendation:** Yes, as **documentation + partial scaffold**, not a new
magic mode.

- Document three adoption levels: (1) processor only, (2) tokens + palette files
  only, (3) full layer tree.
- Optionally add `argot scaffold --only=semantics|palette|structure` or document
  copying from packaged `templates/` (already referenced in architecture doc).
- Explicitly warn: layer names and `@import` order must match user’s bundler;
  scaffold refuses overwrite — brownfield users copy missing files manually.

Defer `--merge` into existing `index.css` until a concrete request appears.

---

## How users should invoke setup commands

**Principles:**

- **Processor:** `package.json` script (e.g.
  `"build:css": "argot styles/index.css dist/styles.css"`).
- **Setup / iteration:** `npx argot <command>` with devDependency on
  `argot-css`; no dedicated scripts required.
- **Docs:** Remove or soften the “Suggested npm scripts” block for
  `argot:tokens` / `argot:palette` in getting started; replace with `npx`
  examples and note that palette regen after seed edits is normal.

Optional convenience (low priority): `npm create argot@latest` style wrapper —
only if `npx argot scaffold` proves insufficient in feedback.

---

## Proposed phasing (draft)

| Phase | Deliverable                                               | Notes                                               |
| ----- | --------------------------------------------------------- | --------------------------------------------------- |
| **0** | This doc + issue #27 cross-links                          | Align website copy with invocation guidance         |
| **1** | Config-path + write helpers; `palette --add` / `--remove` | Unblocks iteration; tests for JSON + `package.json` |
| **1** | Docs: brownfield paths, recommended order of operations   | No code required for much of brownfield             |
| **2** | Interactive scaffold (TTY-gated)                          | Reuse phase 1 palette mutations                     |
| **2** | `semantics --populate` (guarded)                          | Define overwrite rules first                        |
| **3** | Theme builder page / Theme Machine import                 | Per `theme-builder.md`                              |

Palette mutation is the highest leverage CLI change relative to effort.
Interactive scaffold mainly improves discovery and ordering.

---

## Decisions

### Init resume — no `currentStep` in committed config

**Decision:** Do **not** store `initStatus`, `currentStep`, or similar wizard
state in `.argot.json` / `package.json` `argot` (committed, shared config).

**Rationale:**

- Config should describe **how the project uses Argot** (paths, seeds, palette
  options), not ephemeral onboarding progress.
- Persisted steps **desync** when users edit files, seeds, or run subcommands
  outside `init`.
- Step enums require **versioning** when the init flow changes between releases.
- Opaque status fields in PRs confuse teammates who never ran the wizard.

**Instead — resumable without checkpoints:**

1. **Infer progress** from artifacts: scaffold dir and files exist,
   `palette.seedColors`, `vars-primitive.css`, whether `vars-semantic.css` looks
   untouched vs filled, etc.
2. **Idempotent `npx argot init`:** discover gaps, prompt only for what’s
   missing; respect existing `--force` / refuse-overwrite rules; no `--continue`
   flag required.
3. **Incremental palette writes** (`palette --add` / `--remove`): stopping
   mid-session already persists work in config + regenerated primitives.

**Deferred:** A **gitignored** local file (e.g. `.argot/init.json`) for TTY-only
prompt cursor is acceptable only if inference proves insufficient in practice —
not planned for v1 of init.

See [Recommended UX](#recommended-ux) for the full target flow (default gray
seed, invocation, populate, brownfield).

---

## Open questions

1. **Default on palette mutate:** Auto-`--force` primitives file
   (generator-owned) vs require flag for parity with today’s explicit regen?
2. **Config write target:** When both `package.json` `argot` and `.argot.json`
   exist, which file is mutated?
3. **Scaffold without seeds:** Recommended UX assumes default **`gray`** seed
   when creating config; confirm default color value and whether scaffold/init
   may run with zero seeds (empty primitives) in edge cases.
4. **Semantic populate:** Template-only overwrite, or patch existing
   `vars-semantic.css` with AST-aware fill-in?
5. **Naming:** `--add-seed` vs `--add` subcommand
   (`argot palette add gray #360`)?
6. **Versioning:** Config mutations bump nothing; document that seed list order
   may affect generated names for bare string seeds.

---

## Doc / product follow-ups (when implementing)

- [ ] Getting started: fix duplicate `"output"` key in palette JSON example
- [ ] Getting started: script guidance split (processor vs `npx`)
- [ ] CLI reference: new palette flags
- [ ] Beta release: clarify palette iteration vs one-off scaffold/semantics
- [ ] Scaffold overview: “recommended workflows” section (greenfield /
      brownfield)
- [ ] Close or narrow #27 when phase 1 ships

---

## References

- Issue: https://github.com/keithjgrant/argot/issues/27
- Theme Machine: https://tools.keithjgrant.com/theme-machine/
- Code: `src/scaffold/`, `src/palette/cli.ts`, `src/config/getConfig.ts`
- User docs: `website/content/docs/scaffold/`,
  `website/content/docs/getting-started.md`
