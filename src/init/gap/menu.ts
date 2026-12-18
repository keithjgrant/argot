import { select } from '@inquirer/prompts';
import chalk from 'chalk';
import {
  gapRegeneratePrimitives,
  gapRewriteSemantics,
  gapScaffoldMissing,
  printInitStatus,
  runSeedEditor,
} from './actions.ts';
import { resolvedSeedsWithColors } from '../../palette/seedsConfig.ts';
import type { ArgotConfig } from '../../config/types.ts';

type GapChoice =
  'seeds' | 'primitives' | 'semantics' | 'scaffold' | 'status' | 'quit';

type Choice = {
  name: string;
  value: GapChoice;
  description?: string;
  disabled?: boolean | string;
};

function gapMenuChoices(config: ArgotConfig) {
  const hasSeeds = resolvedSeedsWithColors(config).length > 0;

  const choices: Choice[] = [
    {
      name: 'Add or edit palette seed colors',
      value: 'seeds',
      description: 'Add one or more colors to the color palette',
    },
    {
      name: 'Regenerate color primitives CSS',
      value: 'primitives',
      description:
        'Generate color palette CSS from current seed colors (16 shades for each).',
      disabled: hasSeeds ? false : 'Add palette seeds first',
    },
    {
      name: 'Rewrite semantic CSS',
      value: 'semantics',
      description:
        'Regenerate a CSS file with semantic custom properties (prefills when semantics.prefill names a seed).',
    },
  ];

  choices.push(
    { name: 'Scaffold missing files only', value: 'scaffold' },
    { name: 'Show status / what exists', value: 'status' },
    { name: 'Quit', value: 'quit' },
  );

  return choices;
}

async function runGapMenu(initial: ArgotConfig): Promise<void> {
  let config = initial;

  for (;;) {
    const choice = await select<GapChoice>({
      message: chalk.yellow('This project already has Argot config'),
      choices: gapMenuChoices(config),
      default: 'seeds',
    });

    if (choice === 'quit') {
      return;
    }

    try {
      switch (choice) {
        case 'seeds':
          config = await runSeedEditor(config);
          break;
        case 'primitives':
          await gapRegeneratePrimitives(config);
          break;
        case 'semantics':
          await gapRewriteSemantics(config);
          break;
        case 'scaffold':
          await gapScaffoldMissing(config);
          break;
        case 'status':
          printInitStatus(config);
          break;
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.log(chalk.red(`${message}\n`));
    }
  }
}

export { runGapMenu, gapMenuChoices };
