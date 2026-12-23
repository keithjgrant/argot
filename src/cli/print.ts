import chalk from 'chalk';

function logUsage(message: string): void {
  const text = message.endsWith('\n') ? message.slice(0, -1) : message;
  console.log(chalk.yellow(text));
}

function logWritten(
  target: string,
  { dryRun = false, label }: { dryRun?: boolean; label?: string } = {},
): void {
  const verb = dryRun ? 'Would write' : 'Wrote';
  const subject = label ? `${label}: ${target}` : target;
  console.log(chalk.blue(`${verb} ${subject}`));
}

function logDim(message: string): void {
  const text = message.endsWith('\n') ? message.slice(0, -1) : message;
  console.log(chalk.dim(text));
}

function printError(error: unknown): void {
  const isError = error instanceof Error;
  const message = isError ? `${error.name}: ${error.message}` : String(error);

  console.error(`${chalk.red(`argot: ${message}`)}\n`);

  if (isError && process.argv.includes('--verbose')) {
    console.log(error);
  }
}

export { logUsage, logWritten, logDim, printError };
