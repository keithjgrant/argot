import { recommendedDefaults } from './defaults.ts';
import { promptProjectPaths } from './paths.ts';
import { promptPaletteSeeds } from './seeds.ts';
import { promptPaletteOptions } from './paletteOptions.ts';
import { promptSemanticsSet } from './semanticsPrompt.ts';
import { promptSemanticPrefill } from './prefillPrompt.ts';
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
