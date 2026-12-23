import { confirm, input } from '@inquirer/prompts';
import type { ArgotConfig, ProcessorConfig } from '../../config/types.ts';

function defaultProcessorPaths(stylesDirectory: string): ProcessorConfig {
  return {
    source: `${stylesDirectory}/index.css`,
    destination: 'dist/styles.css',
  };
}

async function promptProjectPaths(config: ArgotConfig): Promise<ArgotConfig> {
  const stylesDefault = config.scaffoldDirectory ?? 'styles';
  const stylesInput = await input({
    message: 'Styles directory',
    default: stylesDefault,
  });
  const scaffoldDirectory = stylesInput.trim() || stylesDefault;

  let processor = defaultProcessorPaths(scaffoldDirectory);
  if (config.processor?.destination) {
    processor.destination = config.processor.destination;
  }

  const customizeProcessor = await confirm({
    message: 'Customize processor paths?',
    default: false,
  });

  if (customizeProcessor) {
    const sourceInput = await input({
      message: 'Entry CSS',
      default: processor.source,
    });
    const destInput = await input({
      message: 'Output CSS',
      default: processor.destination,
    });
    processor = {
      source: sourceInput.trim() || processor.source,
      destination: destInput.trim() || processor.destination,
    };
  }

  return {
    ...config,
    scaffoldDirectory,
    processor,
  };
}

export { defaultProcessorPaths, promptProjectPaths };
