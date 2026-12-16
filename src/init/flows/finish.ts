import chalk from 'chalk';
import { confirm } from '@inquirer/prompts';
import { planInitWrite, formatInitPlanSummary } from '../write/plan.ts';
import { applyInit, printApplyResult } from '../write/apply.ts';
import { printInitSuccess } from '../write/success.ts';
import { warnMissingPrefillSeed } from '../warnMissingPrefillSeed.ts';
import type { SemanticPrefillRequest } from '../../semantics/populate.ts';
import type { ArgotConfig } from '../../config/types.ts';

interface FinishInitOptions {
  semanticPrefill?: SemanticPrefillRequest;
}

async function finishInit(
  config: ArgotConfig,
  { semanticPrefill }: FinishInitOptions = {},
): Promise<void> {
  const plan = planInitWrite(config, process.cwd(), semanticPrefill);
  console.log('');
  console.log(chalk.dim(formatInitPlanSummary(plan)));
  console.log('');

  const proceed = await confirm({ message: 'Proceed?', default: true });
  if (!proceed) {
    return;
  }

  try {
    warnMissingPrefillSeed(config);
    const result = applyInit(config, process.cwd(), { semanticPrefill });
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

export { finishInit };
