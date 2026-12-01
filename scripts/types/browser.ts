import {
  generatePalette,
  renderPaletteCss,
  type PaletteDefinition,
} from 'argot-css/palette';

const definition: PaletteDefinition = {
  version: 1,
  seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
  lightnessCurve: 'centered',
  chromaCurve: 'weighted',
};
const palette = generatePalette(definition);
const css: string = renderPaletteCss(palette);
const fromCss: PaletteDefinition = {
  version: 1,
  seedColors: [{ name: 'imported', color: '#663399' }],
};

// @ts-expect-error Node globals must not be available to browser consumers.
const nodeProcess = process;
void [css, fromCss, nodeProcess];
