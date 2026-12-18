import { select } from '@inquirer/prompts';
import type { SemanticColorScheme } from '../../config/types.ts';

const COLOR_SCHEME_CHOICES: {
  name: string;
  value: SemanticColorScheme;
  description?: string;
}[] = [
  {
    name: 'light dark',
    value: 'light dark',
    description: 'system-friendly; light UI by default',
  },
  {
    name: 'dark light',
    value: 'dark light',
    description: 'system-friendly; dark UI by default',
  },
  { name: 'light', value: 'light', description: 'Light mode theme' },
  { name: 'dark', value: 'dark', description: 'Dark mode theme' },
];

async function promptSemanticColorScheme(
  defaultScheme: SemanticColorScheme = 'light dark',
): Promise<SemanticColorScheme> {
  return select<SemanticColorScheme>({
    message: 'Document color-scheme',
    choices: COLOR_SCHEME_CHOICES,
    default: defaultScheme,
  });
}

export { promptSemanticColorScheme, COLOR_SCHEME_CHOICES };
