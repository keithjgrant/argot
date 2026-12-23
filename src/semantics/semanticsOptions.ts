import type { ArgotConfig } from '../config/types.ts';
import type { TokenOptions } from './load-tokens.ts';

function semanticsTokenOptions(config: ArgotConfig): TokenOptions {
  return {
    extended: config.semantics?.set === 'extended',
    colorScheme: config.semantics?.colorScheme,
  };
}

export { semanticsTokenOptions };
