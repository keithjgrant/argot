import fs from 'node:fs/promises';
import path from 'node:path';
import postcss, {
  type AtRule,
  type PluginCreator,
  type Result,
  type Root,
} from 'postcss';
import {
  parseImportParams,
  type ParsedImport,
} from './util/parseImportParams.ts';
import { decodeCssEscapes } from './util/decodeCssEscapes.ts';
import { parseStylesheet } from './parseStylesheet.ts';
import { updateRelativePaths } from './util/updateRelativePaths.ts';
import { isRemoteResourceUri } from './util/parseUtils.ts';

export type ImportOptions = Record<string, never>;

const atImport: PluginCreator<ImportOptions | void> = () => ({
  postcssPlugin: 'argot-import',
  async Once(root, { result }) {
    const fromFile = root.source?.input.file ?? result.opts.from;
    if (!fromFile) {
      throw root.error(
        'argot-import requires the PostCSS `from` option (or a file input) so relative @import paths can be resolved',
      );
    }

    const resolvedFrom = path.resolve(fromFile);
    await processRoot(root, resolvedFrom, [resolvedFrom], result);
  },
});
atImport.postcss = true;

async function processRoot(
  root: Root,
  fromFile: string,
  stack: string[],
  result: Result,
): Promise<void> {
  const imports: AtRule[] = [];
  // Walk all at-rules: PostCSS may split escaped names (`@i\mport` → name `i`).
  root.walkAtRules((atRule) => {
    if (isImportAtRule(atRule)) {
      imports.push(atRule);
    }
  });

  for (const atRule of imports) {
    if (!atRule.parent) {
      // Skip if already detached from the tree
      continue;
    }
    await processImport(atRule, fromFile, stack, result);
  }
}

async function processImport(
  atRule: AtRule,
  fromFile: string,
  stack: string[],
  result: Result,
): Promise<void> {
  // Block form (`@import "x" {}`) is invalid — ignore
  if (atRule.nodes) {
    atRule.warn(result, `Dropping invalid block form import: ${atRule.params}`);
    atRule.remove();
    return;
  }

  const importParams = resolveImportParams(atRule);
  // Unknown / invalid prelude: ignore the statement (forwards-compat).
  if (!importParams) {
    atRule.warn(
      result,
      `Dropping unknown/unsupported import: ${atRule.params}`,
    );
    atRule.remove();
    return;
  }
  if (isRemoteResourceUri(importParams.uri)) {
    // TODO: Warn if styles have been parsed/written that aren't permitted above
    //       a native @import
    return;
  }

  let importFile;
  if (importParams.uri.startsWith('/')) {
    importFile = path.resolve(
      path.dirname(stack[0]),
      importParams.uri.slice(1),
    );
  } else {
    importFile = path.resolve(path.dirname(fromFile), importParams.uri);
  }

  if (stack.includes(importFile)) {
    // break import cycle and keep applying the rest of the sheet.
    const chain = [...stack, importFile]
      .map((file) => path.relative(process.cwd(), file) || file)
      .join(' -> ');
    atRule.warn(result, `Circular @import dropped: ${chain}`);
    atRule.remove();
    return;
  }

  let css: string;
  try {
    css = await fs.readFile(sanitizeFilePath(importFile), 'utf8');
  } catch {
    // Browsers ignore failed loads and continue with later imports.
    atRule.warn(
      result,
      `Failed to find CSS file to import: ${importParams.uri}`,
      { word: importParams.uri },
    );
    atRule.remove();
    return;
  }

  stack.push(importFile);

  let childRoot: Root;
  try {
    childRoot = parseStylesheet(css, { from: importFile });
    await processRoot(childRoot, importFile, stack, result);
  } finally {
    stack.pop();
  }

  updateRelativePaths(
    childRoot,
    path.dirname(importFile),
    path.dirname(fromFile),
  );
  replaceImportWithContents(atRule, childRoot.nodes, importParams);
}

/* trim hashes and query strings; resolve absolute paths to root dir
 */
function sanitizeFilePath(filepath: string) {
  const trimmed = trimAfter(filepath, '#');
  return trimAfter(trimmed, '?');
}

function trimAfter(path: string, delimiter: string) {
  const i = path.indexOf(`.css${delimiter}`);
  if (i === -1) {
    return path;
  }
  return path.slice(0, i + 4);
}

function isImportAtRule(atRule: AtRule): boolean {
  if (atRule.name.toLowerCase() === 'import') return true;
  const decoded = decodeCssEscapes(`${atRule.name}${atRule.params}`);
  return /^import(?=$|[\s("'])/i.test(decoded);
}

/**
 * Resolve `@import` params, including when PostCSS splits an escaped at-keyword
 * across `name` and `params` (e.g. `@i\mport url(…)` → name `i`, params `\mport…`).
 */
function resolveImportParams(atRule: AtRule): ParsedImport | null {
  if (atRule.name.toLowerCase() === 'import') {
    return parseImportParams(atRule.params);
  }

  // Reconstruct the at-keyword + prelude and decode escapes.
  const decoded = decodeCssEscapes(`${atRule.name}${atRule.params}`);
  const match = /^import(?=$|[\s("'])/i.exec(decoded);
  if (!match) return null;
  return parseImportParams(decoded.slice(match[0].length));
}

function replaceImportWithContents(
  atRule: AtRule,
  nodes: Root['nodes'],
  importParams: ParsedImport,
): void {
  const { layer, scope, supports, media } = importParams;
  let contents: Root['nodes'] | AtRule[] = nodes;

  // Nest outside-in as layer → scope → supports → media → content.
  if (media !== undefined) {
    const mediaRule = postcss.atRule({
      name: 'media',
      params: media,
      source: atRule.source,
    });
    prependNewline(contents);
    mediaRule.append(contents);
    contents = [mediaRule];
  }
  if (supports !== undefined) {
    const supportsRule = postcss.atRule({
      name: 'supports',
      params: `(${supports})`,
      source: atRule.source,
    });
    prependNewline(contents);
    supportsRule.append(contents);
    contents = [supportsRule];
  }
  if (scope !== undefined) {
    const scopeRule = postcss.atRule({
      name: 'scope',
      params: scope,
      source: atRule.source,
    });
    prependNewline(contents);
    scopeRule.append(contents);
    contents = [scopeRule];
  }
  if (layer !== undefined) {
    const layerRule = postcss.atRule({
      name: 'layer',
      params: layer,
      source: atRule.source,
    });
    prependNewline(contents);
    layerRule.append(contents);
    contents = [layerRule];
  }

  if (contents.length === 0) {
    atRule.remove();
    return;
  }

  // keep pretty formatting to lint rule isn't triggered by output
  appendNewline(atRule);
  atRule.replaceWith(contents);
}

function prependNewline(nodes: Root['nodes'] | AtRule[]): void {
  if (nodes.length === 0) {
    return;
  }
  nodes[0].raws.before = '\n';
}

function appendNewline(atRule: AtRule): void {
  // Space after a node lives on the next sibling's `before`, or the parent's
  // `after` when this is the last child (Root trailing newline / before `}`).
  const next = atRule.next();
  if (next) {
    next.raws.before = `\n${next.raws.before ?? ''}`;
    return;
  }
  const parent = atRule.parent;
  if (parent) {
    parent.raws.after = `\n${parent.raws.after ?? ''}`;
  }
}

export default atImport;
