import fs from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import { planInitWrite } from '../write/plan.ts';
import { resolvedSeedNames } from '../../palette/seedsConfig.ts';
import type { ArgotConfig } from '../../config/types.ts';

function formatInitStatus(
  config: ArgotConfig,
  cwd: string = process.cwd(),
): string {
  const plan = planInitWrite(config, cwd);
  const lines: string[] = [
    chalk.bold('Argot status'),
    '',
    `Config: ${plan.configPath}`,
    `Styles: ${plan.scaffoldDirectory}/`,
  ];

  const seedNames = resolvedSeedNames(config);
  lines.push(
    seedNames.length === 0
      ? 'Palette seeds: (none)'
      : `Palette seeds: ${seedNames.join(', ')}`,
  );
  lines.push('', 'Files:');

  for (const filePath of plan.outputPaths) {
    const exists = fs.existsSync(path.join(cwd, filePath));
    const marker = exists ? chalk.green('✓') : chalk.dim('○');
    lines.push(`  ${marker} ${filePath}`);
  }

  return lines.join('\n');
}

function printInitStatus(config: ArgotConfig): void {
  console.log(formatInitStatus(config));
  console.log('');
}

export { formatInitStatus, printInitStatus };
