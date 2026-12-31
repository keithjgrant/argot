import type { Declaration } from 'postcss';
import { isCustomPropertyDeclaration } from '../shared/customProperty.ts';
import { fileMatchesGlobs } from '../shared/fileTier.ts';

const VAR_CUSTOM_PROPERTY = /var\(\s*(--[A-Za-z0-9_-]+)/g;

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
