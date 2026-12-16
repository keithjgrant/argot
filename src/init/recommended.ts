import { recommendedDefaults } from './defaults.ts';
import { promptPaletteSeeds } from './seeds.ts';
import { finishInit } from './finish.ts';

async function runRecommendedInit(): Promise<void> {
  const config = recommendedDefaults();
  const seeds = await promptPaletteSeeds();
  config.palette = {
    ...config.palette,
    seedColors: seeds,
  };

  await finishInit(config);
}

export { runRecommendedInit };
