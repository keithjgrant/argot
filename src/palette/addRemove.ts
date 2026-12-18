import { select } from '@inquirer/prompts';
import { logUsage, logWritten, printError } from '../cli/print.ts';
import { PALETTE_MUTATE_NON_TTY_MESSAGE } from './messages.ts';
import { promptSeedNameAndColor } from './promptSeed.ts';
import { resolveAddSeedFromPositionals } from './resolveAddSeed.ts';
import { formatSeedLabel } from './formatColorSwatch.ts';
import {
  addSeedToConfig,
  removeSeedFromConfig,
  resolvedSeedsWithColors,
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
      logUsage(PALETTE_MUTATE_NON_TTY_MESSAGE);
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
      logUsage(ADD_USAGE);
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
      logUsage(PALETTE_MUTATE_NON_TTY_MESSAGE);
      process.exit(1);
    }
    const seeds = resolvedSeedsWithColors(config);
    if (seeds.length === 0) {
      printError('No palette seeds in config to remove');
      process.exit(1);
    }
    name = await select({
      message: 'Remove which seed?',
      choices: seeds.map((seed) => ({
        name: formatSeedLabel(seed.name, seed.color),
        value: seed.name,
      })),
    });
  } else {
    printError('Error: expected a single <name> for --remove');
    logUsage(REMOVE_USAGE);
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
  logWritten(`${result.configPath} (seedColors)`, { dryRun });
  logWritten(result.palettePath, { dryRun });
  console.log('');
}

export {
  runPaletteAdd,
  runPaletteRemove,
  printPersistResult,
  ADD_USAGE,
  REMOVE_USAGE,
};
