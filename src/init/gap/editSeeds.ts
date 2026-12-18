import { select } from '@inquirer/prompts';
import chalk from 'chalk';
import { promptSeedsToAdd } from '../prompts/seeds.ts';
import { promptRemoveSeedName } from '../../palette/promptSeed.ts';
import {
  addSeedToConfig,
  removeSeedFromConfig,
} from '../../palette/seedsConfig.ts';
import { persistPaletteConfig } from '../../palette/persistConfig.ts';
import { printPersistResult } from '../../palette/addRemove.ts';
import { formatPaletteSeedsLine } from './status.ts';
import type { ArgotConfig } from '../../config/types.ts';

type SeedAction = 'add' | 'remove' | 'done';

async function runSeedEditor(config: ArgotConfig): Promise<ArgotConfig> {
  let current = config;

  for (;;) {
    console.log(formatPaletteSeedsLine(current));
    console.log('');

    const action = await select<SeedAction>({
      message: 'Editing color seeds',
      choices: [
        { name: 'Add a seed', value: 'add' },
        { name: 'Remove a seed', value: 'remove' },
        { name: 'Done', value: 'done' },
      ],
      default: 'add',
    });

    if (action === 'done') {
      return current;
    }

    if (action === 'add') {
      const existing = current.palette?.seedColors ?? [];
      const additions = await promptSeedsToAdd([...existing]);
      for (const seed of additions) {
        const name = typeof seed === 'string' ? undefined : seed.name;
        const color = typeof seed === 'string' ? seed : seed.color;
        if (!name) {
          continue;
        }
        current = addSeedToConfig(current, name, color);
      }
    } else {
      const name = await promptRemoveSeedName(current);
      if (name === undefined) {
        console.log(chalk.yellow('No seeds in config.\n'));
        continue;
      }
      current = removeSeedFromConfig(current, name);
    }

    // Persist after each change so gap-menu edits update config + primitives immediately.
    const result = persistPaletteConfig(current);
    printPersistResult(result, false);
  }
}

export { runSeedEditor };
