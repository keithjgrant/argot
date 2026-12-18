import path from 'node:path';
import fs from 'node:fs';
import { outputPathExists, writeOutput } from '../../../lib/writeOutput.ts';
import { INIT_DEMO_HTML } from './constants.ts';
import { generateDemoHtml } from './generate.ts';
import type { ArgotConfig } from '../../../config/types.ts';

interface WriteInitDemoHtmlOptions {
  skipPaths?: ReadonlySet<string>;
  forcePaths?: ReadonlySet<string>;
  force?: boolean;
  dryRun?: boolean;
}

interface WriteInitDemoHtmlResult {
  path: string;
  written: boolean;
}

function initDemoHtmlRelativePath(): string {
  return INIT_DEMO_HTML;
}

function writeInitDemoHtml(
  config: ArgotConfig,
  cwd: string = process.cwd(),
  {
    skipPaths,
    forcePaths,
    force = false,
    dryRun = false,
  }: WriteInitDemoHtmlOptions = {},
): WriteInitDemoHtmlResult {
  const resolved = path.resolve(cwd, INIT_DEMO_HTML);
  if (pathInSet(resolved, skipPaths)) {
    return { path: resolved, written: false };
  }
  const shouldForce = force || pathInSet(resolved, forcePaths);
  if (!dryRun && outputPathExists(resolved) && !shouldForce) {
    return { path: resolved, written: false };
  }
  const result = writeOutput(resolved, generateDemoHtml(config), {
    force: shouldForce,
    dryRun,
    skipAssert: true,
    root: cwd,
  });
  return { path: result.path, written: result.written };
}

function pathInSet(resolved: string, paths?: ReadonlySet<string>): boolean {
  if (!paths?.size) {
    return false;
  }
  const canonical = realpathWhenExists(resolved);
  for (const candidate of paths) {
    if (realpathWhenExists(candidate) === canonical) {
      return true;
    }
  }
  return false;
}

function realpathWhenExists(resolved: string): string {
  try {
    return fs.realpathSync.native(resolved);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return path.resolve(resolved);
    }
    throw error;
  }
}

export {
  initDemoHtmlRelativePath,
  writeInitDemoHtml,
  type WriteInitDemoHtmlOptions,
  type WriteInitDemoHtmlResult,
};
