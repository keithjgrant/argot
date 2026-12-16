import { select } from '@inquirer/prompts';
import { DEFAULT_SEMANTIC_COLOR_SCHEME } from '../../semantics/colorScheme.ts';
import { promptSemanticColorScheme } from './colorScheme.ts';
import type { ArgotConfig } from '../../config/types.ts';

async function promptSemanticsSet(config: ArgotConfig): Promise<ArgotConfig> {
  const set = await select<'core' | 'extended'>({
    message: 'Semantic token set',
    choices: [
      { name: 'core', value: 'core' },
      { name: 'extended', value: 'extended' },
    ],
    default: config.semantics?.set ?? 'core',
  });

  const colorScheme = await promptSemanticColorScheme(
    config.semantics?.colorScheme ?? DEFAULT_SEMANTIC_COLOR_SCHEME,
  );

  return {
    ...config,
    semantics: {
      ...config.semantics,
      set,
      colorScheme,
    },
  };
}

export { promptSemanticsSet };
