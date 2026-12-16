import fs from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import { confirm } from '@inquirer/prompts';
import { writeScaffold } from '../../scaffold/writeScaffold.ts';
import { writeTemplate } from '../../semantics/generate.ts';
import { getScaffoldDirectory } from '../../config/util.ts';
import { persistPaletteConfig } from '../../palette/persistConfig.ts';
import { printPersistResult } from '../../palette/addRemove.ts';
import { promptSemanticPrefill } from '../prompts/prefill.ts';
import { applySemanticPrefillForConfig } from '../../semantics/prefillFile.ts';
import { logWritten, printError } from '../../cli/print.ts';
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
  const proceed = await confirm({
    message: `Rewrite ${output} from the ${extended ? 'extended' : 'core'} template?`,
    default: false,
  });
  if (!proceed) {
    return;
  }

  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  const result = writeTemplate(output, { extended }, { force: true });
  const display =
    path.relative(process.cwd(), result.path) || path.basename(result.path);
  logWritten(display, { dryRun: !result.written });
  console.log('');
}

async function gapScaffoldMissing(config: ArgotConfig): Promise<void> {
  const directory = getScaffoldDirectory(config);
  fs.mkdirSync(path.resolve(directory), { recursive: true });
  const result = writeScaffold(directory, config, { missingOnly: true });
  let wroteAny = false;
  for (const file of result.files) {
    if (file.written) {
      logWritten(path.relative(process.cwd(), file.path) || file.path);
      wroteAny = true;
    }
  }
  if (!wroteAny) {
    console.log(chalk.dim('No missing scaffold files to write.\n'));
  } else {
    console.log('');
  }
}

async function gapPrefillSemantics(config: ArgotConfig): Promise<void> {
  const prefill = await promptSemanticPrefill(config);
  if (!prefill) {
    return;
  }

  try {
    const resolved = applySemanticPrefillForConfig(config, prefill);
    const display =
      path.relative(process.cwd(), resolved) || path.basename(resolved);
    logWritten(display);
    console.log('');
  } catch (error) {
    printError(error);
    console.log('');
  }
}

export {
  gapRegeneratePrimitives,
  gapRewriteSemantics,
  gapScaffoldMissing,
  gapPrefillSemantics,
  printInitStatus,
  runSeedEditor,
};
