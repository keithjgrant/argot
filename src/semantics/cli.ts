import { parseArgs } from 'node:util';
import { writeTemplate } from './generate.ts';
import { print, printError } from '../cli/print.ts';
import { ANSI_YELLOW } from '../cli/ansiColors.ts';
import { getScaffoldDirectory } from '../config/util.ts';
import type { ArgotConfig } from '../config/types.ts';

const USAGE =
  'Usage: argot semantics [output.css] [--extended] [--force] [--dry-run]\n';

function runSemantics(args: string[], config: ArgotConfig = {}): void {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      force: { type: 'boolean', default: false },
      extended: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  if (values.help) {
    print(USAGE, ANSI_YELLOW);
    return;
  }

  let extended = false;
  if (config.semantics?.set === 'extended') {
    extended = true;
  }

  if (values.extended) {
    extended = true;
  }

  if (positionals.length > 1) {
    printError('Error: too many arguments');
    print(USAGE, ANSI_YELLOW);
    process.exit(1);
  }

  const output =
    positionals[0] ??
    config.semantics?.output ??
    `${getScaffoldDirectory(config)}/vars-semantic.css`;

  const result = writeTemplate(
    output,
    { extended },
    { force: values.force, dryRun: values['dry-run'] },
  );
  print(`${result.written ? 'Wrote' : 'Would write'} ${result.path}`);
}

export { runSemantics };
