import { parseArgs } from 'node:util';
import { writeTemplate } from './generate.ts';
import { logDim, logUsage, logWritten, printError } from '../cli/print.ts';
import { getScaffoldDirectory } from '../config/util.ts';
import { parseColorMode } from './populate.ts';
import { writePopulatedSemantics } from './prefillFile.ts';
import { semanticsTokenOptions } from './semanticsOptions.ts';
import type { ArgotConfig } from '../config/types.ts';

const USAGE = `Usage: argot semantics [output.css] [--extended] [--force] [--dry-run]
       argot semantics [output.css] --populate <scale> [--color-mode light|dark|both] [--force]
`;

function runSemantics(args: string[], config: ArgotConfig = {}): void {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      force: { type: 'boolean', default: false },
      extended: { type: 'boolean', default: false },
      'dry-run': { type: 'boolean', default: false },
      populate: { type: 'string' },
      'color-mode': { type: 'string', default: 'both' },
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

  if (values.populate) {
    const mode = parseColorMode(values['color-mode']);
    if (!mode) {
      printError('Error: --color-mode must be light, dark, or both');
      logUsage(USAGE);
      process.exit(1);
    }

    const dryRun = values['dry-run'] === true;
    const result = writePopulatedSemantics(
      output,
      config,
      { scale: values.populate, mode },
      {
        force: values.force === true,
        dryRun,
      },
    );
    if (result.unchanged) {
      logDim(
        `No changes to ${result.path}; existing semantic color values kept. Use --force to replace.`,
      );
      return;
    }
    logWritten(result.path, { dryRun: dryRun || !result.written });
    return;
  }

  const tokenOptions = {
    ...semanticsTokenOptions(config),
    extended,
  };
  const result = writeTemplate(output, tokenOptions, {
    force: values.force === true,
    dryRun: values['dry-run'] === true,
  });
  logWritten(result.path, { dryRun: !result.written });
}

export { runSemantics };
