import { recommendedDefaults } from '../defaults.ts';
import { promptPaletteSeeds } from '../prompts/seeds.ts';
import { resolveInitSemanticPrefill } from '../prompts/prefill.ts';
import { finishInit } from './finish.ts';

async function runRecommendedInit(): Promise<void> {
  const config = recommendedDefaults();
  const seeds = await promptPaletteSeeds();
  config.palette = {
    ...config.palette,
    seedColors: seeds,
  };

  const resolved = await resolveInitSemanticPrefill(config);
  await finishInit(resolved.config, {
    semanticPrefill: resolved.semanticPrefill,
  });
}

export { runRecommendedInit };
