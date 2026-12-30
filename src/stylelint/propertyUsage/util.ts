import fs from 'node:fs/promises';
import path from 'node:path';
import postcss, { type Declaration, type Root } from 'postcss';
import { isCustomPropertyDeclaration } from '../shared/customProperty.ts';
import { fileMatchesGlobs } from '../shared/fileTier.ts';

const VAR_CUSTOM_PROPERTY = /var\(\s*(--[A-Za-z0-9_-]+)/g;

/** Default folders under the project root to search for primitive files. */
export const DEFAULT_STYLES_DIRECTORIES = ['.'];

/** Directory path segments skipped while loading primitives from disk. */
export const DEFAULT_IGNORE_DIRECTORIES = [
  'node_modules',
  '.git',
  'dist',
  'build',
  'out',
  'coverage',
];

export interface LoadPrimitiveNamesOptions {
  primitiveFiles: readonly string[];
  /** Project root used to resolve stylesDirectories and ignore checks. */
  projectRoot: string;
  /**
   * Directories under the project root to search. Use `'.'` for the project
   * root itself. Defaults to `['.']`.
   */
  stylesDirectories?: readonly string[];
  /**
   * Path segment names that disqualify a matched file (e.g. `node_modules`).
   */
  ignoreDirectories?: readonly string[];
}

export function collectPrimitiveNamesFromRoot(
  root: Root,
  primitiveFiles: readonly string[],
): Set<string> {
  const names = new Set<string>();

  root.walkDecls((decl) => {
    if (!isCustomPropertyDeclaration(decl)) return;

    const sourceFile = decl.source?.input.file;
    if (!sourceFile) return;
    if (!fileMatchesGlobs(sourceFile, primitiveFiles)) return;

    names.add(decl.prop);
  });

  return names;
}

export async function loadPrimitiveNamesFromFiles(
  options: LoadPrimitiveNamesOptions,
): Promise<Set<string>> {
  const {
    primitiveFiles,
    projectRoot,
    stylesDirectories = DEFAULT_STYLES_DIRECTORIES,
    ignoreDirectories = DEFAULT_IGNORE_DIRECTORIES,
  } = options;

  const names = new Set<string>();
  const matchedFiles = new Set<string>();
  const searchRoots = resolveStylesSearchRoots(projectRoot, stylesDirectories);

  for (const searchRoot of searchRoots) {
    for (const pattern of primitiveFiles) {
      const globPattern = toCwdRelativeGlob(pattern, searchRoot);
      try {
        for await (const match of fs.glob(globPattern, { cwd: searchRoot })) {
          matchedFiles.add(path.resolve(searchRoot, match));
        }
      } catch {
        // Missing search root or unsupported glob — skip this root/pattern.
      }
    }
  }

  for (const filePath of matchedFiles) {
    if (isIgnoredFilePath(filePath, projectRoot, ignoreDirectories)) {
      continue;
    }

    let css: string;
    try {
      css = await fs.readFile(filePath, 'utf8');
    } catch {
      continue;
    }

    let root: Root;
    try {
      root = postcss.parse(css, { from: filePath });
    } catch {
      continue;
    }

    root.walkDecls((decl) => {
      if (!isCustomPropertyDeclaration(decl)) return;
      names.add(decl.prop);
    });
  }

  return names;
}

export function resolveStylesSearchRoots(
  projectRoot: string,
  stylesDirectories: readonly string[],
): string[] {
  const roots = new Set<string>();

  for (const entry of stylesDirectories) {
    const trimmed = entry.trim();
    if (trimmed === '' || trimmed === '.') {
      roots.add(path.resolve(projectRoot));
      continue;
    }
    roots.add(path.resolve(projectRoot, trimmed));
  }

  return [...roots];
}

export function isIgnoredFilePath(
  filePath: string,
  projectRoot: string,
  ignoreDirectories: readonly string[],
): boolean {
  if (ignoreDirectories.length === 0) return false;

  const resolvedFile = path.resolve(filePath);
  const resolvedRoot = path.resolve(projectRoot);
  const relative = path.relative(resolvedRoot, resolvedFile);
  const segments = relative.split(path.sep).filter(Boolean);

  // Also inspect absolute segments so ignores still apply outside projectRoot.
  const absoluteSegments = resolvedFile.split(path.sep).filter(Boolean);

  for (const ignore of ignoreDirectories) {
    const name = ignore.replaceAll('\\', '/').replace(/\/+$/, '');
    if (!name) continue;

    if (name.includes('/') || name.includes('*')) {
      const posixRelative = relative.replaceAll('\\', '/');
      const posixFile = resolvedFile.replaceAll('\\', '/');
      if (
        fileMatchesGlobs(posixRelative, [name]) ||
        fileMatchesGlobs(posixFile, [name])
      ) {
        return true;
      }
      continue;
    }

    if (segments.includes(name) || absoluteSegments.includes(name)) {
      return true;
    }
  }

  return false;
}

export function findCustomPropertyVarNames(value: string): string[] {
  const names: string[] = [];
  VAR_CUSTOM_PROPERTY.lastIndex = 0;

  let match: RegExpExecArray | null;
  while ((match = VAR_CUSTOM_PROPERTY.exec(value)) !== null) {
    const name = match[1];
    if (name) names.push(name);
  }

  return names;
}

export function isAllowedPrimitiveUsage(
  decl: Declaration,
  options: {
    allowPrimitivesInModules: boolean;
    primitiveFiles: readonly string[];
    semanticFiles: readonly string[];
  },
): boolean {
  if (!isCustomPropertyDeclaration(decl)) {
    return false;
  }

  if (options.allowPrimitivesInModules) {
    return true;
  }

  const sourceFile = decl.source?.input.file;
  if (!sourceFile) {
    // Without a path we cannot classify the tier; avoid false positives.
    return true;
  }

  return (
    fileMatchesGlobs(sourceFile, options.semanticFiles) ||
    fileMatchesGlobs(sourceFile, options.primitiveFiles)
  );
}

function toCwdRelativeGlob(pattern: string, cwd: string): string {
  if (!path.isAbsolute(pattern)) {
    return pattern;
  }

  const relative = path.relative(cwd, pattern);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    return pattern;
  }

  return relative.split(path.sep).join('/');
}
