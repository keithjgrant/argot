import type { SemanticColorScheme } from '../config/types.ts';
import type { SemanticColorMode } from './populate.ts';

/** Map config `colorScheme` to populate `mode` for token values. */
function colorSchemeToPrefillMode(
  colorScheme: SemanticColorScheme,
): SemanticColorMode {
  if (colorScheme === 'light') {
    return 'light';
  }
  if (colorScheme === 'dark') {
    return 'dark';
  }
  return 'both';
}

const DEFAULT_SEMANTIC_COLOR_SCHEME: SemanticColorScheme = 'light dark';

export {
  colorSchemeToPrefillMode,
  DEFAULT_SEMANTIC_COLOR_SCHEME,
};