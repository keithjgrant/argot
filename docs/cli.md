# Interactive CLI

Planning notes for an interactive front door (`argot init` or TTY-gated
orchestrator) that consolidates scaffold / palette / semantics setup. Broader
workflow context and phasing live in
[scaffold-workflow.md](./scaffold-workflow.md).

## NOTE

Changes since this document was written:

- Config options `semantic.prefill` and `semantic.colorScheme` have been added.
  These are used to determine whether to prefill key semantic custom properties
  when writing the template, rather than presenting prefill as a separate
  option.

## Goals

- write `.argot.json` (if not present)
- customize output directories, processor input/output files, etc
- provide a fast, streamlined get started (npm-init style: Enter = defaults)
- select palette colors
  - possible long-term goal: launch browser for interactive color picker to
    choose any number of seed colors, POST results back to the CLI?
  - update `.argot.json` `seedColors`
- choose semantics (default to core set, allow selecting extended)
  - optionally fill in key bg & text colors from one of palette colors — light
    mode, dark mode, or both using `light-dark()`
- write full scaffold
- upon `init` completion, write a static demo.html page showcasing color
  palettes & semantic color combinations

## Possible commands

- `argot init` — full initialization (items above); primary interactive entry
- `argot palette --add` — add a single palette seed color, update config + regen
- `argot palette --remove` — remove a single palette seed color, update config +
  regen
- keep existing non-interactive `scaffold` / `palette` / `semantics` for CI and
  power users

---

## Considerations before implementing

Worth deciding (or confirming) before coding prompts. Several already lean one
way in [scaffold-workflow.md](./scaffold-workflow.md).

1. **One orchestrator (decided)** — Prefer `argot init` as the interactive path;
   do not also ship a second long-lived “interactive scaffold” command.
   Subcommands stay flag-driven and non-interactive; they may be sunset
   following this feature (TBD after this feature is complete).
2. **TTY gate (decided)** — Interactive prompts only when stdin is a TTY
   (`process.stdin.isTTY`). A TTY (“teletype”) means a real interactive terminal
   session — someone typed the command in a shell. **Not** a TTY: CI pipelines,
   `argot init < answers.txt`, piped stdin, some IDE task runners, or scripts
   that capture output without a terminal. Non-TTY should print usage / require
   flags and never hang waiting for a keypress. Normal local use of
   `npx argot init` in Terminal / iTerm / VS Code integrated terminal **is** a
   TTY — you do not need users to think about this.
3. **Resume by inference (decided)** — Re-running `init` should detect existing
   config / files and offer to fill in gaps. Do **not** store wizard
   `currentStep` in committed config (decided in scaffold-workflow).
4. **Config write target (decided)** — Prefer `package.json#argot` when that
   config already exists. If neither `package.json#argot` nor `.argot.json`
   exists, create `.argot.json`. If both exist, mutate `package.json`.
5. **Defaults must be one Enter away (decided)** — Mirror `npm init`: every
   prompt has a default; “Use recommended setup?” skips path/curve/token-set
   questions but **still prompts for palette seeds** (skip with one choice if
   colors can wait).
6. **Overwrite rules (decided)** — Match today’s refuse-without-`--force` for
   user-owned files; generator-owned `vars-primitive.css` may auto-overwrite on
   palette mutate. Existing CLI commands will remain unchanged.
7. **No default gray (decided)** — Do not invent a stock `gray` seed. Config may
   ship with empty `seedColors`. After the user adds their first seed (and it
   has a chroma >= 0.03), optionally offer to **derive a neutral** (hue informed
   by the seed, chroma of 0.007) as an extra seed (e.g. `gray`). If chosen, list
   the gray _first_ in the seed list. That offer is never shown before a real
   seed exists or if a seed already exists with chroma below 0.03.
8. **Semantics populate (decided)** — Filling `--bg-*` / `--text-*` from a scale
   is new. Only **offer** writing semantic color values when at least one seed
   color is defined; skip the prompt entirely otherwise. Guarded when offered
   (empty slots only; `--force` to replace). Prefill scale choices are the
   user’s seeds (including a derived neutral if they accepted one). Values to
   fill:
   - bg-main, bg-inset, bg-raised, bg-inverse
   - text-primary, text-secondary, text-subtle, text-inverse
   - border-color, border-color-subtle
