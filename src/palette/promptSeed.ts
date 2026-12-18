import { input } from '@inquirer/prompts';
import { formatColorSwatch } from './formatColorSwatch.ts';
import { parseCssColor } from './parseCssColor.ts';
import { generateName } from './generateName.ts';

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

export { promptSeedNameAndColor };
