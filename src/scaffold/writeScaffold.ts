import path from 'node:path';
import { assertWritableOutputFile, writeOutput } from '../lib/writeOutput.ts';
import type { WriteOutputOptions } from '../lib/writeOutput.ts';
import { templates } from './templates.ts';
import { writePalette } from '../palette/node.ts';
import { writeTemplate } from '../semantics/generate.ts';
import type { ArgotConfig, PaletteDefinition } from '../config/types.ts';

export type WriteScaffoldOptions = WriteOutputOptions;

export interface WriteScaffoldFileResult {
  path: string;
  written: boolean;
}

export interface WriteScaffoldResult {
  files: WriteScaffoldFileResult[];
}

function writeScaffold(
  directory: string,
  config: ArgotConfig = {},
  { force = false, dryRun = false }: WriteScaffoldOptions = {},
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
    assertWritableOutputFile(resolved, assertOptions);
  }
  assertWritableOutputFile(palettePath, assertOptions);
  assertWritableOutputFile(semanticsPath, assertOptions);

  const writeOpts = { force, dryRun, skipAssert: true, root };
  const files: WriteScaffoldFileResult[] = [];

  for (const { resolved, contents } of templateTargets) {
    const result = writeOutput(resolved, contents, writeOpts);
    files.push({ path: result.path, written: result.written });
  }

  const paletteResult = writePalette(
    palettePath,
    paletteDefinition(config),
    writeOpts,
  );
  files.push({ path: paletteResult.path, written: paletteResult.written });

  const semanticsResult = writeTemplate(
    semanticsPath,
    { extended: semanticsExtended(config) },
    writeOpts,
  );
  files.push({ path: semanticsResult.path, written: semanticsResult.written });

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

function semanticsExtended(config: ArgotConfig): boolean {
  return config.semantics?.set === 'extended';
}

export { writeScaffold as buildScaffold };
