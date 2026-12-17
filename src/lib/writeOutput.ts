import fs from 'node:fs';
import path from 'node:path';

export type ExistsMessageGetter = (resolved: string) => string;

export interface WriteOutputOptions {
  force?: boolean;
  dryRun?: boolean;
  /** When true, skip preflight (caller already checked all targets). */
  skipAssert?: boolean;
  /**
   * Directory that output paths must remain inside after resolution.
   * Defaults to `process.cwd()`.
   */
  root?: string;
}

export interface WriteOutputResult {
  path: string;
  written: boolean;
}

export interface AssertWritableOptions {
  force?: boolean;
  getExistsMessage?: ExistsMessageGetter;
  root?: string;
}

function writeOutput(
  outPath: string,
  contents: string,
  {
    force = false,
    dryRun = false,
    skipAssert = false,
    getExistsMessage = getDefaultExistsMessage,
    root = process.cwd(),
  }: WriteOutputOptions & { getExistsMessage?: ExistsMessageGetter } = {},
): WriteOutputResult {
  const resolved = path.resolve(outPath);
  assertPathInsideRoot(resolved, root);

  if (!skipAssert) {
    assertWritableOutputFile(resolved, { force, getExistsMessage, root });
  }
  if (!dryRun) {
    writeOutputFile(resolved, contents, { force, root });
  }
  return { path: resolved, written: !dryRun };
}

function getDefaultExistsMessage(resolved: string): string {
  return `Output file already exists: ${resolved}. Use --force to replace it.`;
}

function assertPathInsideRoot(
  resolvedPath: string,
  root: string = process.cwd(),
): void {
  const resolvedRoot = fs.realpathSync(path.resolve(root));
  const canonicalPath = findCanonicalPath(resolvedPath);
  const relative = path.relative(resolvedRoot, canonicalPath);
  if (
    relative === '..' ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative)
  ) {
    throw new Error(`Refusing to write outside root: ${resolvedPath}`);
  }
}

// Resolve symlinks on the longest existing prefix of filePath, then put any
// missing trailing segments back (realpathSync cannot run on paths that do
// not exist yet).
function findCanonicalPath(filePath: string): string {
  let cursor = path.resolve(filePath);
  const pending: string[] = [];
  for (;;) {
    try {
      const canonical = fs.realpathSync(cursor);
      return pending.length === 0
        ? canonical
        : path.join(canonical, ...pending.reverse());
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
      pending.push(path.basename(cursor));
      const parent = path.dirname(cursor);
      if (parent === cursor) {
        return cursor;
      }
      cursor = parent;
    }
  }
}

function outputPathExists(resolvedPath: string): boolean {
  try {
    fs.lstatSync(resolvedPath);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return false;
    }
    throw error;
  }
}

function assertWritableOutputFile(
  resolvedPath: string,
  {
    force = false,
    getExistsMessage = getDefaultExistsMessage,
    root = process.cwd(),
  }: AssertWritableOptions = {},
): void {
  assertPathInsideRoot(resolvedPath, root);

  let stat;
  try {
    stat = fs.lstatSync(resolvedPath);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return;
  }
  if (!stat.isFile() || stat.isSymbolicLink()) {
    throw new Error(`Refusing to overwrite non-regular file: ${resolvedPath}`);
  }
  if (!force) {
    throw new Error(getExistsMessage(resolvedPath));
  }
}

function writeOutputFile(
  resolvedPath: string,
  contents: string,
  {
    force = false,
    root = process.cwd(),
  }: { force?: boolean; root?: string } = {},
): void {
  assertPathInsideRoot(resolvedPath, root);
  fs.mkdirSync(path.dirname(resolvedPath), { recursive: true });
  const flags = force
    ? fs.constants.O_WRONLY |
      fs.constants.O_CREAT |
      fs.constants.O_TRUNC |
      fs.constants.O_NOFOLLOW
    : 'wx';
  const descriptor = fs.openSync(resolvedPath, flags);
  try {
    fs.writeFileSync(descriptor, contents, 'utf8');
  } finally {
    fs.closeSync(descriptor);
  }
}

export {
  writeOutput,
  getDefaultExistsMessage as defaultExistsMessage,
  assertPathInsideRoot,
  assertWritableOutputFile,
  outputPathExists,
  writeOutputFile,
};
