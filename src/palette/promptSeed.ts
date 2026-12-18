import { input, select } from '@inquirer/prompts';
import { formatColorSwatch, formatSeedLabel } from './formatColorSwatch.ts';
import { parseCssColor } from './parseCssColor.ts';
import { generateName } from './generateName.ts';
import { resolvedSeedsWithColors } from './seedsConfig.ts';
import type { ArgotConfig } from '../config/types.ts';

async function promptSeedNameAndColor(): Promise<{
  name: string;
  color: string;
}> {
  const colorInput = await input({
    message: 'Seed color (hex, oklch, …)',
    validate(value) {
      if (!value.trim()) {
        return 'Enter a color value';
      }
      try {
        parseCssColor(value);
        return true;
      } catch (error) {
        return error instanceof Error ? error.message : String(error);
      }
    },
    transformer(value) {
      const trimmed = value.trim();
      if (!trimmed) {
        return value;
      }
      try {
        parseCssColor(trimmed);
      } catch {
        return value;
      }
      const swatch = formatColorSwatch(trimmed);
      return swatch ? `${swatch} ${trimmed}` : trimmed;
    },
  });

  const color = colorInput.trim();
  const defaultName = generateName(parseCssColor(color));
  const swatch = formatColorSwatch(color);
  const nameInput = await input({
    message: swatch ? `${swatch} Seed name` : 'Seed name',
    default: defaultName,
  });
  const name = nameInput.trim() || defaultName;

  return { name, color };
}

async function promptRemoveSeedName(
  config: ArgotConfig,
): Promise<string | undefined> {
  const seeds = resolvedSeedsWithColors(config);
  if (seeds.length === 0) {
    return undefined;
  }
  return select({
    message: 'Remove which seed?',
    choices: seeds.map((seed) => ({
      name: formatSeedLabel(seed.name, seed.color),
      value: seed.name,
    })),
  });
}

export { promptSeedNameAndColor, promptRemoveSeedName };
