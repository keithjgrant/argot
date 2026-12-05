import path from 'node:path';
import type { Root } from 'postcss';
import {
  isRelativeFileUri,
  replaceUrlFunctions,
} from './parseUtils.ts';

/**
 * Rewrite relative `url(…)` values in `root` so they resolve from `toDir` instead
 * of `fromDir` (used when inlined import content moves to the importer’s folder).
 */
export function updateRelativePaths(
  root: Root,
  fromDir: string,
  toDir: string,
): void {
  if (path.resolve(fromDir) === path.resolve(toDir)) {
    return;
  }

  root.walkDecls((decl) => {
    if (!decl.value.includes('url(') && !decl.value.includes('URL(')) {
      return;
    }
    decl.value = replaceUrlFunctions(decl.value, (match) =>
      rewriteRelativeUri(match.uri, fromDir, toDir),
    );
  });
}

function rewriteRelativeUri(
  uri: string,
  fromDir: string,
  toDir: string,
): string {
  if (!isRelativeFileUri(uri)) {
    return uri;
  }

  const hashIdx = uri.indexOf('#');
  const pathPart = hashIdx === -1 ? uri : uri.slice(0, hashIdx);
  const fragment = hashIdx === -1 ? '' : uri.slice(hashIdx);
  const resolved = path.resolve(fromDir, pathPart);
  let relative = path.relative(toDir, resolved);
  relative = relative.split(path.sep).join('/');
  if (relative === '') {
    relative = '.';
  } else if (relative.includes('/') && !relative.startsWith('.')) {
    relative = `./${relative}`;
  }
  return relative + fragment;
}