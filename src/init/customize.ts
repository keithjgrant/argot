import { recommendedDefaults } from './defaults.ts';
import { promptProjectPaths } from './paths.ts';
import { promptPaletteSeeds } from './seeds.ts';
import { promptPaletteOptions } from './paletteOptions.ts';
import { promptSemanticsSet } from './semanticsPrompt.ts';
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

  await finishInit(config);
}

export { runCustomizeInit };
