import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import Color from 'colorjs.io';
import postcss from 'postcss';
import { generatePalette } from './generatePalette.ts';
import { generatePaletteCss, renderPaletteCss, formatColor } from './render.ts';
import type { PaletteDefinition } from '../config/types.ts';
import type { OklchColor, PaletteOptions } from './types.ts';

type DefinitionOptions = Pick<
  PaletteDefinition,
  'lightnessCurve' | 'chromaCurve' | 'format'
>;

function definition(
  seed: OklchColor,
  options?: DefinitionOptions,
): PaletteDefinition {
  const { l, c, h } = seed;
  return {
    seedColors: [{ name: 'brand', color: `oklch(${l * 100}% ${c} ${h}deg)` }],
    ...options,
  };
}

const formatGamuts = [
  ['oklch', 'p3'],
  ['hex', 'srgb'],
] as const;

describe('renderPaletteCss', () => {
  test('should map step colors into the requested gamut', () => {
    const seed = { l: 0.65, c: 0.4, h: 30 };
    for (const [format, gamut] of formatGamuts) {
      const css = renderPaletteCss(
        generatePalette(definition(seed, { format })),
      );
      postcss.parse(css).walkDecls(({ value }) => {
        if (value.startsWith('var(')) return;
        assert.ok(new Color(value).inGamut(gamut, { epsilon: 0.0001 }), value);
      });
    }
  });

  test('should format values as hex or oklch according to format', () => {
    const seed = { l: 0.65, c: 0.4, h: 30 };
    for (const [format, gamut] of formatGamuts) {
      const css = renderPaletteCss(
        generatePalette(definition(seed, { format })),
      );
      let steps = 0;
      postcss.parse(css).walkDecls(({ value }) => {
        if (value.startsWith('var(')) return;
        steps++;
        if (format === 'hex') assert.match(value, /^#[0-9a-f]{6}$/i);
        else assert.match(value, /^oklch\(/);
        assert.ok(new Color(value).inGamut(gamut, { epsilon: 0.0001 }), value);
      });
      assert.equal(steps, 16);
    }
  });

  test('should emit different CSS when mapping through p3 versus srgb gamuts', () => {
    const seed = { l: 0.65, c: 0.4, h: 30 };
    const p3 = renderPaletteCss(
      generatePalette(definition(seed, { format: 'oklch' })),
    );
    const srgb = renderPaletteCss(
      generatePalette(definition(seed, { format: 'hex' })),
    );
    assert.notEqual(p3, srgb);
  });

  test('should not mutate palette steps when rendering', () => {
    const seed = { l: 0.65, c: 0.4, h: 30 };
    const palette = generatePalette(definition(seed));
    const before = structuredClone(palette);
    renderPaletteCss(palette);
    assert.deepEqual(palette, before);
  });

  test('should round CSS output to six digits of precision', () => {
    const seed = { l: 0.623456789123, c: 0.123456789123, h: 250 };
    const palette = generatePalette(
      definition(seed, {
        lightnessCurve: 'inclusive',
        chromaCurve: 'weighted',
      }),
    );
    const base = palette.colors[0].steps[palette.colors[0].baseStep - 1];
    const css = renderPaletteCss(palette);
    const expected = formatColor(base, {
      format: 'oklch',
    } as PaletteOptions);
    assert.ok(css.includes(expected));
  });

  test('should leave the palette model unchanged after rounding for CSS', () => {
    const seed = { l: 0.623456789123, c: 0.123456789123, h: 250 };
    const palette = generatePalette(
      definition(seed, {
        lightnessCurve: 'inclusive',
        chromaCurve: 'weighted',
      }),
    );
    const before = structuredClone(palette);
    const base = palette.colors[0].steps[palette.colors[0].baseStep - 1];
    assert.equal(base.l, seed.l);
    assert.equal(base.c, seed.c);
    renderPaletteCss(palette);
    assert.deepEqual(palette, before);
  });
});

describe('formatColor', () => {
  const color = { l: 0.65, c: 0.1, h: 30 };

  test('should format oklch color', () => {
    assert.equal(
      formatColor(color, { format: 'oklch' } as PaletteOptions),
      'oklch(65% 0.1 30deg)',
    );
  });

  test('should format oklab color', () => {
    assert.equal(
      formatColor(color, { format: 'oklab' } as PaletteOptions),
      'oklab(65% 0.086603 0.05)',
    );
  });

  test('should format lch color', () => {
    assert.equal(
      formatColor(color, { format: 'lch' } as PaletteOptions),
      'lch(58.5145% 36.4961 34.3399deg)',
    );
  });

  test('should format lab color', () => {
    assert.equal(
      formatColor(color, { format: 'lab' } as PaletteOptions),
      'lab(58.5145% 30.1351 20.5875)',
    );
  });

  test('should format hsl color', () => {
    assert.equal(
      formatColor(color, { format: 'hsl' } as PaletteOptions),
      'hsl(8.42966deg 43.6003% 59.4291%)',
    );
  });

  test('should format hex color', () => {
    assert.equal(
      formatColor(color, { format: 'hex' } as PaletteOptions),
      '#c5776a',
    );
  });

  test('should format rgb color', () => {
    assert.equal(
      formatColor(color, { format: 'rgb' } as PaletteOptions),
      'rgb(196.65 119.11 106.44)',
    );
  });

  test('should format hwb color', () => {
    assert.equal(
      formatColor(color, { format: 'hwb' } as PaletteOptions),
      'hwb(8.42966deg 41.7401% 22.8818%)',
    );
  });

  test('should not break later parsing of unitless-hue oklch seeds', () => {
    formatColor(color, { format: 'oklch' } as PaletteOptions);
    formatColor(color, { format: 'hsl' } as PaletteOptions);
    formatColor(color, { format: 'rgb' } as PaletteOptions);
    assert.deepEqual(
      new Color('oklch(60% 0.007 250)').coords,
      [0.6, 0.007, 250],
    );
  });
});

describe('integration', () => {
  test('should match generatePaletteCss to renderPaletteCss(generatePalette(...))', () => {
    const seed = { l: 0.65, c: 0.4, h: 30 };
    for (const [format] of formatGamuts) {
      const input = definition(seed, { format });
      assert.equal(
        renderPaletteCss(generatePalette(input)),
        generatePaletteCss(input),
      );
    }
  });

  test('should match precision path to generatePaletteCss after renderPaletteCss', () => {
    const seed = { l: 0.623456789123, c: 0.123456789123, h: 250 };
    const input = definition(seed, {
      lightnessCurve: 'inclusive',
      chromaCurve: 'weighted',
    });
    const palette = generatePalette(input);
    assert.equal(renderPaletteCss(palette), generatePaletteCss(input));
  });
});
