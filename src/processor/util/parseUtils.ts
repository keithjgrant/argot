/**
 * Match a well-formed `url(…)`:
 * - quoted: `url("x")` / `url('x')` — nothing but whitespace between close quote and `)`
 * - unquoted: `url(x)` — path until `)`
 */
export function matchUrlFunction(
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
export function normalizeMediaQueryList(input: string): string | null {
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
