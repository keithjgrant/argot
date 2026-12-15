import { parseArgs } from 'node:util';
import { writePalette } from './node.ts';
import { print, printError } from '../cli/print.ts';
import { ANSI_YELLOW } from '../cli/ansiColors.ts';
import { getScaffoldDirectory } from '../config/util.ts';
import { runPaletteAdd, runPaletteRemove } from './addRemove.ts';
import type {
  ArgotConfig,
  PaletteConfig,
  PaletteDefinition,
} from '../config/types.ts';

const USAGE = `Usage: argot palette [output.css] [--force] [--dry-run]
       argot palette --add [<color> | <name> <color>] [--dry-run]
       argot palette --remove [<name>] [--dry-run]
`;

async function runPalette(
  args: string[],
  config: ArgotConfig = {},
): Promise<void> {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      add: { type: 'boolean', default: false },
      remove: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    print(USAGE, ANSI_YELLOW);
    return;
  }

  if (values.add && values.remove) {
    printError('Error: cannot use --add and --remove together');
    print(USAGE, ANSI_YELLOW);
    process.exit(1);
  }

  if (values.add) {
    return await runPaletteAdd(positionals, config, {
      dryRun: values['dry-run'] === true,
    });
  }

  if (values.remove) {
    return await runPaletteRemove(positionals, config, {
      dryRun: values['dry-run'] === true,
    });
  }

  if (positionals.length > 1) {
    printError('Error: too many arguments');
    print(USAGE, ANSI_YELLOW);
    process.exit(1);
  }

  const palette: PaletteConfig = {
    seedColors: [],
    ...config.palette,
    ...(positionals[0] !== undefined ? { output: positionals[0] } : {}),
  };
  const split = splitPaletteConfig(palette);
  const output =
    split.output ?? `${getScaffoldDirectory(config)}/vars-primitive.css`;
  const result = writePalette(output, split.definition, {
    force: values.force === true,
    dryRun: values['dry-run'] === true,
  });
  console.log(`${result.written ? 'Wrote' : 'Would write'} ${result.path}`);
}

function splitPaletteConfig(palette: PaletteConfig): {
  output?: string;
  definition: PaletteDefinition;
} {
  const { output, ...definition } = palette;
  return { output, definition };
}

export { runPalette, USAGE };
