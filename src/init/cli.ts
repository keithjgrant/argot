import { select } from '@inquirer/prompts';
import chalk from 'chalk';
import { print } from '../cli/print.ts';
import { ANSI_YELLOW } from '../cli/ansiColors.ts';
import { INIT_NON_TTY_MESSAGE } from './messages.ts';
import { runRecommendedInit } from './recommended.ts';
import { runGapMenu } from './gapMenu.ts';
import type { ArgotConfig } from '../config/types.ts';

type EntryChoice = 'recommended' | 'customize' | 'cancel';

async function runInit(config: ArgotConfig | undefined): Promise<void> {
  if (!process.stdin.isTTY) {
    print(INIT_NON_TTY_MESSAGE, ANSI_YELLOW);
    process.exit(1);
  }

  if (config !== undefined) {
    await runGapMenu();
    return;
  }

  await runEntry();
}

async function runEntry(): Promise<void> {
  const choice = await select<EntryChoice>({
    message: 'Get started with Argot?',
    choices: [
      {
        name: 'Use recommended defaults',
        value: 'recommended',
        description:
          'Core semantics, default paths; still prompts for palette seeds',
      },
      { name: 'Customize setup', value: 'customize' },
      { name: 'Cancel', value: 'cancel' },
    ],
    default: 'recommended',
  });

  if (choice === 'cancel') {
    return;
  }

  if (choice === 'customize') {
    print(chalk.yellow('Customize setup — not implemented yet.'), ANSI_YELLOW);
    return;
  }

  await runRecommendedInit();
}

export { runInit };
