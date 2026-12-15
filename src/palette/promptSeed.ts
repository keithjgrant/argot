import { input } from '@inquirer/prompts';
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
  });

  const color = colorInput.trim();
  const defaultName = generateName(parseCssColor(color));
  const nameInput = await input({
    message: 'Seed name',
    default: defaultName,
  });
  const name = nameInput.trim() || defaultName;

  return { name, color };
}

export { promptSeedNameAndColor };
