import { confirm, select } from '@inquirer/prompts';
import { parseCssColor } from '../../palette/parseCssColor.ts';
import { resolvedSeedNames } from '../../palette/seedsConfig.ts';
import type {
  SemanticColorMode,
  SemanticPrefillRequest,
} from '../../semantics/populate.ts';
import type { ArgotConfig } from '../../config/types.ts';

const NEUTRAL_MAX_CHROMA = 0.03;

function pickDefaultPrefillScale(config: ArgotConfig): string | undefined {
  const names = resolvedSeedNames(config);
  if (names.length === 0) {
    return undefined;
  }
  if (names.includes('gray')) {
    return 'gray';
  }

  const seeds = config.palette?.seedColors ?? [];
  for (let index = 0; index < seeds.length; index++) {
    const seed = seeds[index];
    const color = typeof seed === 'string' ? seed : seed.color;
    try {
      if (parseCssColor(color).c < NEUTRAL_MAX_CHROMA) {
        return names[index] ?? names[0];
      }
    } catch {
      // skip invalid
    }
  }

  return names[0];
}

async function promptSemanticPrefill(
  config: ArgotConfig,
): Promise<SemanticPrefillRequest | undefined> {
  const names = resolvedSeedNames(config);
  if (names.length === 0) {
    return undefined;
  }

  const offer = await confirm({
    message: 'Prefill key background & text tokens from a palette scale?',
    default: true,
  });
  if (!offer) {
    return undefined;
  }

  const defaultScale = pickDefaultPrefillScale(config) ?? names[0];
  const scale = await select({
    message: 'Which scale?',
    choices: names.map((name) => ({
      name,
      value: name,
      description: name === defaultScale ? 'recommended' : undefined,
    })),
    default: defaultScale,
  });

  const mode = await select<SemanticColorMode>({
    message: 'Color modes',
    choices: [
      { name: 'both (light-dark())', value: 'both' },
      { name: 'light only', value: 'light' },
      { name: 'dark only', value: 'dark' },
    ],
    default: 'both',
  });

  return { scale, mode };
}

export { pickDefaultPrefillScale, promptSemanticPrefill };
