# Remaining work — interactive CLI & scaffolding

Follow-up backlog after the interactive CLI / scaffolding effort
([issue #27](https://github.com/keithjgrant/argot/issues/27)). Planning detail
lived in `docs/cli.md` and `docs/scaffold-workflow.md`; those files can be
removed once this list is enough.

---

## Mostly done (context)

- **`argot init`** — TTY gate; recommended vs customize; confirm + overwrite
  prompts; config merge via `writeArgotConfig` / `resolveConfigWriteTarget`.
- **Gap menu** — edit seeds (add/remove), regen primitives, rewrite semantic
  template, scaffold missing only, status.
- **`argot palette --add` / `--remove`** — config write + primitives regen
  (`force` on generator-owned CSS).
- **Semantics** — `semantics.set`, `semantics.colorScheme`, `semantics.prefill`
  in config; template + prefill in one step via `writeSemanticsTemplate` /
  `writeScaffold` (init and `argot scaffold` share the same path).
- **`argot semantics --populate`** — fill empty slots; `--force` to replace.
- **Prefill prompts** — only when seeds exist; declined choice persists
  `prefill: false`; scale/mode derived from config + `colorScheme`.
- **No stock gray seed**; optional derived neutral on first colorful seed.
- **Processor** — customize path only on customize branch (not recommended
  defaults).
- **No wizard `currentStep` in committed config** — resume by inference only.

---

## Interactive CLI & init

### Gap menu / re-run

- [ ] **Prefill empty semantic color tokens** — gap menu item (docs described
      this; `src/cli/usage.ts` still mentions it). Should call guarded populate
      (empty slots only) when seeds exist, without rewriting the whole template.
- [ ] **Scaffold regeneration** — optional menu action to overwrite existing
      scaffold files (today: missing-only + per-file overwrite on first init).
- [ ] **Status** — show missing files only today; consider whether to surface
      “out of sync” with config (e.g. semantics set changed but CSS not
      rewritten).

### First-run UX polish

- [ ] **Theme Machine link** — hint during seed color input (paste hex/oklch);
      no browser round-trip in v1.
- [ ] **In-terminal color feedback** — preview/swatches when entering seed
      colors.
- [ ] **`demo.html`** — static page after init showcasing palette + semantic
      combinations (was a planning goal; not implemented).
- [ ] **Seed loop on first init** — add/remove/done sub-menu during initial
      collection (gap seed editor has remove; first-run loop is add-another
      only).

### Copy / entry

- [ ] Review init entry strings and gap menu descriptions for consistency with
      config-driven semantics (no separate “populate step” in user-facing copy).

---

## Website & user docs

Update public docs for the shipped CLI (still oriented toward one-off `scaffold`
/ manual JSON in places).

- [ ] **Getting started** — `npx argot init`, palette `--add` / `--remove`,
      processor-only vs `npx` iteration; fix duplicate `"output"` in palette
      JSON example if still present.
- [ ] **Configuration reference** — `semantics` shape: `set`, `prefill`,
      `colorScheme`.
- [ ] **CLI reference** — `argot init`, palette mutation flags, semantics
      `--populate`.
- [ ] **Scaffold overview** — recommended greenfield flow (init → iterate
      palette → tune semantics); brownfield levels (processor only / tokens only
      / full layers) per old scaffold-workflow “brownfield” table.
- [ ] **Beta / scaffold pages** — clarify palette iteration (ongoing config +
      regen) vs one-time structure/semantics; reduce emphasis on `package.json`
      scripts for scaffold/palette.
- [ ] **Close or narrow #27** when docs and gap menu match the intended v1
      scope.

---

## Config & CLI consistency

- [ ] **`palette.output` / `semantics.output`** — conflict with
      `scaffoldDirectory`; remove or make paths relative to scaffold root and
      use consistently (`persistPaletteConfig`, semantics CLI, prefill paths).
- [ ] **Init overwrite policy for `vars-primitive.css`** — planning said
      generator-owned file may auto-overwrite on palette mutate but init still
      prompts like other scaffold files; document or align behavior.
- [ ] **Remove `version: 1` from palette definition** where still required in
      types/examples.

---

## Code quality

- [x] **Refactor `writeScaffold.ts`** — context + target list + private
      classification; two-phase assert/write preserved.
- [x] **Deduplicate** — file-existence checks shared by `overwrites.ts` and
      `writeScaffold.ts` via `outputPathExists` in `src/lib/writeOutput.ts`.

---

## Palette / semantics tooling (non-init)

- [ ] **`palette --list-seeds`** (or similar) — was a candidate flag; not
      shipped.
- [ ] **colors.io hue `deg` unit** — output formatting tweak.
- [ ] **Subcommand sunset** — after init v1, decide whether to deprecate
      interactive duplication on standalone commands (planning: TBD).

---

## Deferred / later phases

- [ ] **Browser color picker** — POST colors back to CLI (explicitly deferred).
- [ ] **Theme builder on argot site** — embed/port Theme Machine;
      `website/content/theme-builder.md`.
- [ ] **`argot scaffold --only=…`** or documented template copy for brownfield
      (no merge into existing entry CSS unless requested).
- [ ] **`npm create argot@latest`** — only if `npx argot init` proves
      insufficient.
- [ ] **Lazy-load `@inquirer/prompts`** — optional; keep processor/CI path lean.
- [ ] **Gitignored local init cursor** (`.argot/init.json`) — only if gap
      inference proves insufficient; not planned for v1.

---

## Testing & manual QA

- [ ] Broader **integration / smoke** for full init flows (beyond non-TTY guard)
      if desired before release.
- [ ] Manual pass: customize branch, gap menu, overwrite cancel mid-loop, skip
      semantics file with `prefill` set in config.
