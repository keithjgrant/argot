import { select } from '@inquirer/prompts';
import chalk from 'chalk';

type GapChoice =
  | 'seeds'
  | 'primitives'
  | 'semantics'
  | 'prefill'
  | 'scaffold'
  | 'status'
  | 'quit';

async function runGapMenu(): Promise<void> {
  for (;;) {
    const choice = await select<GapChoice>({
      message: 'This project already has Argot config / styles.',
      choices: [
        { name: 'Add or edit palette seeds', value: 'seeds' },
        { name: 'Regenerate primitives', value: 'primitives' },
        { name: 'Rewrite semantic template', value: 'semantics' },
        {
          name: 'Prefill empty semantic color tokens',
          value: 'prefill',
        },
        { name: 'Scaffold missing files only', value: 'scaffold' },
        { name: 'Show status / what exists', value: 'status' },
        { name: 'Quit', value: 'quit' },
      ],
      default: 'seeds',
    });

    if (choice === 'quit') {
      return;
    }

    console.log(chalk.yellow(`“${choice}” — not implemented yet.\n`));
  }
}

export { runGapMenu };
