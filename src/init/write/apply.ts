import fs from 'node:fs';
import path from 'node:path';
import { writeScaffold } from '../../scaffold/writeScaffold.ts';
import { getScaffoldDirectory } from '../../config/util.ts';
import { resolveConfigWriteTarget } from '../../config/resolveConfigWriteTarget.ts';
import { writeArgotConfig } from '../../config/writeArgotConfig.ts';
import { logWritten } from '../../cli/print.ts';
import { applySemanticPrefillForConfig } from '../../semantics/prefillFile.ts';
import { resolveSemanticPrefill } from '../../semantics/resolvePrefill.ts';
import type { SemanticPrefillRequest } from '../../semantics/populate.ts';
import type { ArgotConfig } from '../../config/types.ts';

interface ApplyInitOptions {
  semanticPrefill?: SemanticPrefillRequest;
}

interface ApplyInitResult {
  configPath: string;
  files: { path: string; written: boolean }[];
}

function applyInit(
  config: ArgotConfig,
  cwd: string = process.cwd(),
  { semanticPrefill }: ApplyInitOptions = {},
): ApplyInitResult {
  const target = resolveConfigWriteTarget(cwd);
  writeArgotConfig(target, config);

  const directory = getScaffoldDirectory(config);
  fs.mkdirSync(path.resolve(cwd, directory), { recursive: true });
  const scaffold = writeScaffold(directory, config);

  const prefill = resolveSemanticPrefill(config, semanticPrefill);
  if (prefill) {
    applySemanticPrefillForConfig(config, prefill, {
      createIfMissing: true,
    });
  }

  const rel = (filePath: string) =>
    path.relative(cwd, filePath) || path.basename(filePath);

  return {
    configPath: rel(target.path),
    files: scaffold.files.map((file) => ({
      path: rel(file.path),
      written: file.written,
    })),
  };
}

function printApplyResult(result: ApplyInitResult): void {
  logWritten(result.configPath);
  for (const file of result.files) {
    logWritten(file.path);
  }
  console.log('');
}

export {
  applyInit,
  printApplyResult,
  type ApplyInitResult,
  type ApplyInitOptions,
};
