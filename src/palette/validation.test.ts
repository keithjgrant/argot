import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizePaletteDefinition } from './validation.ts';
import { generatePalette } from './generatePalette.ts';
import type { PaletteDefinition } from '../config/types.ts';
import type { OklchColor } from './types.ts';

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

describe('normalizePaletteDefinition', () => {
  test('should return a fresh copy without mutating numeric seeds', () => {
    const seed = Object.freeze({
      l: 0.6234567891234567,
      c: 1e-14,
      h: -721.2345678912345,
    });
    const color = Object.freeze({
      name: 'brand',
      color: `oklch(${seed.l * 100}% ${seed.c} ${seed.h}deg)`,
    });
    const input = Object.freeze({
      seedColors: Object.freeze([color]),
      lightnessCurve: 'inclusive' as const,
      chromaCurve: 'weighted' as const,
    });
    const normalized = normalizePaletteDefinition(input);
    assert.deepEqual(normalized.seedColors, [{ name: 'brand', ...seed }]);
    assert.notEqual(normalized.seedColors, input.seedColors);
    assert.notEqual(normalized.seedColors[0], color);
  });

  test('should reject invalid coordinate values by field', () => {
    const outOfRange = {
      l: [NaN, -1e-14, 1.00000000000001],
      c: [NaN, -1e-14],
      h: [NaN],
    };
    for (const [field, values] of Object.entries(outOfRange)) {
      for (const value of values) {
        const seed = { l: 0.6, c: 0.2, h: 250, [field]: value };
        assert.throws(
          () => normalizePaletteDefinition(definition(seed as OklchColor)),
          new RegExp(`definition\\.seedColors\\[0\\]\\.${field}:`),
        );
      }
    }
    for (const field of ['l', 'c', 'h'] as const) {
      for (const value of [Infinity, -Infinity]) {
        const seed = { l: 0.6, c: 0.2, h: 250, [field]: value };
        assert.throws(
          () => normalizePaletteDefinition(definition(seed as OklchColor)),
          new RegExp(`definition\\.seedColors\\[0\\]\\.(?:color|${field}):`),
        );
      }
    }
  });

  test('should reject missing coordinates by field', () => {
    const invalidColors = [
      'oklch(0.6 0.2)',
      'oklch(0.6)',
      'oklch()',
      '',
      'not-a-color',
    ];
    for (const color of invalidColors) {
      assert.throws(
        () =>
          normalizePaletteDefinition({
            seedColors: [{ name: 'brand', color }],
          }),
        /definition\.seedColors\[0\]\.color:/,
      );
    }
  });

  test('should accept endpoint lightness 0 and 1', () => {
    for (const l of [0, 1]) {
      assert.equal(
        normalizePaletteDefinition(definition({ l, c: 0, h: 250 }))
          .seedColors[0].l,
        l,
      );
    }
  });

  test('should preserve hue for zero chroma', () => {
    const neutral = normalizePaletteDefinition(
      definition({ l: 0.6, c: 0, h: 250 }),
    );
    assert.equal(neutral.seedColors[0].h, 250);
  });

  test('should reject the legacy colors key', () => {
    assert.throws(
      () =>
        normalizePaletteDefinition({
          colors: [{ name: 'brand', color: '#663399' }],
        }),
      /unknown field/,
    );
  });

  test('should reject unknown seed fields', () => {
    const cases = [
      { name: 'brand', l: 0.6, c: 0.2, h: 250, color: '#663399' },
      { name: 'brand', l: 0.6, c: 0.2, h: 250, alpha: 0.5 },
      { name: 'brand', l: 0.6, c: 0.2, h: 250, space: 'lch' },
    ];
    for (const color of cases) {
      assert.throws(
        () => normalizePaletteDefinition({ seedColors: [color] }),
        /unknown field/,
      );
    }
  });

  test('should ignore legacy version 1', () => {
    const normalized = normalizePaletteDefinition({
      seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
    });
    assert.equal('version' in normalized, false);
    assert.equal(normalized.seedColors[0].name, 'brand');
  });

  test('should reject unsupported versions', () => {
    assert.throws(
      () =>
        normalizePaletteDefinition({
          version: 2,
          seedColors: [{ name: 'brand', l: 0.6, c: 0.2, h: 250 }],
        }),
      /version/,
    );
  });

  test('should reject invalid seed names', () => {
    assert.throws(
      () =>
        normalizePaletteDefinition({
          seedColors: [{ name: '--brand', color: 'oklch(60% 0.2 250deg)' }],
        }),
      /seedColors\[0\]\.name/,
    );
  });

  test('should reject unknown option values', () => {
    assert.throws(
      () =>
        normalizePaletteDefinition(
          definition(
            { l: 0.6, c: 0.2, h: 250 },
            { lightnessCurve: 'custom' as never },
          ),
        ),
      /lightnessCurve/,
    );
  });

  test('should preserve name capitalization', () => {
    const definition: PaletteDefinition = {
      seedColors: [
        { name: 'brand', color: 'oklch(60% 0.1 240deg)' },
        { name: 'Azure', color: 'oklch(60% 0.1 240deg)' },
        { name: 'BlUe', color: 'oklch(60% 0.1 240deg)' },
      ],
    };
    const normalized = normalizePaletteDefinition(definition);

    assert.equal(normalized.seedColors[0].name, 'brand');
    assert.equal(normalized.seedColors[1].name, 'Azure');
    assert.equal(normalized.seedColors[2].name, 'BlUe');
  });

  test('should generate color names', () => {
    const definition: PaletteDefinition = {
      seedColors: [
        { color: 'oklch(60% 0.1 240deg)' },
        { color: 'oklch(60% 0.1 113deg)' },
        { color: 'oklch(60% 0.1 43.2deg)' },
      ],
    };
    const normalized = normalizePaletteDefinition(definition);

    assert.equal(normalized.seedColors[0].name, 'azure');
    assert.equal(normalized.seedColors[1].name, 'avocado');
    assert.equal(normalized.seedColors[2].name, 'sienna');
  });

  test('should accept raw string colors', () => {
    const definition: PaletteDefinition = {
      seedColors: [
        'oklch(60% 0.1 240deg)',
        'oklch(60% 0.1 113deg)',
        'oklch(60% 0.1 43.2deg)',
      ],
    };
    const normalized = normalizePaletteDefinition(definition);

    assert.equal(normalized.seedColors[0].name, 'azure');
    assert.equal(normalized.seedColors[1].name, 'avocado');
    assert.equal(normalized.seedColors[2].name, 'sienna');
  });

  test('should generate neutral color names', () => {
    const definition: PaletteDefinition = {
      seedColors: [
        { color: 'oklch(60% 0.03 240deg)' },
        { color: 'oklch(60% 0.04 113deg)' },
        { color: 'oklch(60% 0.01 43.2deg)' },
      ],
    };
    const normalized = normalizePaletteDefinition(definition);

    assert.equal(normalized.seedColors[0].name, 'slate');
    assert.equal(normalized.seedColors[1].name, 'stone');
    assert.equal(normalized.seedColors[2].name, 'sand');
  });

  test('should deduplicate color names', () => {
    const definition: PaletteDefinition = {
      seedColors: [
        { color: 'oklch(60% 0.1 255deg)' },
        { color: 'oklch(40% 0.048 12deg)' },
        { color: 'oklch(40% 0.15 249deg)' },
        { color: 'oklch(60% 0.12 254deg)' },
        { color: 'oklch(60% 0.02 15deg)' },
      ],
    };
    const normalized = normalizePaletteDefinition(definition);

    assert.equal(normalized.seedColors[0].name, 'blue');
    assert.equal(normalized.seedColors[1].name, 'dust');
    assert.equal(normalized.seedColors[2].name, 'blue2');
    assert.equal(normalized.seedColors[3].name, 'blue3');
    assert.equal(normalized.seedColors[4].name, 'dust2');
  });
});

describe('integration', () => {
  test('should fail missing coordinates through generatePalette with the same field errors', () => {
    for (const field of ['l', 'c', 'h']) {
      const withUndefined = { l: 0.6, c: 0.2, h: 250, [field]: undefined };
      assert.throws(
        () => generatePalette(definition(withUndefined as OklchColor)),
        new RegExp(`definition\\.seedColors\\[0\\]\\.${field}:`),
      );
      const seed: Record<string, number> = { l: 0.6, c: 0.2, h: 250 };
      delete seed[field];
      assert.throws(
        () => generatePalette(definition(seed as unknown as OklchColor)),
        new RegExp(`definition\\.seedColors\\[0\\]\\.${field}:`),
      );
    }
  });

  test('should fail unknown option values through generatePalette', () => {
    assert.throws(
      () =>
        generatePalette(
          definition(
            { l: 0.6, c: 0.2, h: 250 },
            { lightnessCurve: 'custom' as never },
          ),
        ),
      /lightnessCurve/,
    );
  });
});
