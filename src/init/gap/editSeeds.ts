import { select } from '@inquirer/prompts';
import chalk from 'chalk';
import { promptSeedsToAdd } from '../prompts/seeds.ts';
import { formatSeedLabel } from '../../palette/formatColorSwatch.ts';
import {
  addSeedToConfig,
  removeSeedFromConfig,
  resolvedSeedsWithColors,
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
      const seeds = resolvedSeedsWithColors(current);
      if (seeds.length === 0) {
        console.log(chalk.yellow('No seeds in config.\n'));
        continue;
      }
      const name = await select({
        message: 'Remove which seed?',
        choices: seeds.map((seed) => ({
          name: formatSeedLabel(seed.name, seed.color),
          value: seed.name,
        })),
      });
      current = removeSeedFromConfig(current, name);
    }

    const result = persistPaletteConfig(current);
    printPersistResult(result, false);
  }
}

export { runSeedEditor };
