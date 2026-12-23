import { select } from '@inquirer/prompts';
import { logUsage } from '../cli/print.ts';
import { INIT_NON_TTY_MESSAGE } from './messages.ts';
import { runRecommendedInit } from './flows/recommended.ts';
import { runCustomizeInit } from './flows/customize.ts';
import { runGapMenu } from './gap/menu.ts';
import type { ArgotConfig } from '../config/types.ts';

type EntryChoice = 'recommended' | 'customize' | 'cancel';

async function runInit(config: ArgotConfig | undefined): Promise<void> {
  if (!process.stdin.isTTY) {
    logUsage(INIT_NON_TTY_MESSAGE);
    process.exit(1);
  }

  if (config !== undefined) {
    await runGapMenu(config);
    return;
  }

  await runEntry();
}

async function runEntry(): Promise<void> {
  const choice = await select<EntryChoice>({
    message: 'Argot: initialize a CSS workspace',
    choices: [
      {
        name: 'Use recommended defaults',
        value: 'recommended',
        description:
          'Core semantic tokens, default paths; still prompts for palette seeds',
      },
      {
        name: 'Customize setup',
        value: 'customize',
        description:
          'Customize all paths, palette options, semantic tokens set, and palette seeds',
      },
      { name: 'Cancel', value: 'cancel' },
    ],
    default: 'recommended',
  });

  if (choice === 'cancel') {
    return;
  }

  if (choice === 'customize') {
    await runCustomizeInit();
    return;
  }

  await runRecommendedInit();
}

export { runInit };
