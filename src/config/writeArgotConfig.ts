import fs from 'node:fs';
import type { ArgotConfig, SemanticDefinition } from './types.ts';
import type { ConfigWriteTarget } from './resolveConfigWriteTarget.ts';

function mergeSemantics(
  existing: SemanticDefinition | undefined,
  update: SemanticDefinition | undefined,
): SemanticDefinition | undefined {
  if (!existing && !update) {
    return undefined;
  }
  const merged = { ...existing, ...update };
  if (merged.set === undefined) {
    return undefined;
  }
  return merged as SemanticDefinition;
}

function mergeArgotConfig(
  existing: ArgotConfig,
  update: ArgotConfig,
): ArgotConfig {
  const merged: ArgotConfig = {
    ...existing,
    ...update,
  };

  if (existing.processor || update.processor) {
    merged.processor = { ...existing.processor, ...update.processor };
  }
  if (existing.palette || update.palette) {
    merged.palette = { ...existing.palette, ...update.palette };
  }
  merged.semantics = mergeSemantics(existing.semantics, update.semantics);

  return merged;
}

function readExistingArgot(target: ConfigWriteTarget): ArgotConfig {
  const source = fs.readFileSync(target.path, 'utf8');
  const json = JSON.parse(source) as Record<string, unknown>;
  if (target.kind === 'package.json') {
    return (json.argot ?? {}) as ArgotConfig;
  }
  return json as ArgotConfig;
}

function writeJsonFile(filePath: string, value: unknown): void {
  fs.writeFileSync(filePath, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

/** Merge `update` into the config at `target` and write the file. */
function writeArgotConfig(
  target: ConfigWriteTarget,
  update: ArgotConfig,
): ArgotConfig {
  const existing = fs.existsSync(target.path) ? readExistingArgot(target) : {};
  const merged = mergeArgotConfig(existing, update);

  if (target.kind === 'package.json') {
    const source = fs.readFileSync(target.path, 'utf8');
    const pkg = JSON.parse(source) as Record<string, unknown>;
    pkg.argot = merged;
    writeJsonFile(target.path, pkg);
  } else {
    writeJsonFile(target.path, merged);
  }

  return merged;
}

export { mergeArgotConfig, writeArgotConfig };
