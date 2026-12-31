import { matchesGlob } from 'node:path';

export const DEFAULT_PRIMITIVE_FILES = [
  '**/vars-primitive.css',
  '**/primitives.css',
];

export const DEFAULT_SEMANTIC_FILES = [
  '**/vars-semantic.css',
  '**/semantics.css',
];

export function fileMatchesGlobs(
  filePath: string,
  globs: readonly string[],
): boolean {
  for (const glob of globs) {
    if (matchesGlob(filePath, glob)) {
      return true;
    }
  }
  return false;
}
