import { parseArgs } from 'node:util';
import { writeTemplate } from './generate.ts';
import { logUsage, logWritten, printError } from '../cli/print.ts';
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
    logUsage(USAGE);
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
    logUsage(USAGE);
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
  logWritten(result.path, { dryRun: !result.written });
}

export { runSemantics };
