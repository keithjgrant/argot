import { USAGE } from './usage.ts';
import { runSemantics } from '../semantics/cli.ts';
import { runPalette } from '../palette/cli.ts';
import { runScaffold } from '../scaffold/cli.ts';
import { runInit } from '../init/cli.ts';
import { runProcessor } from '../processor/cli.ts';
import { printError } from './print.ts';
import { getConfig } from '../config/getConfig.ts';

async function run() {
  try {
    await routeArgs(process.argv.slice(2));
  } catch (e) {
    printError(e);
    process.exit(1);
  }
}

async function routeArgs(args: string[]) {
  const [command, ...rest] = args;
  const config = await getConfig();

  if (!command && !config) {
    process.stdout.write(USAGE);
    return;
  }

  if (['help', '--help', '-h'].includes(command)) {
    process.stdout.write(USAGE);
    return;
  }

  if (command === 'semantics') {
    return await runSemantics(rest, config);
  }

  if (command === 'palette') {
    return await runPalette(rest, config);
  }

  if (command === 'process') {
    return await runProcessor(rest, config);
  }

  if (command === 'scaffold') {
    return await runScaffold(rest, config);
  }

  if (command === 'init') {
    return await runInit(config);
  }

  if (!command || command.endsWith('.css')) {
    return await runProcessor(args, config);
  }

  printError(`Unknown command: ${command}`);
  process.exit(1);
}

export { run };
