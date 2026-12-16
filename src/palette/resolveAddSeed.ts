import { parseCssColor } from './parseCssColor.ts';
import { generateName } from './generateName.ts';

function resolveAddSeedFromPositionals(positionals: string[]): {
  name: string;
  color: string;
} {
  if (positionals.length === 2) {
    const [name, color] = positionals;
    return { name, color };
  }

  if (positionals.length === 1) {
    const color = positionals[0];
    const name = generateName(parseCssColor(color));
    return { name, color };
  }

  throw new Error('expected <color> or <name> <color>');
}

export { resolveAddSeedFromPositionals };
