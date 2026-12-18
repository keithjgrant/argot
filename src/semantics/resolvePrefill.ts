import { parseCssColor } from '../palette/parseCssColor.ts';
import { resolvedSeedNames } from '../palette/seedsConfig.ts';
import {
  colorSchemeToPrefillMode,
  DEFAULT_SEMANTIC_COLOR_SCHEME,
} from './colorScheme.ts';
import type { SemanticPrefillRequest } from './populate.ts';
import { LOW_CHROMA_THRESHOLD } from '../palette/chromaThresholds.ts';
import type { ArgotConfig } from '../config/types.ts';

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
      if (parseCssColor(color).c < LOW_CHROMA_THRESHOLD) {
        return names[index] ?? names[0];
      }
    } catch {
      // skip invalid
    }
  }

  return names[0];
}

function configuredPrefillScale(config: ArgotConfig): string | undefined {
  const prefill = config.semantics?.prefill;
  if (prefill === false || prefill === undefined || prefill === '') {
    return undefined;
  }
  return prefill;
}

function prefillScaleIsMissing(config: ArgotConfig): boolean {
  const scale = configuredPrefillScale(config);
  if (!scale) {
    return false;
  }
  return !resolvedSeedNames(config).includes(scale);
}

/** When `semantics.prefill` names a seed scale, derive populate args from config. */
function semanticPrefillRequest(
  config: ArgotConfig,
): SemanticPrefillRequest | undefined {
  const prefill = configuredPrefillScale(config);
  if (!prefill || prefillScaleIsMissing(config)) {
    return undefined;
  }

  const colorScheme =
    config.semantics?.colorScheme ?? DEFAULT_SEMANTIC_COLOR_SCHEME;
  return {
    scale: prefill,
    mode: colorSchemeToPrefillMode(colorScheme),
  };
}

function resolveSemanticPrefill(
  config: ArgotConfig,
  explicit?: SemanticPrefillRequest,
): SemanticPrefillRequest | undefined {
  return explicit ?? semanticPrefillRequest(config);
}

export {
  configuredPrefillScale,
  pickDefaultPrefillScale,
  prefillScaleIsMissing,
  semanticPrefillRequest,
  resolveSemanticPrefill,
};
