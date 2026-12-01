// export type ColorGamut = 'p3' | 'srgb';

/*
 * Seed - input color (and optional name) to generate steps
 * Step - tint/shade of a certain hue
 * Scale - set of 16 steps
 * Palette - full set of colors
 */

export const LightnessCurve = {
  UNIFORM: 'uniform',
  INCLUSIVE: 'inclusive',
  CENTERED: 'centered',
};
export type LightnessCurveEnum =
  (typeof LightnessCurve)[keyof typeof LightnessCurve];

export const ChromaCurve = {
  CENTERED: 'centered',
  WEIGHTED: 'weighted',
};
export type ChromaCurveEnum = (typeof ChromaCurve)[keyof typeof ChromaCurve];

export const ColorFormat = {
  HEX: 'hex',
  RGB: 'rgb',
  HSL: 'hsl',
  HWB: 'hwb',
  OKLCH: 'oklch',
  OKLAB: 'oklab',
  LCH: 'lch',
  LAB: 'lab',
};
export type ColorFormatEnum = (typeof ColorFormat)[keyof typeof ColorFormat];

export interface OklchColor {
  /** Lightness from 0 to 1 */
  l: number;
  c: number;
  h: number;
}

export interface NormalizedSeedColor extends OklchColor {
  name: string;
}

export interface PaletteStep extends OklchColor {
  /** One-based index, from 1 through 16. */
  step: number;
}

export interface PaletteOptions {
  lightnessCurve: LightnessCurveEnum;
  chromaCurve: ChromaCurveEnum;
  format: ColorFormatEnum;
}

// Palette definition with all options filled in
export interface NormalizedPaletteDefinition {
  version: 1;
  seedColors: NormalizedSeedColor[];
  options: PaletteOptions;
}

// TODO: can baseStep be removed?
// don't need to output it to CSS any longer, but might need to
// indicate to user where seedColor landed in the set
export interface PaletteScale {
  name: string;
  /** One-based step used for the unnumbered custom-property alias. */
  baseStep: number;
  steps: PaletteStep[];
}

/** Raw OKLCH coordinates, before output gamut mapping or rounding. */
export interface Palette {
  version: 1;
  colors: PaletteScale[];
  options: PaletteOptions;
}
