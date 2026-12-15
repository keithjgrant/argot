import { select } from '@inquirer/prompts';
import { print, printError } from '../cli/print.ts';
import { ANSI_YELLOW } from '../cli/ansiColors.ts';
import { PALETTE_MUTATE_NON_TTY_MESSAGE } from './messages.ts';
import { promptSeedNameAndColor } from './promptSeed.ts';
import { resolveAddSeedFromPositionals } from './resolveAddSeed.ts';
import {
  addSeedToConfig,
  removeSeedFromConfig,
  resolvedSeedNames,
} from './seedsConfig.ts';
import { persistPaletteConfig } from './persistConfig.ts';
import type { ArgotConfig } from '../config/types.ts';

const ADD_USAGE =
  'Usage: argot palette --add [<color> | <name> <color>] [--dry-run]\n';
const REMOVE_USAGE = 'Usage: argot palette --remove [<name>] [--dry-run]\n';

async function runPaletteAdd(
  positionals: string[],
  config: ArgotConfig,
  { dryRun = false }: { dryRun?: boolean } = {},
): Promise<void> {
  let name: string;
  let color: string;

  if (positionals.length === 0) {
    if (!process.stdin.isTTY) {
      print(PALETTE_MUTATE_NON_TTY_MESSAGE, ANSI_YELLOW);
      process.exit(1);
    }
    ({ name, color } = await promptSeedNameAndColor());
  } else {
    try {
      ({ name, color } = resolveAddSeedFromPositionals(positionals));
    } catch (error) {
      printError(
        error instanceof Error
          ? `Error: ${error.message}`
          : 'Error: invalid --add arguments',
      );
      print(ADD_USAGE, ANSI_YELLOW);
      process.exit(1);
    }
  }

  const next = addSeedToConfig(config, name, color);
  const result = persistPaletteConfig(next, { dryRun });
  printPersistResult(result, dryRun);
}

async function runPaletteRemove(
  positionals: string[],
  config: ArgotConfig,
  { dryRun = false }: { dryRun?: boolean } = {},
): Promise<void> {
  let name: string;

  if (positionals.length === 1) {
    name = positionals[0];
  } else if (positionals.length === 0) {
    if (!process.stdin.isTTY) {
      print(PALETTE_MUTATE_NON_TTY_MESSAGE, ANSI_YELLOW);
      process.exit(1);
    }
    const names = resolvedSeedNames(config);
    if (names.length === 0) {
      printError('No palette seeds in config to remove');
      process.exit(1);
    }
    name = await select({
      message: 'Remove which seed?',
      choices: names.map((seedName) => ({
        name: seedName,
        value: seedName,
      })),
    });
  } else {
    printError('Error: expected a single <name> for --remove');
    print(REMOVE_USAGE, ANSI_YELLOW);
    process.exit(1);
  }

  const next = removeSeedFromConfig(config, name);
  const result = persistPaletteConfig(next, { dryRun });
  printPersistResult(result, dryRun);
}

function printPersistResult(
  result: ReturnType<typeof persistPaletteConfig>,
  dryRun: boolean,
): void {
  const verb = dryRun ? 'Would write' : 'Wrote';
  console.log(`${verb} ${result.configPath} (seedColors)`);
  console.log(`${verb} ${result.palettePath}`);
}

export { runPaletteAdd, runPaletteRemove, ADD_USAGE, REMOVE_USAGE };
