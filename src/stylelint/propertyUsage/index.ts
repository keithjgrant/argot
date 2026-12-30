import fs from 'node:fs';
import path from 'node:path';
import stylelint from 'stylelint';
import type { Declaration, Root } from 'postcss';
import { isCustomPropertyDeclaration } from '../shared/customProperty.ts';
import {
  DEFAULT_PRIMITIVE_FILES,
  DEFAULT_SEMANTIC_FILES,
} from '../shared/fileTier.ts';
import {
  collectPrimitiveNamesFromRoot,
  DEFAULT_IGNORE_DIRECTORIES,
  DEFAULT_STYLES_DIRECTORIES,
  loadPrimitiveNamesFromFiles,
} from './primitiveNames.ts';
import { findCustomPropertyVarNames, isAllowedPrimitiveUsage } from './util.ts';

export const ruleName = 'argot/property-usage';

export interface Options {
  primitiveFiles: string[];
  semanticFiles: string[];
  /** When true (default), primitives may define module-tier custom properties. */
  allowPrimitivesInModules: boolean;
  /**
   * Directories under the project root searched for primitive files on disk.
   * Use `'.'` to search the project root.
   */
  stylesDirectories: string[];
  /**
   * Directory names (path segments) excluded from on-disk primitive discovery.
   */
  ignoreDirectories: string[];
}

export const DEFAULT_OPTIONS: Options = {
  primitiveFiles: [...DEFAULT_PRIMITIVE_FILES],
  semanticFiles: [...DEFAULT_SEMANTIC_FILES],
  allowPrimitivesInModules: true,
  stylesDirectories: [...DEFAULT_STYLES_DIRECTORIES],
  ignoreDirectories: [...DEFAULT_IGNORE_DIRECTORIES],
};

export const messages = stylelint.utils.ruleMessages(ruleName, {
  rejectedStyle: (name: string, prop: string) => {
    return `Unexpected primitive custom property "${name}" used in "${prop}"`;
  },
  rejectedModule: (name: string, prop: string) => {
    return `Unexpected primitive custom property "${name}" used to define module property "${prop}"`;
  },
});

const ruleFunction: stylelint.Rule = (opts) => {
  const options: Options = isObject(opts)
    ? {
        ...DEFAULT_OPTIONS,
        ...opts,
      }
    : DEFAULT_OPTIONS;

  return async (root, result) => {
    const fromTree = collectPrimitiveNamesFromRoot(
      root,
      options.primitiveFiles,
    );
    const projectRoot = resolvePrimitiveSearchRoot(root, result);
    const fromDisk = await loadPrimitiveNamesFromFiles({
      primitiveFiles: options.primitiveFiles,
      projectRoot,
      stylesDirectories: options.stylesDirectories,
      ignoreDirectories: options.ignoreDirectories,
    });

    const primitiveNames = new Set<string>([...fromTree, ...fromDisk]);
    if (primitiveNames.size === 0) return;

    root.walkDecls((decl) => {
      checkDeclaration(decl, result, options, primitiveNames);
    });
  };
};

function checkDeclaration(
  decl: Declaration,
  result: stylelint.PostcssResult,
  options: Options,
  primitiveNames: Set<string>,
) {
  if (isAllowedPrimitiveUsage(decl, options)) return;

  const referenced = findCustomPropertyVarNames(decl.value);
  if (referenced.length === 0) return;

  const reported = new Set<string>();
  const messageFactory = isCustomPropertyDeclaration(decl)
    ? messages.rejectedModule
    : messages.rejectedStyle;

  for (const name of referenced) {
    if (!primitiveNames.has(name) || reported.has(name)) continue;
    reported.add(name);

    stylelint.utils.report({
      ruleName,
      result,
      message: messageFactory(name, decl.prop),
      node: decl,
    });
  }
}

/**
 * Prefer the project that owns the linted file so standalone Stylelint does not
 * pull primitive names from an unrelated process.cwd() tree.
 */
function resolvePrimitiveSearchRoot(
  root: Root,
  result: stylelint.PostcssResult,
): string {
  const from = result.opts?.from || root.source?.input?.file;
  if (typeof from === 'string' && from.length > 0) {
    const projectRoot = findProjectRoot(path.dirname(path.resolve(from)));
    if (projectRoot) return projectRoot;
  }

  return process.cwd();
}

function findProjectRoot(startDir: string): string | undefined {
  let dir = startDir;
  while (true) {
    if (
      fs.existsSync(path.join(dir, 'package.json')) ||
      fs.existsSync(path.join(dir, '.argot.json'))
    ) {
      return dir;
    }

    const parent = path.dirname(dir);
    if (parent === dir) return undefined;
    dir = parent;
  }
}

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
function isObject(val: any) {
  return typeof val === 'object' && !Array.isArray(val) && val !== null;
}

ruleFunction.ruleName = ruleName;
ruleFunction.messages = messages;
ruleFunction.meta = {
  url: 'https://argot-css.dev/docs/processor/linting/property-usage/',
};

export default stylelint.createPlugin(ruleName, ruleFunction);
