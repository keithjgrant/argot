import fs from 'node:fs';
import path from 'node:path';
import chalk from 'chalk';
import { planInitWrite } from '../write/plan.ts';
import { formatSeedLabel } from '../../palette/formatColorSwatch.ts';
import { resolvedSeedsWithColors } from '../../palette/seedsConfig.ts';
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

  const seeds = resolvedSeedsWithColors(config);
  lines.push(
    seeds.length === 0
      ? 'Palette seeds: (none)'
      : `Palette seeds: ${seeds.map((seed) => formatSeedLabel(seed.name, seed.color)).join(', ')}`,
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
