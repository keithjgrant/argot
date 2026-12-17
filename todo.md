- remove `version: 1` from palette definition
- provide in-terminal color feedback
- implement demo page
- link to theme-machine during palette selection
- link to curve help/docs
- refactor deep nesting/long functions (writeScaffold.ts et al)
- make colors.io output hue with `deg` unit
- remove palette.output and semantics.output config (conflicts w/
  scaffoldDirectory) OR rework them to be relative to scaffoldDirectory and
  unsure they are followed everywhere
- `init` on existing file structure: lists what files exist, but not what files
  are out of sync with .argot.json. Feasible to show that? If nothing else,
  allow "Regenerate scaffold files" option (overwriting existing).

## Update website docs

- `npx argot init`
- `npx argot palette --add`
- `npx argot palette --remove`
- `npx argot semantics --populate <scale>`
- new `semantics` shape (`set`, `prefill`, `colorScheme`)
