import { DEFAULT_SEMANTIC_COLOR_SCHEME } from '../semantics/colorScheme.ts';
import type { ArgotConfig } from '../config/types.ts';

/**
 * Settings for the “Use recommended defaults” `argot init` path.
 * `semantics.prefill` is updated by `resolveInitSemanticPrefill` when the user
 * is prompted after palette seeds.
 */
function recommendedDefaults(): ArgotConfig {
  return {
    scaffoldDirectory: 'styles',
    processor: {
      source: 'styles/index.css',
      destination: 'dist/styles.css',
    },
    palette: {
      seedColors: [],
    },
    semantics: {
      set: 'core',
      colorScheme: DEFAULT_SEMANTIC_COLOR_SCHEME,
      prefill: false,
    },
  };
}

export { recommendedDefaults };
