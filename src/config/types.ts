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

export interface SemanticDefinition {
  output?: string;
  set: 'core' | 'extended';
}

export interface ArgotConfig {
  processor?: ProcessorConfig;
  scaffoldDirectory?: string;
  palette?: PaletteConfig;
  semantics?: SemanticDefinition;
}
