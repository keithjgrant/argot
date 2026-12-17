import chalk from 'chalk';
import { getScaffoldDirectory } from '../../config/util.ts';
import { defaultProcessorPaths } from '../prompts/paths.ts';
import type { ArgotConfig } from '../../config/types.ts';

function processorPathsForMessage(config: ArgotConfig): {
  source: string;
  destination: string;
} {
  const fallback = defaultProcessorPaths(config.scaffoldDirectory ?? 'styles');
  return {
    source: config.processor?.source ?? (fallback.source as string),
    destination:
      config.processor?.destination ?? (fallback.destination as string),
  };
}

function printInitSuccess(config: ArgotConfig): void {
  const semanticPath = `${getScaffoldDirectory(config)}/vars-semantic.css`;
  const { source, destination } = processorPathsForMessage(config);

  console.log(chalk.bold('Done.\n'));
  console.log('Next steps:');
  console.log('  1. Add a build script, e.g.');
  console.log(chalk.cyan(`       "build:css": "argot"`));
  console.log(
    chalk.dim(`       (${source} → ${destination} from your Argot config)`),
  );
  console.log('  2. Add/remove seeds any time:');
  console.log(
    chalk.cyan('       npx argot palette --add <color>  (or <name> <color>)'),
  );
  console.log(
    '  3. Open ' +
      chalk.cyan('demo.html') +
      ' in a browser to preview your palette and semantic colors',
  );
  console.log('  4. Define semantic properties in ' + semanticPath);
  console.log(chalk.dim('       (docs: /docs/tokens/reference/)'));
  console.log('');
}

export { printInitSuccess, processorPathsForMessage };
