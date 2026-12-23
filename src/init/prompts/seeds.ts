import Color from 'colorjs.io';
import chalk from 'chalk';
import { confirm, input, select } from '@inquirer/prompts';
import { formatColorSwatch } from '../../palette/formatColorSwatch.ts';
import { parseCssColor } from '../../palette/parseCssColor.ts';
import { promptSeedNameAndColor } from '../../palette/promptSeed.ts';
import type { OklchColor } from '../../palette/types.ts';
import {
  LOW_CHROMA_THRESHOLD,
  NEUTRAL_SEED_CHROMA,
} from '../../palette/chromaThresholds.ts';
import type { SeedColor } from '../../config/types.ts';
const THEME_MACHINE_URL = 'https://tools.keithjgrant.com/theme-machine/wheel/';

function formatOklchColor({ l, c, h }: OklchColor): string {
  return new Color({ space: 'oklch', coords: [l, c, h] }).toString({
    format: 'oklch',
  });
}

function hasLowChromaSeed(seeds: SeedColor[]): boolean {
  for (const seed of seeds) {
    const color = typeof seed === 'string' ? seed : seed.color;
    try {
      if (parseCssColor(color).c < LOW_CHROMA_THRESHOLD) {
        return true;
      }
    } catch {
      // ignore invalid mid-loop
    }
  }
  return false;
}

function shouldOfferNeutralSeed(
  existingSeeds: SeedColor[],
  primary: SeedColor,
  coords: OklchColor,
): boolean {
  if (existingSeeds.length > 0) {
    return false;
  }
  if (coords.c < LOW_CHROMA_THRESHOLD) {
    return false;
  }
  const seeds = [...existingSeeds, primary];
  if (seeds.length !== 1) {
    return false;
  }
  return !hasLowChromaSeed(seeds);
}

/**
 * Prompt for one new seed; when it is the project's first seed and chroma is
 * high enough, optionally add a derived neutral (returned before the primary).
 */
async function promptSeedsToAdd(
  existingSeeds: SeedColor[],
): Promise<SeedColor[]> {
  if (existingSeeds.length === 0) {
    console.log(
      chalk.dim(
        `For help selecting colors, use Theme Machine, then paste hex or oklch here: ${THEME_MACHINE_URL}`,
      ),
    );
  }
  const { name, color } = await promptSeedNameAndColor();
  const coords = parseCssColor(color);
  const primary: SeedColor = { name, color };

  if (!shouldOfferNeutralSeed(existingSeeds, primary, coords)) {
    return [primary];
  }

  const addNeutral = await confirm({
    message: 'Generate a neutral/gray from your seed?',
    default: true,
  });
  if (!addNeutral) {
    return [primary];
  }

  const previewNeutral = deriveNeutralSeed(coords, 'gray');
  const neutralColor =
    typeof previewNeutral === 'string' ? previewNeutral : previewNeutral.color;
  const neutralSwatch = formatColorSwatch(neutralColor);
  const neutralName = await input({
    message: neutralSwatch
      ? `${neutralSwatch} Name for neutral seed`
      : 'Name for neutral seed',
    default: 'gray',
  });
  const neutral = deriveNeutralSeed(coords, neutralName.trim() || 'gray');
  return [neutral, primary];
}

async function promptPaletteSeeds(): Promise<SeedColor[]> {
  const when = await select<'add' | 'skip'>({
    message: 'Palette seeds',
    choices: [
      { name: 'Add seeds now', value: 'add' },
      {
        name: 'Skip for now',
        value: 'skip',
        description:
          'To add seeds later, re-run `npx argot init` or use `npx argot palette --add`.',
      },
    ],
    default: 'add',
  });

  if (when === 'skip') {
    return [];
  }

  const seeds: SeedColor[] = [];

  for (;;) {
    const additions = await promptSeedsToAdd(seeds);
    seeds.push(...additions);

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

/** Hue from `first`, neutral seed chroma; same lightness as the seed. */
function deriveNeutralSeed(first: OklchColor, name = 'gray'): SeedColor {
  const color = formatOklchColor({
    l: first.l,
    c: NEUTRAL_SEED_CHROMA,
    h: first.h,
  });
  return { name, color };
}

export {
  deriveNeutralSeed,
  formatOklchColor,
  promptPaletteSeeds,
  promptSeedsToAdd,
  NEUTRAL_SEED_CHROMA,
};
