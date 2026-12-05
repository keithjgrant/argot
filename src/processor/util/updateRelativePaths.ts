import path from 'node:path';
import type { Root } from 'postcss';
import { matchUrlFunction } from './parseUtils.ts';

const REMOTE_URI = /^(?:[a-z]+:)?\/\//i;
const DATA_URI = /^data:/i;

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
    decl.value = rewriteValueUrls(decl.value, fromDir, toDir);
  });
}

function rewriteValueUrls(
  value: string,
  fromDir: string,
  toDir: string,
): string {
  let result = '';
  let i = 0;
  const lower = value.toLowerCase();
  while (i < value.length) {
    const urlIdx = lower.indexOf('url(', i);
    if (urlIdx === -1) {
      result += value.slice(i);
      break;
    }
    result += value.slice(i, urlIdx);
    const slice = value.slice(urlIdx);
    const matched = matchUrlFunction(slice);
    if (!matched) {
      result += value[urlIdx]!;
      i = urlIdx + 1;
      continue;
    }

    const { uri, rest } = matched;
    const urlPart = slice.slice(0, slice.length - rest.length);
    const newUri = rewriteRelativeUri(uri, fromDir, toDir);
    result += formatUrlFunction(newUri, urlPart);
    i = urlIdx + urlPart.length;
  }
  return result;
}

function rewriteRelativeUri(
  uri: string,
  fromDir: string,
  toDir: string,
): string {
  if (!isRewritableUri(uri)) {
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

function isRewritableUri(uri: string): boolean {
  if (!uri || uri.startsWith('#')) {
    return false;
  }
  if (REMOTE_URI.test(uri) || DATA_URI.test(uri)) {
    return false;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(uri)) {
    return false;
  }
  return true;
}

function formatUrlFunction(uri: string, original: string): string {
  const afterOpen = original.slice(4).replace(/^\s+/, '');
  const quote = afterOpen[0];
  if (quote === '"' || quote === "'") {
    return `url(${quote}${uri}${quote})`;
  }
  return `url(${uri})`;
}