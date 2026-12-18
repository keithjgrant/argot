import path from 'node:path';
import { writeTemplate } from './generate.ts';
import type { WriteTemplateOptions, WriteTemplateResult } from './generate.ts';
import { semanticsOutputPath } from '../config/util.ts';
import { applySemanticPrefill } from './prefillFile.ts';
import { semanticPrefillRequest } from './resolvePrefill.ts';
import { semanticsTokenOptions } from './semanticsOptions.ts';
import type { ArgotConfig } from '../config/types.ts';

interface WriteSemanticsTemplateOptions extends WriteTemplateOptions {
  /** Output path; defaults to `semanticsOutputPath(config)` relative to cwd. */
  outPath?: string;
  /** Run populate from `semantics.prefill` after the template write (default true). */
  prefill?: boolean;
}

interface WriteSemanticsTemplateResult extends WriteTemplateResult {
  prefilled: boolean;
}

function writeSemanticsTemplate(
  config: ArgotConfig,
  options: WriteSemanticsTemplateOptions = {},
): WriteSemanticsTemplateResult {
  const { outPath, prefill = true, ...writeOptions } = options;
  const output = path.resolve(outPath ?? semanticsOutputPath(config));
  const result = writeTemplate(
    output,
    semanticsTokenOptions(config),
    writeOptions,
  );

  let prefilled = false;
  const request = semanticPrefillRequest(config);
  if (prefill && request && !writeOptions.dryRun && result.written) {
    applySemanticPrefill(result.path, request, { config });
    prefilled = true;
  }

  return { ...result, prefilled };
}

export {
  writeSemanticsTemplate,
  type WriteSemanticsTemplateOptions,
  type WriteSemanticsTemplateResult,
};
