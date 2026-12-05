import { decodeCssEscapes } from './decodeCssEscapes.ts';

export type ParsedImport = {
  uri: string;
  /** Present when `layer` or `layer(name)` appears; empty string is anonymous. */
  layer?: string;
  /**
   * Present when `scope` or `scope(...)` appears; empty string is bare `@scope`.
   */
  scope?: string;
  /** Inner condition from `supports(...)`, when present. */
  supports?: string;
  /** Comma-separated media queries, when present */
  media?: string;
};

const STRING_PATH_PATTERN = /^(['"])([\s\S]*?)\1\s*([\s\S]*)$/;

/**
 * Parse `@import` params per CSS Cascade Level 6:
 *   uri/path, then layer / scope / supports in any order, then media.
 * Returns null when the prelude is empty, malformed, or fully invalid.
 *
 * Media query lists are partially valid: invalid queries are dropped; if none
 * remain, the whole import is invalid (null).
 */
export function parseImportParams(params: string): ParsedImport | null {
  // Decode escapes first so `\75 rl("…")` and paths with `\65 ` match normally.
  const trimmed = decodeCssEscapes(params).trim();
  if (!trimmed) return null;

  let uri: string | undefined;
  let rest: string;

  const stringMatch = STRING_PATH_PATTERN.exec(trimmed);
  if (stringMatch) {
    uri = stringMatch[2];
    rest = stringMatch[3] ?? '';
  } else {
    const urlMatch = matchUrlFunction(trimmed);
    if (!urlMatch) return null;
    uri = urlMatch.uri;
    rest = urlMatch.rest;
  }

  if (!uri) return null;

  rest = rest.trim();
  if (!rest) {
    return { uri };
  }

  let layer: string | null = null;
  let scope: string | null = null;
  let supports: string | null = null;

  // layer || scope || supports, at most once each, any order.
  while (rest) {
    const layerMatch = matchKeywordOrFunction(rest, 'layer', {
      allowBare: true,
    });
    if (layerMatch) {
      if (layer !== null) return null;
      layer = layerMatch.args === null ? '' : layerMatch.args.trim();
      rest = layerMatch.rest.trim();
      continue;
    }

    const scopeMatch = matchKeywordOrFunction(rest, 'scope', {
      allowBare: true,
    });
    if (scopeMatch) {
      if (scope !== null) return null;
      scope = normalizeScopePrelude(scopeMatch.args);
      rest = scopeMatch.rest.trim();
      continue;
    }

    const supportsMatch = matchKeywordOrFunction(rest, 'supports', {
      allowBare: false,
    });
    if (supportsMatch) {
      if (supports !== null) return null;
      supports = supportsMatch.args ?? '';
      rest = supportsMatch.rest.trim();
      continue;
    }

    break;
  }

  let media: string | undefined;
  if (rest) {
    const mediaList = normalizeMediaQueryList(rest);
    if (mediaList === null) return null;
    if (mediaList !== '') media = mediaList;
  }

  return {
    uri,
    ...(layer !== null && { layer }),
    ...(scope !== null && { scope }),
    ...(supports !== null && { supports }),
    ...(media !== undefined && { media }),
  };
}

/**
 * Match a well-formed `url(…)`:
 * - quoted: `url("x")` / `url('x')` — nothing but whitespace between close quote and `)`
 * - unquoted: `url(x)` — path until `)`
 */
function matchUrlFunction(
  input: string,
): { uri: string; rest: string } | null {
  if (!input.toLowerCase().startsWith('url(')) return null;

  let i = 4; // after `url(`
  while (i < input.length && /\s/.test(input[i]!)) i++;
  if (i >= input.length) return null;

  let uri: string;
  const ch = input[i]!;
  if (ch === '"' || ch === "'") {
    const quote = ch;
    i++;
    const start = i;
    while (i < input.length && input[i] !== quote) {
      if (input[i] === '\\' && i + 1 < input.length) i += 2;
      else i++;
    }
    if (i >= input.length) return null;
    uri = input.slice(start, i);
    i++; // closing quote
    while (i < input.length && /\s/.test(input[i]!)) i++;
    // Forwards-compat: `url('x' url-mod)` is invalid.
    if (input[i] !== ')') return null;
    i++;
  } else {
    const start = i;
    while (i < input.length && input[i] !== ')') i++;
    if (i >= input.length) return null;
    uri = input.slice(start, i).trim();
    if (!uri) return null;
    i++; // `)`
  }

  return { uri, rest: input.slice(i).trimStart() };
}

/**
 * Drop invalid media queries from a comma-separated list.
 * Returns null when every query is invalid (import must be ignored).
 */
function normalizeMediaQueryList(input: string): string | null {
  const queries = splitMediaQueryList(input);
  if (queries.length === 0) return null;

  const valid = queries.filter(isValidMediaQuery);
  if (valid.length === 0) return null;
  return valid.join(', ');
}

function splitMediaQueryList(input: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (ch === '(') depth++;
    else if (ch === ')') depth = Math.max(0, depth - 1);
    else if (ch === ',' && depth === 0) {
      const part = input.slice(start, i).trim();
      if (part) parts.push(part);
      start = i + 1;
    }
  }
  const tail = input.slice(start).trim();
  if (tail) parts.push(tail);
  return parts;
}

/**
 * A media query is invalid if it has a top-level function (ident before `(`),
 * e.g. `print totally-invalid(yup)`. Parenthesized media features are fine,
 * including nested functions like `oklch()`.
 */
function isValidMediaQuery(query: string): boolean {
  let depth = 0;
  for (let i = 0; i < query.length; i++) {
    const ch = query[i]!;
    if (ch === '(') {
      // CSS function tokens are ident immediately followed by `(`.
      // `and (width > 500px)` is a keyword + feature, not a function.
      if (depth === 0 && i > 0 && /[A-Za-z0-9_-]/.test(query[i - 1]!)) {
        return false;
      }
      depth++;
    } else if (ch === ')') {
      depth = Math.max(0, depth - 1);
    }
  }
  return depth === 0;
}

/**
 * If `input` starts with `name` or `name(...)`, return args and the remainder.
 * `args` is null for a bare keyword; a string for the function form.
 * Nested parentheses are counted so `oklch(…)` / `scope((…) to (…))` work.
 */
function matchKeywordOrFunction(
  input: string,
  name: string,
  { allowBare }: { allowBare: boolean },
): { args: string | null; rest: string } | null {
  if (!input.toLowerCase().startsWith(name.toLowerCase())) return null;

  const afterName = input.slice(name.length);
  // Require a complete ident token (`layer` not `layerfoo`).
  if (afterName.length > 0 && /[A-Za-z0-9_-]/.test(afterName[0]!)) {
    return null;
  }

  let i = name.length;
  while (i < input.length && /\s/.test(input[i]!)) i++;

  if (input[i] !== '(') {
    if (!allowBare) return null;
    return { args: null, rest: input.slice(name.length).trimStart() };
  }

  i++;
  const start = i;
  let depth = 1;
  while (i < input.length && depth > 0) {
    const ch = input[i]!;
    if (ch === '(') depth++;
    else if (ch === ')') depth--;
    i++;
  }
  if (depth !== 0) return null;

  return {
    args: input.slice(start, i - 1),
    rest: input.slice(i).trimStart(),
  };
}

/**
 * Map `scope(...)` args to an `@scope` prelude.
 * - bare `scope` → empty prelude
 * - `scope(.card)` → `(.card)`
 * - `scope((.a) to (.b))` → `(.a) to (.b)`
 */
function normalizeScopePrelude(args: string | null): string {
  if (args === null) return '';
  const trimmed = args.trim();
  if (!trimmed) return '';

  if (trimmed.startsWith('(')) {
    return trimmed;
  }
  return `(${trimmed})`;
}
