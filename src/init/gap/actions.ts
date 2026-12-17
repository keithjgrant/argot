import fs from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import { confirm } from '@inquirer/prompts';
import { writeScaffold } from '../../scaffold/writeScaffold.ts';
import { getScaffoldDirectory } from '../../config/util.ts';
import { persistPaletteConfig } from '../../palette/persistConfig.ts';
import { printPersistResult } from '../../palette/addRemove.ts';
import { semanticPrefillRequest } from '../../semantics/resolvePrefill.ts';
import { writeSemanticsTemplate } from '../../semantics/writeSemanticsTemplate.ts';
import { logWritten } from '../../cli/print.ts';
import { warnMissingPrefillSeed } from '../warnMissingPrefillSeed.ts';
import { writeInitDemoHtml } from '../write/demoHtml.ts';
import { printInitStatus } from './status.ts';
import { runSeedEditor } from './editSeeds.ts';
import type { ArgotConfig } from '../../config/types.ts';

async function gapRegeneratePrimitives(config: ArgotConfig): Promise<void> {
  const result = persistPaletteConfig(config);
  printPersistResult(result, false);
}

async function gapRewriteSemantics(config: ArgotConfig): Promise<void> {
  const output = path.join(getScaffoldDirectory(config), 'vars-semantic.css');
  const extended = config.semantics?.set === 'extended';
  const prefill = semanticPrefillRequest(config);
  const prefillNote = prefill
    ? `prefill from "${prefill.scale}"`
    : 'no prefill';
  const proceed = await confirm({
    message: `Rewrite '${output}' (${extended ? 'extended' : 'core'} tokens; ${prefillNote})?`,
    default: false,
  });
  if (!proceed) {
    return;
  }

  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  warnMissingPrefillSeed(config);
  const result = writeSemanticsTemplate(config, {
    outPath: output,
    force: true,
  });
  const display =
    path.relative(process.cwd(), result.path) || path.basename(result.path);
  logWritten(display, { dryRun: !result.written });
  console.log('');
}

async function gapScaffoldMissing(config: ArgotConfig): Promise<void> {
  const directory = getScaffoldDirectory(config);
  fs.mkdirSync(path.resolve(directory), { recursive: true });
  warnMissingPrefillSeed(config);
  const cwd = process.cwd();
  const result = writeScaffold(directory, config, { missingOnly: true });
  let wroteAny = false;
  for (const file of result.files) {
    if (file.written) {
      logWritten(path.relative(cwd, file.path) || file.path);
      wroteAny = true;
    }
  }
  const demo = writeInitDemoHtml(config, cwd);
  if (demo.written) {
    logWritten(path.relative(cwd, demo.path) || demo.path);
    wroteAny = true;
  }
  if (!wroteAny) {
    console.log(chalk.dim('No missing scaffold files to write.\n'));
  } else {
    console.log('');
  }
}

export {
  gapRegeneratePrimitives,
  gapRewriteSemantics,
  gapScaffoldMissing,
  printInitStatus,
  runSeedEditor,
};
