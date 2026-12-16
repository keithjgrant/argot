import { select } from '@inquirer/prompts';
import { promptSeedNameAndColor } from '../../palette/promptSeed.ts';
import {
  addSeedToConfig,
  removeSeedFromConfig,
  resolvedSeedNames,
} from '../../palette/seedsConfig.ts';
import { persistPaletteConfig } from '../../palette/persistConfig.ts';
import { printPersistResult } from '../../palette/addRemove.ts';
import type { ArgotConfig } from '../../config/types.ts';

type SeedAction = 'add' | 'remove' | 'done';

async function runSeedEditor(config: ArgotConfig): Promise<void> {
  let current = config;

  for (;;) {
    const action = await select<SeedAction>({
      message: 'Seed actions',
      choices: [
        { name: 'Add a seed', value: 'add' },
        { name: 'Remove a seed', value: 'remove' },
        { name: 'Done', value: 'done' },
      ],
      default: 'add',
    });

    if (action === 'done') {
      return;
    }

    if (action === 'add') {
      const { name, color } = await promptSeedNameAndColor();
      current = addSeedToConfig(current, name, color);
    } else {
      const names = resolvedSeedNames(current);
      if (names.length === 0) {
        console.log('No seeds in config.\n');
        continue;
      }
      const name = await select({
        message: 'Remove which seed?',
        choices: names.map((seedName) => ({
          name: seedName,
          value: seedName,
        })),
      });
      current = removeSeedFromConfig(current, name);
    }

    const result = persistPaletteConfig(current);
    printPersistResult(result, false);
  }
}

export { runSeedEditor };
