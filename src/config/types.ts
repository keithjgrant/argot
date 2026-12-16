import type {
  LightnessCurveEnum,
  ChromaCurveEnum,
  ColorFormatEnum,
} from '../palette/types.ts';

export interface ProcessorConfig {
  source?: string;
  destination?: string;
  lintConfig?: string;
  minify?: boolean | 'both';
}

export type SeedColor =
  | string
  | {
      name?: string;
      color: string;
    };

export interface PaletteDefinition {
  version?: 1;
  seedColors?: readonly SeedColor[];
  lightnessCurve?: LightnessCurveEnum;
  chromaCurve?: ChromaCurveEnum;
  format?: ColorFormatEnum;
}

export interface PaletteConfig extends PaletteDefinition {
  output?: string;
}

export type SemanticColorScheme =
  'light' | 'dark' | 'light dark' | 'dark light';

export interface SemanticDefinition {
  output?: string;
  set: 'core' | 'extended';
  /** Seed scale name for populate heuristics, or false to disable auto-prefill. */
  prefill?: false | string;
  colorScheme?: SemanticColorScheme;
}

export interface ArgotConfig {
  processor?: ProcessorConfig;
  scaffoldDirectory?: string;
  palette?: PaletteConfig;
  semantics?: SemanticDefinition;
}
