import type { ArgotConfig } from './types.ts';

export function getScaffoldDirectory(config: ArgotConfig) {
  return config?.scaffoldDirectory ?? 'styles';
}
