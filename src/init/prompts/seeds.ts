import Color from 'colorjs.io';
import { confirm, input, select } from '@inquirer/prompts';
import { parseCssColor } from '../../palette/parseCssColor.ts';
import { generateName } from '../../palette/generateName.ts';
import type { OklchColor } from '../../palette/types.ts';
import type { SeedColor } from '../../config/types.ts';

const NEUTRAL_CHROMA = 0.007;
const NEUTRAL_OFFER_MIN_CHROMA = 0.03;

function formatOklchColor({ l, c, h }: OklchColor): string {
  return new Color({ space: 'oklch', coords: [l, c, h] }).toString({
    format: 'oklch',
  });
}

async function promptPaletteSeeds(): Promise<SeedColor[]> {
  const when = await select<'add' | 'skip'>({
    message: 'Palette seeds',
    choices: [
      { name: 'Add seeds now', value: 'add' },
      {
        name: 'Skip for now (empty seedColors; regenerate later)',
        value: 'skip',
      },
    ],
    default: 'add',
  });

  if (when === 'skip') {
    return [];
  }

  const seeds: SeedColor[] = [];

  for (;;) {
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

    const coords = parseCssColor(colorInput);
    const defaultName = generateName(coords);
    const nameInput = await input({
      message: 'Seed name',
      default: defaultName,
    });
    const name = nameInput.trim() || defaultName;
    const color = colorInput.trim();
    seeds.push({ name, color });

    if (
      seeds.length === 1 &&
      coords.c >= NEUTRAL_OFFER_MIN_CHROMA &&
      !(await hasLowChromaSeed(seeds))
    ) {
      const addNeutral = await confirm({
        message:
          'Generate a neutral scale from your seed? (0.007 chroma, hue from seed)',
        default: true,
      });
      if (addNeutral) {
        const neutralName = await input({
          message: 'Name for neutral seed',
          default: 'gray',
        });
        const neutral = deriveNeutralSeed(coords, neutralName.trim() || 'gray');
        seeds.unshift(neutral);
      }
    }

    const addAnother = await confirm({
      message: 'Add another seed?',
      default: false,
    });
    if (!addAnother) {
      break;
    }
  }

  return seeds;
}

async function hasLowChromaSeed(seeds: SeedColor[]): Promise<boolean> {
  for (const seed of seeds) {
    const color = typeof seed === 'string' ? seed : seed.color;
    try {
      if (parseCssColor(color).c < NEUTRAL_OFFER_MIN_CHROMA) {
        return true;
      }
    } catch {
      // ignore invalid mid-loop
    }
  }
  return false;
}

/** Hue from `first`, chroma 0.007; same lightness as the seed. */
function deriveNeutralSeed(first: OklchColor, name = 'gray'): SeedColor {
  const color = formatOklchColor({
    l: first.l,
    c: NEUTRAL_CHROMA,
    h: first.h,
  });
  return { name, color };
}

export {
  deriveNeutralSeed,
  formatOklchColor,
  promptPaletteSeeds,
  NEUTRAL_CHROMA,
  NEUTRAL_OFFER_MIN_CHROMA,
};
