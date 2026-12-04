import fs from 'node:fs';
import path from 'node:path';

export type ExistsMessage = (resolved: string) => string;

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
  existsMessage?: ExistsMessage;
}

function writeOutput(
  outPath: string,
  contents: string,
  {
    force = false,
    dryRun = false,
    skipAssert = false,
    existsMessage = defaultExistsMessage,
  }: WriteOutputOptions & { existsMessage?: ExistsMessage } = {},
): WriteOutputResult {
  const resolved = path.resolve(outPath);
  if (!skipAssert) {
    assertWritableOutputFile(resolved, { force, existsMessage });
  }
  if (!dryRun) {
    writeOutputFile(resolved, contents, { force });
  }
  return { path: resolved, written: !dryRun };
}

function defaultExistsMessage(resolved: string): string {
  return `Output file already exists: ${resolved}. Use --force to replace it.`;
}

function assertWritableOutputFile(
  resolved: string,
  {
    force = false,
    existsMessage = defaultExistsMessage,
  }: AssertWritableOptions = {},
): void {
  let stat;
  try {
    stat = fs.lstatSync(resolved);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
    return;
  }
  if (!stat.isFile() || stat.isSymbolicLink()) {
    throw new Error(`Refusing to overwrite non-regular file: ${resolved}`);
  }
  if (!force) {
    throw new Error(existsMessage(resolved));
  }
}

function writeOutputFile(
  resolved: string,
  contents: string,
  { force = false }: { force?: boolean } = {},
): void {
  fs.mkdirSync(path.dirname(resolved), { recursive: true });
  const flags = force
    ? fs.constants.O_WRONLY |
      fs.constants.O_CREAT |
      fs.constants.O_TRUNC |
      fs.constants.O_NOFOLLOW
    : 'wx';
  const descriptor = fs.openSync(resolved, flags);
  try {
    fs.writeFileSync(descriptor, contents, 'utf8');
  } finally {
    fs.closeSync(descriptor);
  }
}

export {
  writeOutput,
  defaultExistsMessage,
  assertWritableOutputFile,
  writeOutputFile,
};
