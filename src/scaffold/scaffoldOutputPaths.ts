import path from 'node:path';
import { templates } from './templates.ts';

const GENERATED_VARS = ['vars-primitive.css', 'vars-semantic.css'] as const;

/** Relative paths under the scaffold directory that `writeScaffold` may create. */
function scaffoldOutputRelativePaths(): readonly string[] {
  return [...templates.map((template) => template.file), ...GENERATED_VARS];
}

/** Absolute paths for all scaffold outputs under `scaffoldRoot`. */
function resolveScaffoldOutputPaths(scaffoldRoot: string): string[] {
  const root = path.resolve(scaffoldRoot);
  return scaffoldOutputRelativePaths().map((file) => path.resolve(root, file));
}

export { scaffoldOutputRelativePaths, resolveScaffoldOutputPaths };
