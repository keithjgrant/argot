import path from 'node:path';
import { writeArgotConfig } from '../config/writeArgotConfig.ts';
import { resolveConfigWriteTarget } from '../config/resolveConfigWriteTarget.ts';
import { getScaffoldDirectory } from '../config/util.ts';
import { writePalette } from './node.ts';
import { paletteDefinitionFromConfig } from './seedsConfig.ts';
import type { ArgotConfig } from '../config/types.ts';

interface PersistPaletteResult {
  configPath: string;
  palettePath: string;
  configWritten: boolean;
  paletteWritten: boolean;
}

function persistPaletteConfig(
  config: ArgotConfig,
  {
    dryRun = false,
    cwd = process.cwd(),
  }: { dryRun?: boolean; cwd?: string } = {},
): PersistPaletteResult {
  const target = resolveConfigWriteTarget(cwd);
  if (!dryRun) {
    writeArgotConfig(target, config);
  }

  const palette = config.palette ?? {};
  const output =
    palette.output ??
    path.join(getScaffoldDirectory(config), 'vars-primitive.css');
  const definition = paletteDefinitionFromConfig(config);

  const paletteResult = writePalette(output, definition, {
    force: true,
    dryRun,
    root: cwd,
  });

  const rel = (filePath: string) =>
    path.relative(cwd, filePath) || path.basename(filePath);

  return {
    configPath: rel(target.path),
    palettePath: rel(paletteResult.path),
    configWritten: !dryRun,
    paletteWritten: paletteResult.written,
  };
}

export { persistPaletteConfig, type PersistPaletteResult };
