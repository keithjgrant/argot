import fs from 'node:fs';
import path from 'node:path';
import {
  assertWritableOutputFile,
  outputPathExists,
  writeOutput,
} from '../lib/writeOutput.ts';
import type {
  AssertWritableOptions,
  ExistsMessageGetter,
  WriteOutputOptions,
} from '../lib/writeOutput.ts';
import { templates } from './templates.ts';
import { scaffoldOutputRelativePaths } from './scaffoldOutputPaths.ts';
import { writePalette } from '../palette/node.ts';
import { paletteDefinitionFromConfig } from '../palette/seedsConfig.ts';
import { writeSemanticsTemplate } from '../semantics/writeSemanticsTemplate.ts';
import type { ArgotConfig } from '../config/types.ts';

export interface WriteScaffoldOptions extends WriteOutputOptions {
  /** Write only paths that do not exist yet (skip existing files). */
  missingOnly?: boolean;
  /** Existing absolute paths to leave unchanged (no error). */
  skipPaths?: ReadonlySet<string>;
  /** Existing absolute paths to replace. */
  forcePaths?: ReadonlySet<string>;
}

export interface WriteScaffoldFileResult {
  path: string;
  written: boolean;
}

export interface WriteScaffoldResult {
  files: WriteScaffoldFileResult[];
}

type FileDisposition = 'write' | 'skip' | 'error';

interface ScaffoldWriteContext {
  config: ArgotConfig;
  options: WriteScaffoldOptions;
  writeOpts: WriteOutputOptions & { skipAssert: true };
  assertBase: Pick<AssertWritableOptions, 'root'> & {
    getExistsMessage: ExistsMessageGetter;
  };
}

interface ScaffoldTarget {
  resolved: string;
  write: (fileForce: boolean) => WriteScaffoldFileResult;
}

type ScaffoldTargetAction =
  | { kind: 'omit' }
  | { kind: 'skip' }
  | { kind: 'write'; force: boolean }
  | { kind: 'conflict' };

function writeScaffold(
  directory: string,
  config: ArgotConfig = {},
  options: WriteScaffoldOptions = {},
): WriteScaffoldResult {
  const ctx = createScaffoldWriteContext(directory, config, options);
  const targets = listScaffoldTargets(ctx);
  assertScaffoldTargets(ctx, targets);
  return { files: writeScaffoldTargets(ctx, targets) };
}

function createScaffoldWriteContext(
  directory: string,
  config: ArgotConfig,
  {
    force = false,
    dryRun = false,
    missingOnly = false,
    skipPaths,
    forcePaths,
    root: rootOption,
  }: WriteScaffoldOptions,
): ScaffoldWriteContext {
  const root = path.resolve(rootOption ?? directory);
  return {
    config,
    options: {
      force,
      dryRun,
      missingOnly,
      skipPaths,
      forcePaths,
      root,
    },
    writeOpts: { force, dryRun, skipAssert: true, root },
    assertBase: { root, getExistsMessage: getScaffoldExistsMessage },
  };
}

const templateContentsByFile = new Map(
  templates.map((template) => [template.file, template.contents] as const),
);

function listScaffoldTargets(ctx: ScaffoldWriteContext): ScaffoldTarget[] {
  const { config, options, writeOpts } = ctx;
  const root = options.root ?? process.cwd();

  return scaffoldOutputRelativePaths().map((file) => {
    const resolved = path.resolve(root, file);
    const staticContents = templateContentsByFile.get(file);

    if (staticContents !== undefined) {
      return {
        resolved,
        write: (fileForce: boolean) => {
          const result = writeOutput(resolved, staticContents, {
            ...writeOpts,
            force: fileForce,
          });
          return { path: result.path, written: result.written };
        },
      };
    }

    if (file === 'vars-primitive.css') {
      return {
        resolved,
        write: (fileForce: boolean) => {
          const paletteResult = writePalette(
            resolved,
            paletteDefinitionFromConfig(config),
            { ...writeOpts, force: fileForce },
          );
          return { path: paletteResult.path, written: paletteResult.written };
        },
      };
    }

    if (file === 'vars-semantic.css') {
      return {
        resolved,
        write: (fileForce: boolean) => {
          const semanticsResult = writeSemanticsTemplate(config, {
            ...writeOpts,
            outPath: resolved,
            force: fileForce,
          });
          return {
            path: semanticsResult.path,
            written: semanticsResult.written,
          };
        },
      };
    }

    throw new Error(`Unknown scaffold output file: ${file}`);
  });
}

function assertScaffoldTargets(
  ctx: ScaffoldWriteContext,
  targets: readonly ScaffoldTarget[],
): void {
  for (const target of targets) {
    assertScaffoldTarget(ctx, target.resolved);
  }
}

function writeScaffoldTargets(
  ctx: ScaffoldWriteContext,
  targets: readonly ScaffoldTarget[],
): WriteScaffoldFileResult[] {
  const files: WriteScaffoldFileResult[] = [];
  for (const target of targets) {
    writeScaffoldTarget(ctx, target, files);
  }
  return files;
}

function assertScaffoldTarget(
  ctx: ScaffoldWriteContext,
  resolved: string,
): void {
  const action = classifyScaffoldTarget(resolved, ctx.options);
  switch (action.kind) {
    case 'omit':
    case 'skip':
      return;
    case 'conflict':
      assertWritableOutputFile(resolved, { ...ctx.assertBase, force: false });
      return;
    case 'write':
      assertWritableOutputFile(resolved, {
        ...ctx.assertBase,
        force: action.force,
      });
      return;
  }
}

function writeScaffoldTarget(
  ctx: ScaffoldWriteContext,
  target: ScaffoldTarget,
  files: WriteScaffoldFileResult[],
): void {
  const action = classifyScaffoldTarget(target.resolved, ctx.options);
  switch (action.kind) {
    case 'omit':
    case 'skip':
      files.push({ path: target.resolved, written: false });
      return;
    case 'conflict':
      throw new Error(getScaffoldExistsMessage(target.resolved));
    case 'write':
      files.push(target.write(action.force));
      return;
  }
}

function classifyScaffoldTarget(
  resolved: string,
  options: WriteScaffoldOptions,
): ScaffoldTargetAction {
  if (!shouldWriteTarget(resolved, options.missingOnly ?? false)) {
    return { kind: 'omit' };
  }
  const disposition = getFileDisposition(resolved, options);
  if (disposition === 'skip') {
    return { kind: 'skip' };
  }
  if (disposition === 'error') {
    return { kind: 'conflict' };
  }
  return {
    kind: 'write',
    force: shouldForceForPath(resolved, options),
  };
}

function shouldWriteTarget(resolved: string, missingOnly: boolean): boolean {
  return !missingOnly || !outputPathExists(resolved);
}

function getFileDisposition(
  resolved: string,
  {
    force = false,
    missingOnly = false,
    skipPaths,
    forcePaths,
  }: WriteScaffoldOptions,
): FileDisposition {
  if (!outputPathExists(resolved)) {
    return 'write';
  }
  if (force || pathInSet(resolved, forcePaths)) {
    return 'write';
  }
  if (pathInSet(resolved, skipPaths) || missingOnly) {
    return 'skip';
  }
  return 'error';
}

function shouldForceForPath(
  resolved: string,
  options: WriteScaffoldOptions,
): boolean {
  return options.force === true || pathInSet(resolved, options.forcePaths);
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

function getScaffoldExistsMessage(resolved: string): string {
  return `Scaffold file already exists: ${resolved}. Use --force to replace scaffold files.`;
}

export { writeScaffold };
