import { parseArgs } from 'node:util';
import { buildScaffold as writeScaffold } from './writeScaffold.ts';
import { print } from '../cli/print.ts';
import { ANSI_BLUE, ANSI_YELLOW } from '../cli/ansiColors.ts';
import { getScaffoldDirectory } from '../config/util.ts';
import type { ArgotConfig } from '../config/types.ts';

const USAGE =
  'Usage: argot scaffold [--directory "./path/to/directory"] [--force] [--dry-run]';

function runScaffold(args: string[], config: ArgotConfig = {}): void {
  const { values } = parseArgs({
    args,
    options: {
      directory: { type: 'string' },
      force: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });

  const directory = values.directory || getScaffoldDirectory(config);

  if (values.help || !directory) {
    print(USAGE, ANSI_YELLOW);
    return;
  }

  const result = writeScaffold(directory, config, {
    force: values.force,
    dryRun: values['dry-run'],
  });
  for (const { path: filePath, written } of result.files) {
    print(`${written ? 'Wrote' : 'Would write'} ${filePath}`, ANSI_BLUE);
  }
  print('');
}

export { runScaffold };
