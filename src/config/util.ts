import path from 'node:path';
import type { ArgotConfig } from './types.ts';

export function getScaffoldDirectory(config: ArgotConfig) {
  return config?.scaffoldDirectory ?? 'styles';
}

export function paletteOutputPath(config: ArgotConfig): string {
  return path.join(getScaffoldDirectory(config), 'vars-primitive.css');
}

export function semanticsOutputPath(config: ArgotConfig): string {
  return path.join(getScaffoldDirectory(config), 'vars-semantic.css');
}
