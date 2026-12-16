import fs from 'node:fs';
import path from 'node:path';
import { getScaffoldDirectory } from '../config/util.ts';
import { generateCss } from './generate.ts';
import { semanticsTokenOptions } from './semanticsOptions.ts';
import { writeOutput } from '../lib/writeOutput.ts';
import {
  populateSemanticColors,
  type SemanticPrefillRequest,
} from './populate.ts';
import type { ArgotConfig } from '../config/types.ts';

function semanticsOutputPath(config: ArgotConfig): string {
  return path.join(getScaffoldDirectory(config), 'vars-semantic.css');
}

function applySemanticPrefill(
  filePath: string,
  request: SemanticPrefillRequest,
  {
    force = false,
    config,
    extended = false,
    createIfMissing = false,
  }: {
    force?: boolean;
    config?: ArgotConfig;
    extended?: boolean;
    createIfMissing?: boolean;
  } = {},
): string {
  const resolved = path.resolve(filePath);
  let css: string;

  if (fs.existsSync(resolved)) {
    css = fs.readFileSync(resolved, 'utf8');
  } else if (createIfMissing) {
    css = generateCss(config ? semanticsTokenOptions(config) : { extended });
  } else {
    throw new Error(`Semantic CSS not found: ${resolved}`);
  }

  const filled = populateSemanticColors(css, request, { force });
  fs.writeFileSync(resolved, filled, 'utf8');
  return resolved;
}

function applySemanticPrefillForConfig(
  config: ArgotConfig,
  request: SemanticPrefillRequest,
  options: { force?: boolean; createIfMissing?: boolean } = {},
): string {
  const extended = config.semantics?.set === 'extended';
  const output = config.semantics?.output ?? semanticsOutputPath(config);
  return applySemanticPrefill(output, request, {
    ...options,
    config,
    extended,
    createIfMissing: options.createIfMissing,
  });
}

/** Write populated CSS via shared output guards (for CLI dry-run / force). */
function writePopulatedSemantics(
  outPath: string,
  config: ArgotConfig,
  request: SemanticPrefillRequest,
  writeOptions: { force?: boolean; dryRun?: boolean } = {},
): { path: string; css: string; written: boolean } {
  let css: string;
  const resolved = path.resolve(outPath);

  if (fs.existsSync(resolved)) {
    css = fs.readFileSync(resolved, 'utf8');
  } else {
    css = generateCss(semanticsTokenOptions(config));
  }

  css = populateSemanticColors(css, request, {
    force: writeOptions.force === true,
  });

  const exists = fs.existsSync(resolved);
  const { path: writtenPath, written } = writeOutput(resolved, css, {
    ...writeOptions,
    force: writeOptions.force === true || exists,
  });
  return { path: writtenPath, css, written };
}

export {
  applySemanticPrefill,
  applySemanticPrefillForConfig,
  semanticsOutputPath,
  writePopulatedSemantics,
};
