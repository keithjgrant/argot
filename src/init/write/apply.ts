import fs from 'node:fs';
import path from 'node:path';
import { writeScaffold } from '../../scaffold/writeScaffold.ts';
import { getScaffoldDirectory } from '../../config/util.ts';
import { resolveConfigWriteTarget } from '../../config/resolveConfigWriteTarget.ts';
import { writeArgotConfig } from '../../config/writeArgotConfig.ts';
import { logWritten } from '../../cli/print.ts';
import { writeInitDemoHtml } from './demoHtml.ts';
import type { ArgotConfig } from '../../config/types.ts';

interface ApplyInitOptions {
  skipPaths?: ReadonlySet<string>;
  forcePaths?: ReadonlySet<string>;
}

interface ApplyInitResult {
  configPath: string;
  files: { path: string; written: boolean }[];
}

function applyInit(
  config: ArgotConfig,
  cwd: string = process.cwd(),
  { skipPaths, forcePaths }: ApplyInitOptions = {},
): ApplyInitResult {
  const target = resolveConfigWriteTarget(cwd);
  writeArgotConfig(target, config);

  const directory = getScaffoldDirectory(config);
  const scaffoldRoot = path.resolve(cwd, directory);
  fs.mkdirSync(scaffoldRoot, { recursive: true });
  const scaffold = writeScaffold(directory, config, {
    skipPaths,
    forcePaths,
    root: scaffoldRoot,
  });

  const rel = (filePath: string) =>
    path.relative(cwd, filePath) || path.basename(filePath);

  const demo = writeInitDemoHtml(config, cwd, { skipPaths, forcePaths });
  const files = [
    ...scaffold.files.map((file) => ({
      path: rel(file.path),
      written: file.written,
    })),
    { path: rel(demo.path), written: demo.written },
  ];

  return {
    configPath: rel(target.path),
    files,
  };
}

function printApplyResult(result: ApplyInitResult): void {
  logWritten(result.configPath);
  for (const file of result.files) {
    if (file.written) {
      logWritten(file.path);
    }
  }
  console.log('');
}

export {
  applyInit,
  printApplyResult,
  type ApplyInitResult,
  type ApplyInitOptions,
};
