import chalk from 'chalk';
import { confirm } from '@inquirer/prompts';
import { planInitWrite, formatInitPlanSummary } from '../write/plan.ts';
import { promptInitOverwrites } from '../write/overwrites.ts';
import { applyInit, printApplyResult } from '../write/apply.ts';
import { printInitSuccess } from '../write/success.ts';
import { warnMissingPrefillSeed } from '../warnMissingPrefillSeed.ts';
import type { ArgotConfig } from '../../config/types.ts';

async function finishInit(config: ArgotConfig): Promise<void> {
  const plan = planInitWrite(config, process.cwd());
  console.log('');
  console.log(chalk.dim(formatInitPlanSummary(plan)));
  console.log('');

  const proceed = await confirm({ message: 'Proceed?', default: true });
  if (!proceed) {
    return;
  }

  const cwd = process.cwd();
  const overwrites = await promptInitOverwrites(plan, cwd);
  if (overwrites.cancelled) {
    return;
  }

  warnMissingPrefillSeed(config);
  const result = applyInit(config, cwd, {
    skipPaths: overwrites.skipPaths,
    forcePaths: overwrites.forcePaths,
  });
  printApplyResult(result);
  printInitSuccess(config);
}

export { finishInit };
