import { type PaletteDefinition } from '../palette/types.ts';

export interface ProcessorConfig {
  source?: string;
  destination?: string;
  lintConfig?: string;
  minify?: boolean | 'both';
}

export interface ArgotConfig {
  processor?: ProcessorConfig;
  scaffoldBaseDir?: string;
  semanticSet?: 'core' | 'extended';
  palette?: PaletteDefinition;
}
