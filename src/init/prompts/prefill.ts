import { confirm, select } from '@inquirer/prompts';
import { resolvedSeedNames } from '../../palette/seedsConfig.ts';
import {
  colorSchemeToPrefillMode,
  DEFAULT_SEMANTIC_COLOR_SCHEME,
} from '../../semantics/colorScheme.ts';
import {
  pickDefaultPrefillScale,
  semanticPrefillRequest,
} from '../../semantics/resolvePrefill.ts';
import type { SemanticPrefillRequest } from '../../semantics/populate.ts';
import type { ArgotConfig } from '../../config/types.ts';

interface PromptedSemanticPrefill {
  scale: string;
}

async function promptSemanticPrefill(
  config: ArgotConfig,
): Promise<PromptedSemanticPrefill | undefined> {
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

  return { scale };
}

function toPrefillRequest(
  config: ArgotConfig,
  prompted: PromptedSemanticPrefill,
): SemanticPrefillRequest {
  const colorScheme =
    config.semantics?.colorScheme ?? DEFAULT_SEMANTIC_COLOR_SCHEME;
  return {
    scale: prompted.scale,
    mode: colorSchemeToPrefillMode(colorScheme),
  };
}

async function resolveInitSemanticPrefill(config: ArgotConfig): Promise<{
  config: ArgotConfig;
  semanticPrefill?: SemanticPrefillRequest;
}> {
  const fromConfig = semanticPrefillRequest(config);
  if (fromConfig) {
    return { config, semanticPrefill: fromConfig };
  }

  const prompted = await promptSemanticPrefill(config);
  if (!prompted) {
    return {
      config: {
        ...config,
        semantics: {
          set: config.semantics?.set ?? 'core',
          ...config.semantics,
          prefill: false,
        },
      },
      semanticPrefill: undefined,
    };
  }

  return {
    config: {
      ...config,
      semantics: {
        set: config.semantics?.set ?? 'core',
        ...config.semantics,
        prefill: prompted.scale,
      },
    },
    semanticPrefill: toPrefillRequest(config, prompted),
  };
}

export { promptSemanticPrefill, resolveInitSemanticPrefill };
