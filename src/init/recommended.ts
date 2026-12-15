import chalk from 'chalk';
import { confirm } from '@inquirer/prompts';
import { recommendedDefaults } from './defaults.ts';
import { promptPaletteSeeds } from './seeds.ts';
import { planInitWrite, formatInitPlanSummary } from './plan.ts';
import { applyInit, printApplyResult } from './apply.ts';
import { printInitSuccess } from './success.ts';

async function runRecommendedInit(): Promise<void> {
  const config = recommendedDefaults();
  const seeds = await promptPaletteSeeds();
  config.palette = {
    ...config.palette,
    seedColors: seeds,
  };

  const plan = planInitWrite(config);
  console.log('');
  console.log(chalk.dim(formatInitPlanSummary(plan)));
  console.log('');

  const proceed = await confirm({ message: 'Proceed?', default: true });
  if (!proceed) {
    return;
  }

  try {
    const result = applyInit(config);
    printApplyResult(result);
    printInitSuccess(config);
  } catch (error) {
    if (error instanceof Error && error.message.includes('already exists')) {
      console.log(chalk.yellow(`${error.message}\n`));
      console.log(
        chalk.dim(
          'Overwrite prompts are not implemented yet — remove conflicting files or use argot scaffold --force.',
        ),
      );
      return;
    }
    throw error;
  }
}

export { runRecommendedInit };
