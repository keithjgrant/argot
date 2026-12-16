import { recommendedDefaults } from '../defaults.ts';
import { promptPaletteSeeds } from '../prompts/seeds.ts';
import { promptSemanticPrefill } from '../prompts/prefill.ts';
import { finishInit } from './finish.ts';

async function runRecommendedInit(): Promise<void> {
  const config = recommendedDefaults();
  const seeds = await promptPaletteSeeds();
  config.palette = {
    ...config.palette,
    seedColors: seeds,
  };

  const semanticPrefill = await promptSemanticPrefill(config);
  await finishInit(config, { semanticPrefill });
}

export { runRecommendedInit };
