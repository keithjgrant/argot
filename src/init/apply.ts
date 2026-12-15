import fs from 'node:fs';
import path from 'node:path';
import { writeScaffold } from '../scaffold/writeScaffold.ts';
import { getScaffoldDirectory } from '../config/util.ts';
import { resolveConfigWriteTarget } from '../config/resolveConfigWriteTarget.ts';
import { writeArgotConfig } from '../config/writeArgotConfig.ts';
import { print } from '../cli/print.ts';
import { ANSI_BLUE } from '../cli/ansiColors.ts';
import type { ArgotConfig } from '../config/types.ts';

interface ApplyInitResult {
  configPath: string;
  files: { path: string; written: boolean }[];
}

function applyInit(
  config: ArgotConfig,
  cwd: string = process.cwd(),
): ApplyInitResult {
  const target = resolveConfigWriteTarget(cwd);
  writeArgotConfig(target, config);

  const directory = getScaffoldDirectory(config);
  fs.mkdirSync(path.resolve(cwd, directory), { recursive: true });
  const scaffold = writeScaffold(directory, config);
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
  print(`Wrote ${result.configPath}`, ANSI_BLUE);
  for (const file of result.files) {
    print(`Wrote ${file.path}`, ANSI_BLUE);
  }
  print('');
}

export { applyInit, printApplyResult, type ApplyInitResult };
