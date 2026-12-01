import { parseArgs } from 'node:util';
import { writePalette } from './node.ts';
import type {
  ArgotConfig,
  PaletteConfig,
  PaletteDefinition,
} from '../config/types.ts';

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

  if (!config.palette) {
    config.palette = {
      seedColors: [],
    };
  }
  if (!config.scaffoldDirectory) {
    config.scaffoldDirectory = './styles';
  }

  if (values.help) {
    console.log('Usage: argot palette [output.css] [--force] [--dry-run]');
    return;
  }

  if (positionals.length === 1) {
    config.palette.output = positionals[0];
  }

  if (positionals.length > 1) {
    throw new Error('Usage: argot palette [output.css] [--force] [--dry-run]');
  }

  const split = splitPaletteConfig(config.palette);
  let output = split.output;
  if (positionals.length === 1) {
    output = positionals[0];
  } else if (!output) {
    output = config.scaffoldDirectory
      ? `${config.scaffoldDirectory}/vars-primitive.css`
      : 'styles/vars-primitive.css';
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
