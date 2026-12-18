import path from 'node:path';
import { parseArgs } from 'node:util';
import { writeScaffold } from './writeScaffold.ts';
import { logUsage, logWritten } from '../cli/print.ts';
import { getScaffoldDirectory } from '../config/util.ts';
import { writeInitDemoHtml } from '../init/write/demoHtml.ts';
import type { ArgotConfig } from '../config/types.ts';

const USAGE =
  'Usage: argot scaffold [--directory "./path/to/directory"] [--force] [--dry-run]\n';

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
    logUsage(USAGE);
    return;
  }

  const dryRun = values['dry-run'] === true;
  const force = values.force === true;
  const cwd = process.cwd();
  const result = writeScaffold(directory, config, {
    force,
    dryRun,
  });
  for (const { path: filePath, written } of result.files) {
    logWritten(filePath, { dryRun: dryRun || !written });
  }
  const demo = writeInitDemoHtml(config, cwd, { force, dryRun });
  const demoDisplay = path.relative(cwd, demo.path) || path.basename(demo.path);
  logWritten(demoDisplay, { dryRun: dryRun || !demo.written });
  console.log('');
}

export { runScaffold };
