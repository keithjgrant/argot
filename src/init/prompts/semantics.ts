import { select } from '@inquirer/prompts';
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

  return {
    ...config,
    semantics: { set },
  };
}

export { promptSemanticsSet };
