import type { TokenSection } from '../../semantics/load-tokens.ts';

export function getToken(name: string, tokens: TokenSection[]) {
  for (const section of tokens) {
    const match = section.tokens.find((t) => t.name === name);
    if (match) {
      return match;
    }
  }

  return null;
}
