import fs from 'node:fs';
import path from 'node:path';

export type ExistsMessageGetter = (resolved: string) => string;

export interface WriteOutputOptions {
  force?: boolean;
  dryRun?: boolean;
  /** When true, skip preflight (caller already checked all targets). */
  skipAssert?: boolean;
}

export interface WriteOutputResult {
  path: string;
  written: boolean;
}

export interface AssertWritableOptions {
  force?: boolean;
  getExistsMessage?: ExistsMessageGetter;
}

function writeOutput(
  outPath: string,
  contents: string,
  {
    force = false,
    dryRun = false,
    skipAssert = false,
    getExistsMessage = getDefaultExistsMessage,
  }: WriteOutputOptions & { getExistsMessage?: ExistsMessageGetter } = {},
): WriteOutputResult {
  const resolved = path.resolve(outPath);

  if (!skipAssert) {
    assertWritableOutputFile(resolved, { force, getExistsMessage });
  }
  if (!dryRun) {
    writeOutputFile(resolved, contents, { force });
  }
  return { path: resolved, written: !dryRun };
}

function getDefaultExistsMessage(resolved: string): string {
  return `Output file already exists: ${resolved}. Use --force to replace it.`;
}

function assertWritableOutputFile(
  resolvedPath: string,
  {
    force = false,
    getExistsMessage = getDefaultExistsMessage,
  }: AssertWritableOptions = {},
): void {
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
  { force = false }: { force?: boolean } = {},
): void {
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
  assertWritableOutputFile,
  writeOutputFile,
};
