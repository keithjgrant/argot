import fs from 'node:fs';
import path from 'node:path';
import { writeOutput } from '../lib/writeOutput.ts';
import type { WriteOutputOptions } from '../lib/writeOutput.ts';
import { normalizePaletteDefinition } from './validation.ts';
import { generatePaletteCss } from './render.ts';
import type { PaletteDefinition } from '../config/types.ts';
import type { NormalizedPaletteDefinition } from './types.ts';

export type WritePaletteOptions = WriteOutputOptions;

export interface WritePaletteResult {
  path: string;
  css: string;
  written: boolean;
}

/** Load and validate a portable JSON definition, resolving paths only in Node. */
function loadPaletteDefinition(filename: string): NormalizedPaletteDefinition {
  const resolved = path.resolve(filename);
  let source;
  try {
    source = fs.readFileSync(resolved, 'utf8');
  } catch (error) {
    throw new Error(
      `Cannot read palette definition "${resolved}": ${(error as NodeJS.ErrnoException).code}`,
      { cause: error },
    );
  }
  let definition: unknown;
  try {
    definition = JSON.parse(source);
  } catch {
    throw new Error(`Invalid JSON in palette definition "${resolved}"`);
  }
  try {
    return normalizePaletteDefinition(definition);
  } catch (error) {
    throw new Error(
      `Invalid palette definition "${resolved}": ${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  }
}

/**
 * Write only explicitly designated output. Dry runs validate without writing.
 * Exclusive creation protects existing files; forced writes reject symlinks
 * and non-regular files rather than following them.
 *
 * outPath is used rather than optional definition.output
 */
function writePalette(
  outPath: string,
  definition: PaletteDefinition,
  options: WritePaletteOptions = {},
): WritePaletteResult {
  const css = generatePaletteCss(definition);
  const { path: resolved, written } = writeOutput(outPath, css, options);
  return { path: resolved, css, written };
}

export { loadPaletteDefinition, writePalette };
