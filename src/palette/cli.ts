import { parseArgs } from 'node:util';
import { writePalette } from './node.ts';
import { print, printError } from '../cli/print.ts';
import { ANSI_YELLOW } from '../cli/ansiColors.ts';
import { getScaffoldDirectory } from '../config/util.ts';
import type {
  ArgotConfig,
  PaletteConfig,
  PaletteDefinition,
} from '../config/types.ts';

const USAGE = 'Usage: argot palette [output.css] [--force] [--dry-run]\n';

function runPalette(args: string[], config: ArgotConfig = {}): void {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      force: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    print(USAGE, ANSI_YELLOW);
    return;
  }

  const normalizedConfig = {
    palette: { seedColors: [] },
    ...config,
  };

  if (positionals.length === 1) {
    normalizedConfig.palette.output = positionals[0];
  }

  if (positionals.length > 1) {
    printError('Error: too many arguments');
    print(USAGE, ANSI_YELLOW);
    process.exit(1);
  }

  const split = splitPaletteConfig(normalizedConfig.palette);
  let output = split.output;
  if (positionals.length === 1) {
    output = positionals[0];
  } else if (!output) {
    output = `${getScaffoldDirectory(config)}/vars-primitive.css`;
  }
  const result = writePalette(output, split.definition, {
    force: values.force,
    dryRun: values['dry-run'],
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

export { runPalette };
