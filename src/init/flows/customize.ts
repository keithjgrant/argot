import { recommendedDefaults } from '../defaults.ts';
import { promptProjectPaths } from '../prompts/paths.ts';
import { promptPaletteSeeds } from '../prompts/seeds.ts';
import { promptPaletteOptions } from '../prompts/paletteOptions.ts';
import { promptSemanticsSet } from '../prompts/semantics.ts';
import { resolveInitSemanticPrefill } from '../prompts/prefill.ts';
import { finishInit } from './finish.ts';

async function runCustomizeInit(): Promise<void> {
  let config = recommendedDefaults();
  config = await promptProjectPaths(config);

  const seeds = await promptPaletteSeeds();
  const palette = await promptPaletteOptions({
    ...config.palette,
    seedColors: seeds,
  });
  config = { ...config, palette };

  config = await promptSemanticsSet(config);

  const resolved = await resolveInitSemanticPrefill(config);
  await finishInit(resolved.config, { semanticPrefill: resolved.semanticPrefill });
}

export { runCustomizeInit };
