import { writeOutput } from '../lib/writeOutput.ts';
import type { WriteOutputOptions } from '../lib/writeOutput.ts';
import { loadTokens } from './load-tokens.ts';
import type { TokenOptions, TokenRecord, TokenSection } from './load-tokens.ts';

export type { TokenOptions, TokenRecord, TokenSection } from './load-tokens.ts';

export type WriteTemplateOptions = WriteOutputOptions;

export interface WriteTemplateResult {
  path: string;
  css: string;
  written: boolean;
}

/**
 * Write the CSS template to disk.
 */
function writeTemplate(
  outPath: string,
  options: TokenOptions = {},
  writeOptions: WriteTemplateOptions = {},
): WriteTemplateResult {
  const css = generateCss(options);
  const { path: resolved, written } = writeOutput(outPath, css, writeOptions);
  return { path: resolved, css, written };
}

/**
 * Generate CSS text from the package tokens directory.
 * @param {{ extended?: boolean }} [options]
 */
function generateCss(options: TokenOptions = {}): string {
  const { colorScheme, ...tokenOptions } = options;
  return renderCss(loadTokens(tokenOptions), colorScheme);
}

/**
 * Build a :root CSS template from loaded sections.
 */
function renderCss(
  sections: readonly TokenSection[],
  colorScheme?: TokenOptions['colorScheme'],
): string {
  const blocks = [];

  if (colorScheme) {
    blocks.push(`  color-scheme: ${colorScheme};`);
  }

  for (const section of sections) {
    const { label, tokens } = section;
    if (tokens.length === 0) continue;

    const lines = [`  /* ${label} */`];
    lines.push(...formatTokenRun(tokens));

    blocks.push(lines.join('\n'));
  }

  return [':root {', blocks.join('\n\n'), '}', ''].join('\n');
}

/**
 * Emit tokens in source order.
 */
function formatTokenRun(tokens: readonly TokenRecord[]): string[] {
  const lines = [];

  for (const token of tokens) {
    lines.push(formatDeclaration(token));
  }
  return lines;
}

function formatDeclaration(token: TokenRecord): string {
  const value =
    token.value === '' || token.value === null || token.value === undefined
      ? ' '
      : ` ${token.value}`;
  return `  ${token.name}:${value};`;
}

export { generateCss, renderCss, writeTemplate };
