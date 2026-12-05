/**
 * Decode CSS escapes per CSS Syntax (ident/string escapes).
 * - `\` + newline → omitted (line continuation)
 * - `\` + 1–6 hex digits + optional whitespace → that code point
 * - `\` + any other char → that char
 */
export function decodeCssEscapes(input: string): string {
  let out = '';
  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    if (i + 1 >= input.length) {
      break;
    }
    const next = input[i + 1]!;
    // Line continuation: backslash + newline (CRLF, CR, LF, or FF).
    if (next === '\r') {
      i += input[i + 2] === '\n' ? 2 : 1;
      continue;
    }
    if (next === '\n' || next === '\f') {
      i += 1;
      continue;
    }
    if (/[0-9a-fA-F]/.test(next)) {
      let hex = '';
      let j = i + 1;
      while (
        j < input.length &&
        hex.length < 6 &&
        /[0-9a-fA-F]/.test(input[j]!)
      ) {
        hex += input[j]!;
        j++;
      }
      // One whitespace code point after the hex digits is part of the escape.
      if (j < input.length) {
        const ws = input[j]!;
        if (ws === ' ' || ws === '\t' || ws === '\n' || ws === '\f') {
          j++;
        } else if (ws === '\r') {
          j += input[j + 1] === '\n' ? 2 : 1;
        }
      }
      const code = Number.parseInt(hex, 16);
      out +=
        code === 0 || code > 0x10ffff || (code >= 0xd800 && code <= 0xdfff)
          ? '\uFFFD'
          : String.fromCodePoint(code);
      i = j - 1;
      continue;
    }
    // Any other escaped character stands for itself.
    out += next;
    i += 1;
  }
  return out;
}
