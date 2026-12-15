import type { ArgotConfig } from '../config/types.ts';

/** Settings for the “Use recommended defaults” path (docs/cli.md). */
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
    semantics: { set: 'core' },
  };
}

export { recommendedDefaults };
