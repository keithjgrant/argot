import fs from 'node:fs/promises';
import { parseArgs } from 'node:util';
import path from 'node:path';
import { processStylesheet } from './index.ts';
import { print, printError } from '../cli/print.ts';
import { type ArgotConfig } from '../cli/getConfig.ts';
import { ANSI_YELLOW } from '../cli/ansiColors.ts';

const USAGE =
  'Usage: argot <input.css> <output.css> [--lint-config="path/to/config.js"]';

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

  if (positionals.length === 2) {
    config.cssSource = positionals[0];
    config.cssDest = positionals[1];
  }

  if (!config.cssSource || !config.cssDest) {
    printError(`Error: cssSource and cssDest must both be provided`);
    print(USAGE, ANSI_YELLOW);
    return;
  }
  if (values.help) {
    print(USAGE, ANSI_YELLOW);
    return;
  }
  if (values['lint-config']) {
    config.lintConfig = values['lint-config'];
  }

  // TODO: resolve path relative to config file if not from positionals
  const source = path.resolve(process.cwd(), config.cssSource);
  const dest = path.resolve(process.cwd(), config.cssDest);
  await fs.mkdir(path.dirname(dest), { recursive: true });

  return await processStylesheet(source, dest, config);
}
