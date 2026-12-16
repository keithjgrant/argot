import chalk from 'chalk';
import { getScaffoldDirectory } from '../../config/util.ts';
import type { ArgotConfig } from '../../config/types.ts';

function printInitSuccess(config: ArgotConfig): void {
  const semanticPath = `${getScaffoldDirectory(config)}/vars-semantic.css`;

  console.log(chalk.bold('Done.\n'));
  console.log('Next steps:');
  console.log('  1. Add a build script, e.g.');
  console.log(chalk.cyan(`       "build:css": "argot"`));
  console.log('  2. Add/remove seeds any time:');
  console.log(
    chalk.cyan('       npx argot palette --add <color>  (or <name> <color>)'),
  );
  console.log('  3. Define semantic properties in ' + semanticPath);
  console.log(chalk.dim('       (docs: /docs/tokens/)'));
  console.log('');
}

export { printInitSuccess };
