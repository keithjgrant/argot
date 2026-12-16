import fs from 'node:fs';
import path from 'node:path';
import { assertWritableOutputFile, writeOutput } from '../lib/writeOutput.ts';
import type { WriteOutputOptions } from '../lib/writeOutput.ts';
import { templates } from './templates.ts';
import { writePalette } from '../palette/node.ts';
import { writeTemplate } from '../semantics/generate.ts';
import { applySemanticPrefill } from '../semantics/prefillFile.ts';
import { semanticPrefillRequest } from '../semantics/resolvePrefill.ts';
import { semanticsTokenOptions } from '../semantics/semanticsOptions.ts';
import type { ArgotConfig, PaletteDefinition } from '../config/types.ts';

export interface WriteScaffoldOptions extends WriteOutputOptions {
  /** Write only paths that do not exist yet (skip existing files). */
  missingOnly?: boolean;
}

export interface WriteScaffoldFileResult {
  path: string;
  written: boolean;
}

export interface WriteScaffoldResult {
  files: WriteScaffoldFileResult[];
}

function outputFileMissing(resolved: string): boolean {
  try {
    fs.lstatSync(resolved);
    return false;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return true;
    }
    throw error;
  }
}

function shouldWriteTarget(resolved: string, missingOnly: boolean): boolean {
  return !missingOnly || outputFileMissing(resolved);
}

function writeScaffold(
  directory: string,
  config: ArgotConfig = {},
  {
    force = false,
    dryRun = false,
    missingOnly = false,
  }: WriteScaffoldOptions = {},
): WriteScaffoldResult {
  const root = path.resolve(directory);
  const palettePath = path.join(root, 'vars-primitive.css');
  const semanticsPath = path.join(root, 'vars-semantic.css');

  const templateTargets = templates.map((template) => ({
    ...template,
    resolved: path.resolve(root, template.file),
  }));

  const assertOptions = {
    force,
    root,
    getExistsMessage: getScaffoldExistsMessage,
  };
  for (const { resolved } of templateTargets) {
    if (shouldWriteTarget(resolved, missingOnly)) {
      assertWritableOutputFile(resolved, assertOptions);
    }
  }
  if (shouldWriteTarget(palettePath, missingOnly)) {
    assertWritableOutputFile(palettePath, assertOptions);
  }
  if (shouldWriteTarget(semanticsPath, missingOnly)) {
    assertWritableOutputFile(semanticsPath, assertOptions);
  }

  const writeOpts = { force, dryRun, skipAssert: true, root };
  const files: WriteScaffoldFileResult[] = [];

  for (const { resolved, contents } of templateTargets) {
    if (!shouldWriteTarget(resolved, missingOnly)) {
      files.push({ path: resolved, written: false });
      continue;
    }
    const result = writeOutput(resolved, contents, writeOpts);
    files.push({ path: result.path, written: result.written });
  }

  if (shouldWriteTarget(palettePath, missingOnly)) {
    const paletteResult = writePalette(
      palettePath,
      paletteDefinition(config),
      writeOpts,
    );
    files.push({ path: paletteResult.path, written: paletteResult.written });
  } else {
    files.push({ path: palettePath, written: false });
  }

  if (shouldWriteTarget(semanticsPath, missingOnly)) {
    const semanticsResult = writeTemplate(
      semanticsPath,
      semanticsTokenOptions(config),
      writeOpts,
    );
    files.push({
      path: semanticsResult.path,
      written: semanticsResult.written,
    });
    const prefill = semanticPrefillRequest(config);
    if (prefill && !dryRun && semanticsResult.written) {
      applySemanticPrefill(semanticsResult.path, prefill, { config });
    }
  } else {
    files.push({ path: semanticsPath, written: false });
  }

  return { files };
}

function getScaffoldExistsMessage(resolved: string): string {
  return `Scaffold file already exists: ${resolved}. Use --force to replace scaffold files.`;
}

function paletteDefinition(config: ArgotConfig): PaletteDefinition {
  if (!config.palette) return {};
  const { output, ...definition } = config.palette;
  return definition;
}

export { writeScaffold };
