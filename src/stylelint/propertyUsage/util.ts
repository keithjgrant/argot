import fs from 'node:fs/promises';
import path from 'node:path';
import postcss, { type Declaration, type Root } from 'postcss';
import { isCustomPropertyDeclaration } from '../shared/customProperty.ts';
import { fileMatchesGlobs } from '../shared/fileTier.ts';

const VAR_CUSTOM_PROPERTY = /var\(\s*(--[A-Za-z0-9_-]+)/g;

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
  primitiveFiles: readonly string[],
  cwd: string,
): Promise<Set<string>> {
  const names = new Set<string>();
  const matchedFiles = new Set<string>();

  for (const pattern of primitiveFiles) {
    const globPattern = toCwdRelativeGlob(pattern, cwd);
    for await (const match of fs.glob(globPattern, { cwd })) {
      matchedFiles.add(path.resolve(cwd, match));
    }
  }

  for (const filePath of matchedFiles) {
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
