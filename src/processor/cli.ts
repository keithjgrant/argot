import fs from 'node:fs/promises';
import { parseArgs } from 'node:util';
import path from 'node:path';
import { processStylesheet } from './index.ts';
import { print, printError } from '../cli/print.ts';
import { type ArgotConfig } from '../config/types.ts';
import { ANSI_YELLOW } from '../cli/ansiColors.ts';

const USAGE =
  'Usage: argot <input.css> <output.css> [--lint-config="path/to/config.js"]\n';

export async function runProcessor(args: string[], config: ArgotConfig = {}) {
  // TODO: helper for parseArgs. catches TypeError and prints help string
  const { positionals, values } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      'lint-config': { type: 'string', short: 'c' },
      help: { type: 'boolean', short: 'h', default: false },
      verbose: { type: 'boolean' },
    },
  });

  if (!config.processor) {
    config.processor = {};
  }

  if (positionals.length === 2) {
    config.processor.source = positionals[0];
    config.processor.destination = positionals[1];
  }

  if (!config.processor.source || !config.processor.destination) {
    printError(`Error: cssSource and cssDest must both be provided`);
    print(USAGE, ANSI_YELLOW);
    return;
  }
  if (values.help) {
    print(USAGE, ANSI_YELLOW);
    return;
  }
  if (values['lint-config']) {
    config.processor.lintConfig = values['lint-config'];
  }

  // TODO: resolve path relative to config file if not from positionals
  const source = path.resolve(process.cwd(), config.processor.source);
  const dest = path.resolve(process.cwd(), config.processor.destination);
  await fs.mkdir(path.dirname(dest), { recursive: true });

  return await processStylesheet(source, dest, config);
}