9. **Processor paths (decided)** — Offer to set `processor.source` /
   `destination` (and optionally print a suggested `package.json` script). Do
   not auto-edit `package.json` scripts.
10. **Advanced palette options (decided)** — Curves / format belong behind
    “Customize palette generation?” (skip by default). Keep the happy path
    seed-focused.
11. **Browser picker (decided)** — Defer. For v1, link Theme Machine + paste
    hex/oklch; local browser round-trip can come later.
12. **Dependencies (decided)** — `@inquirer/prompts` fits (select, confirm,
    input, checkbox). Keep the dep optional or only loaded on the interactive
    path so the processor/CI path stays lean if that matters. Use `chalk` for
    terminal colors.
13. **Bare `argot` command (decided)** — runs processor, not `init` interactive
    command.
14. **Color names (decided)** — user-provided names for seed colors are always
    optional. Use `generateName()` (src/palette/generateName.ts) to derive names
    when needed.

---

## Potential flow

Prompt types below assume `@inquirer/prompts` (`select` / `confirm` / `input` /
`checkbox`). Bracketed text is the default.

### Entry

```text
$ npx argot init
```

If non-TTY → exit with message to use `argot scaffold` / flags.

If project already looks initialized → jump to
[Re-run / gap menu](#re-run--gap-menu).

Otherwise:

```text
? Get started with Argot? (recommended setup)
    ❯ Use recommended defaults
      Customize setup
      Cancel
```

**Recommended defaults** still runs [§2 Palette seeds](#2-palette-seeds) (and
conditional prefill). Paths, semantics set, and curves are not prompted — seeds
are the one step that cannot be invented for the user.

| Setting           | Default                                                         |
| ----------------- | --------------------------------------------------------------- |
| Styles directory  | `styles` (no prompt)                                            |
| Config file       | `.argot.json` if no existing config; else existing (see below)  |
| Seeds             | **prompted** (add now / skip; derived neutral if they add)      |
| Semantics set     | `core` (no prompt)                                              |
| Semantic populate | if seeds exist: offer prefill (defaults: prefer neutral / both) |
| Processor paths   | `styles/index.css` → `dist/styles.css` (no prompt)              |
| Palette curves    | library defaults (no prompt)                                    |

Flow: entry → §2 → §3 prefill only if seeds →
[§4 Confirm & write](#4-confirm--write).

**Customize setup** also walks [§1 Project paths](#1-project-paths), full §3
(token set + prefill), and optional curve prompts inside §2.

---

### 1. Project paths

```text
? Styles directory: (styles)
```

Config write target priority (no prompt unless multiple exist and we want to
warn):

- `package.json#argot`
- `.argot.json` (default if none are present)
- `argot.json`
- `.argotrc.json`
- `argot.config.json`

- else none exist → create `.argot.json`
- multiple present → prefer highest priority

Optional advanced (confirm to expand):

```text
? Customize processor paths? (y/N)
  ? Entry CSS: (styles/index.css)
  ? Output CSS: (dist/styles.css)
```

---

### 2. Palette seeds

```text
? Palette seeds
    ❯ Add seeds now
      Skip for now (empty seedColors; regenerate later)
```

If **Add seeds now** — loop (npm-init “add another?” pattern) — default color
name derived from `generateName()`:

```text
? Seed color (hex, oklch, …): (#009366)
? Seed name: ({name})
  ✓ Will add {name} → #009366

? Add another seed? (y/N)
```

After the **first** seed:

```text
? Generate a neutral scale from your seed?
  (0.007 chroma, hue derived from first seed) (Y/n)
  ? Name for neutral seed: (gray)
```

Skip this prompt entirely when `seedColors` is still empty.

List current seeds after each change; allow:

```text
? Seed actions
    ❯ Add another
      Remove a seed          → checkbox/select of current names
      Done
```

Optional:

```text
? Customize palette generation (curves / format)? (y/N)
  ? Lightness curve: (uniform)  [uniform / inclusive / centered]
  ? Chroma curve: (centered)    [centered / weighted]
  ? CSS format: (oklch)         [oklch / hex / …]
```

Deferred UX note: “Open Theme Machine in browser” as a hint/link between seed
prompts; paste result back into the color input. Full browser→CLI bridge later.

---

### 3. Semantics

```text
? Semantic token set: (core)
    ❯ core
      extended
```

**Prefill prompt only if ≥1 seed color is defined.** Otherwise write an empty
template and skip — no populate question.

_note_ See changes under NOTE at the top of this file

When seeds exist:

```text
? Prefill key background & text tokens from a palette scale? (Y/n)
  ? Which scale?                  [select among seed names;
                                   prefer derived neutral if present]
  ? Color modes:
      ❯ both (light-dark())
        light only
        dark only
```

---

### 4. Confirm & write

Show a dry summary (like npm’s package.json preview):

```text
Will write:
  .argot.json
  styles/index.css
  styles/reset.css
  … (file list)
  styles/vars-primitive.css   (from seeds: brand, gray)  # or “no seeds yet”
  styles/vars-semantic.css    (core, prefilled from gray) # or empty template

? Proceed? (Y/n)
```

On proceed:

1. Write / merge config
2. Write scaffold tree
3. Generate primitives
4. Write semantics template (+ populate if chosen)
5. Print [Exit](#exit)

If any path (other than config) would overwrite without force:

```text
? styles/vars-semantic.css already exists
    ❯ Skip this file
      Overwrite
      Cancel all
```

(Align choices with existing `--force` semantics; prefer skip by default.)

---

### Re-run / gap menu

When `init` detects partial setup:

```text
? This project already has Argot config / styles.
    ❯ Add or edit palette seeds
      Regenerate primitives
      Rewrite semantic template
      Prefill empty semantic color tokens   (only if seeds exist)
      Scaffold missing files only
      Show status / what exists
      Quit
```

This is the consolidation point for day-two DX without a separate top-level
“menu” command. Each item maps to existing (or planned) non-interactive
operations so behavior stays testable without prompts.

---

### Standalone: `argot palette --add`

For the iteration loop outside `init`:

```text
$ npx argot palette --add
? Seed color (hex, oklch, …):
? Seed name: (jungle)
Wrote .argot.json (seedColors)
Wrote styles/vars-primitive.css
```

Non-interactive form (scripts/CI):

```bash
npx argot palette --add "#009366"
npx argot palette --add brand "#009366"
npx argot palette --remove dust
```

---

### Exit

Keep the closing message short (three next steps max):

```text
Done.

Next:
  1. Add a build script, e.g.
       "build:css": "argot styles/index.css dist/styles.css"
  2. Tweak seeds anytime:
       npx argot palette --add <name> <color>
  3. Hand-tune styles/vars-semantic.css
       (docs: /docs/tokens/)
```

Do not suggest `package.json` scripts for scaffold / palette / semantics.

---

## Prompt map (implementation cheat sheet)

| Step                     | `@inquirer` type | Notes                                      |
| ------------------------ | ---------------- | ------------------------------------------ |
| Recommended vs customize | `select`         | Fast path vs full wizard                   |
| Paths / names / colors   | `input`          | Validate color with existing palette parse |
| Yes/no gates             | `confirm`        | Defaults favor “safe + quick”              |
| Semantics set / mode     | `select`         | core/extended; light/dark/both             |
| Remove seeds / multi     | `checkbox`       | Only when list is non-empty                |
| Overwrite conflict       | `select`         | skip / overwrite / cancel                  |
| Gap menu on re-run       | `select`         | Maps 1:1 to non-interactive ops            |

---

## Suggested build order (for this surface)

1. Config path resolve + write; `palette --add` / `--remove` (unblocks
   iteration)
2. `argot init` happy path (recommended defaults → write)
3. Customize branch + gap menu
4. Semantics prefill (guarded)
5. Browser color picker bridge (optional)

Aligns with phase 1→2 in [scaffold-workflow.md](./scaffold-workflow.md).
