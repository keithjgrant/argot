import { recommendedDefaults } from '../defaults.ts';
import { promptProjectPaths } from '../prompts/paths.ts';
import { promptPaletteSeeds } from '../prompts/seeds.ts';
import { promptPaletteOptions } from '../prompts/paletteOptions.ts';
import { promptSemanticsSet } from '../prompts/semantics.ts';
import { promptSemanticPrefill } from '../prompts/prefill.ts';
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

  const semanticPrefill = await promptSemanticPrefill(config);
  await finishInit(config, { semanticPrefill });
}

export { runCustomizeInit };
