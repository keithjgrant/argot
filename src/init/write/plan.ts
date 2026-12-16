import path from 'node:path';
import { templates } from '../../scaffold/templates.ts';
import { getScaffoldDirectory } from '../../config/util.ts';
import { resolveConfigWriteTarget } from '../../config/resolveConfigWriteTarget.ts';
import { resolveSemanticPrefill } from '../../semantics/resolvePrefill.ts';
import type { SemanticPrefillRequest } from '../../semantics/populate.ts';
import type { ArgotConfig } from '../../config/types.ts';

interface InitPlan {
  configPath: string;
  scaffoldDirectory: string;
  outputPaths: string[];
  seedSummary: string;
  semanticsSummary: string;
}

function planInitWrite(
  config: ArgotConfig,
  cwd: string = process.cwd(),
  semanticPrefill?: SemanticPrefillRequest,
): InitPlan {
  const target = resolveConfigWriteTarget(cwd);
  const scaffoldDirectory = getScaffoldDirectory(config);
  const scaffoldRoot = path.resolve(cwd, scaffoldDirectory);
  const rel = (filePath: string) =>
    path.relative(cwd, filePath) || path.basename(filePath);

  const outputPaths = [
    ...templates.map((template) => rel(path.join(scaffoldRoot, template.file))),
    rel(path.join(scaffoldRoot, 'vars-primitive.css')),
    rel(path.join(scaffoldRoot, 'vars-semantic.css')),
  ];

  const seeds = config.palette?.seedColors ?? [];
  const seedSummary =
    seeds.length === 0
      ? 'no seeds yet'
      : `from seeds: ${seeds.map((s) => (typeof s === 'string' ? s : (s.name ?? '?'))).join(', ')}`;

  const semanticsSet = config.semantics?.set ?? 'core';
  const prefill = resolveSemanticPrefill(config, semanticPrefill);
  const semanticsSummary = prefill
    ? `${semanticsSet}, prefilled from ${prefill.scale}`
    : `${semanticsSet}, empty template`;

  return {
    configPath: rel(target.path),
    scaffoldDirectory,
    outputPaths,
    seedSummary,
    semanticsSummary,
  };
}

function formatInitPlanSummary(plan: InitPlan): string {
  const lines = ['Will write:', `  ${plan.configPath}`];
  for (const filePath of plan.outputPaths) {
    if (filePath.endsWith('vars-primitive.css')) {
      lines.push(`  ${filePath}  (${plan.seedSummary})`);
    } else if (filePath.endsWith('vars-semantic.css')) {
      lines.push(`  ${filePath}  (${plan.semanticsSummary})`);
    } else {
      lines.push(`  ${filePath}`);
    }
  }
  return lines.join('\n');
}

export { planInitWrite, formatInitPlanSummary, type InitPlan };
