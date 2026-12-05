import postcss, { type ProcessOptions, type Root } from 'postcss';

/**
 * Parse CSS for Argot.
 *
 * PostCSS rejects statement-level escapes like `\40 import` / `\000040import`
 * ("Unknown word"). In CSS those are not at-rules (escaped `@` is an ident
 * start); browsers drop the invalid statement and keep the rest. When the
 * default parse fails, strip those statements and retry once.
 */
export function parseStylesheet(
  css: string | { toString(): string },
  opts?: ProcessOptions,
): Root {
  const source = typeof css === 'string' ? css : String(css);
  try {
    return postcss.parse(source, opts);
  } catch (error) {
    const recovered = stripInvalidEscapeStatements(source);
    if (recovered === source) throw error;
    return postcss.parse(recovered, opts);
  }
}

/** PostCSS `parser` option: use for entry `process()` and nested imports. */
export const argotCssParser = { parse: parseStylesheet };

/**
 * Drop statements that begin with a CSS escape at a statement boundary.
 * Keeps the preceding delimiter so surrounding rules stay intact.
 */
function stripInvalidEscapeStatements(css: string): string {
  return css.replace(
    /(^|[{};])(\s*)(\\[0-9a-fA-F]{1,6}[ \t\n\r\f]?|\\[^\n\r\f])[^;{}]*;?/g,
    '$1$2',
  );
}
