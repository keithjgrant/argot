import {
  generateCss,
  renderCss,
  writeTemplate,
  type TokenOptions,
  type TokenRecord,
  type TokenSection,
} from 'argot-css/semantics';
import {
  generatePalette,
  generatePaletteCss,
  normalizePaletteDefinition,
  parseCssColor,
  renderPaletteCss,
  type NormalizedPaletteDefinition,
  type Palette,
  type PaletteDefinition,
  type PaletteOptions,
} from 'argot-css/palette';
import {
  loadPaletteDefinition,
  writePalette,
  type WritePaletteOptions,
  type WritePaletteResult,
} from 'argot-css/palette/node';
import { colorContrast } from 'argot-css/stylelint';
import config from 'argot-css/stylelint/config';
import { processStylesheet } from 'argot-css/processor';
import type { Config, Plugin } from 'stylelint';

const lightness = 'centered' as const;
const chroma = 'weighted' as const;
const format = 'oklch' as const;
const definition = {
  version: 1,
  seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
  lightnessCurve: lightness,
  chromaCurve: chroma,
  format: format,
} as const satisfies PaletteDefinition;

const normalized: NormalizedPaletteDefinition = normalizePaletteDefinition(
  JSON.parse('{}') as unknown,
);
const palette: Palette = generatePalette(definition);
const css: string = renderPaletteCss(palette);
const generated: string = generatePaletteCss(definition);
const fromCss: PaletteDefinition = {
  version: 1,
  seedColors: [{ name: 'brand', color: '#663399' }],
};
const loaded: NormalizedPaletteDefinition =
  loadPaletteDefinition('palette.json');
const writeOptions: WritePaletteOptions = { dryRun: true, force: false };
const output: WritePaletteResult = writePalette(
  'palette.css',
  definition,
  writeOptions,
);

const tokenOptions: TokenOptions = { extended: true };
const token: TokenRecord = {
  name: '--text-primary',
  value: null,
  description: '',
  tier: 'core',
  type: 'color',
  usage: '',
  pairsWith: [],
  related: [],
};
const section: TokenSection = {
  file: 'text.json',
  label: 'text',
  tokens: [token],
};
const semanticCss: string = generateCss(tokenOptions);
const rendered: string = renderCss([section]);
const template = writeTemplate('semantics.css', tokenOptions);
const filename: string = template.path;
const lintConfig: Config = config;
const lintPlugins: Plugin[] = [colorContrast];
const runProcessor: typeof processStylesheet = processStylesheet;

// @ts-expect-error Curve options must be one of the supported named values.
const invalidOptions: PaletteOptions = { lightnessCurve: 'custom' };
const invalidSeed: PaletteDefinition = {
  version: 1,
  // @ts-expect-error Seed coordinates must be numbers.
  colors: [{ name: 'x', l: '60%', c: 0.2, h: 250 }],
};
const invalidCssSeed: PaletteDefinition = {
  version: 1,
  // @ts-expect-error CSS strings are not canonical palette definitions.
  colors: [{ name: 'x', color: '#663399' }],
};
const missingCoordinate: PaletteDefinition = {
  version: 1,
  // @ts-expect-error All three coordinates are required, including hue for neutrals.
  colors: [{ name: 'x', l: 0.6, c: 0 }],
};
// @ts-expect-error CSS parsing takes a string.
parseCssColor({ l: 0.6, c: 0.2, h: 250 });
// @ts-expect-error Unsupported definition versions must not typecheck.
const invalidVersion: PaletteDefinition = { version: 2, colors: [] };
// @ts-expect-error Rendering takes a generated model, not a portable definition.
renderPaletteCss(definition);
// @ts-expect-error Output coordinates are numeric.
const invalidCoordinate: string = palette.colors[0].steps[0].l;
// @ts-expect-error Write options use booleans.
writePalette('palette.css', definition, { force: 'yes' });
// @ts-expect-error Semantic template options use booleans.
generateCss({ extended: 'yes' });

void [
  css,
  generated,
  output,
  semanticCss,
  rendered,
  filename,
  lintConfig,
  lintPlugins,
  runProcessor,
  invalidOptions,
  invalidSeed,
  invalidVersion,
  invalidCoordinate,
  fromCss,
  invalidCssSeed,
  missingCoordinate,
  normalized,
  loaded,
];
