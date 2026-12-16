import { select } from '@inquirer/prompts';
import chalk from 'chalk';
import { getConfig } from '../../config/getConfig.ts';
import { resolvedSeedNames } from '../../palette/seedsConfig.ts';
import {
  gapPrefillSemantics,
  gapRegeneratePrimitives,
  gapRewriteSemantics,
  gapScaffoldMissing,
  printInitStatus,
  runSeedEditor,
} from './actions.ts';
import type { ArgotConfig } from '../../config/types.ts';

type GapChoice =
  | 'seeds'
  | 'primitives'
  | 'semantics'
  | 'prefill'
  | 'scaffold'
  | 'status'
  | 'quit';

function gapMenuChoices(config: ArgotConfig) {
  const choices: { name: string; value: GapChoice }[] = [
    { name: 'Add or edit palette seeds', value: 'seeds' },
    { name: 'Regenerate primitives', value: 'primitives' },
    { name: 'Rewrite semantic template', value: 'semantics' },
  ];

  if (resolvedSeedNames(config).length > 0) {
    choices.push({
      name: 'Prefill empty semantic color tokens',
      value: 'prefill',
    });
  }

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
      message: 'This project already has Argot config / styles.',
      choices: gapMenuChoices(config),
      default: 'seeds',
    });

    if (choice === 'quit') {
      return;
    }

    try {
      switch (choice) {
        case 'seeds':
          await runSeedEditor(config);
          config = (await getConfig()) ?? config;
          break;
        case 'primitives':
          await gapRegeneratePrimitives(config);
          break;
        case 'semantics':
          await gapRewriteSemantics(config);
          break;
        case 'prefill':
          await gapPrefillSemantics(config);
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
