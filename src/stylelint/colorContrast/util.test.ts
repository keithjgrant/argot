import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { isColorPrimitive, isColor } from './isColor.ts';
import { getToken } from './getToken.ts';
import { resolveColor } from './resolveColor.ts';
import { parseFunction, parseParams } from './parseCssFunction.ts';
import type { TokenSection } from '../../semantics/load-tokens.ts';

describe('stylelint utils', () => {
  describe('isColorPrimitive', () => {
    test('should match basic primitive', () => {
      assert.equal(isColorPrimitive('--blue-1', '#369'), true);
    });

    test('should match multi-word primitive', () => {
      assert.equal(isColorPrimitive('--deep-blue-16', '#369'), true);
    });

    test('should match primitive with numerals', () => {
      assert.equal(isColorPrimitive('--pale-green2-100', '#369'), true);
    });

    test('should exclude when does not end in numerals', () => {
      assert.equal(isColorPrimitive('--pale-green', '#369'), false);
    });

    test('should exclude non-colors', () => {
      assert.equal(isColorPrimitive('--blue-6', 'var(--blue-5)'), false);
    });
  });

  describe('isColor', () => {
    test('should match hex colors', () => {
      assert.equal(isColor('#336699'), true);
      assert.equal(isColor('#369'), true);
      assert.equal(isColor('#282828ff'), true);
    });

    test('should exclude invalid hex colors', () => {
      assert.equal(isColor('#3366g4'), false);
      assert.equal(isColor('#282828ff00'), false);
    });

    test('should match rgb/rgba', () => {
      assert.equal(isColor('rgb(100 100 100)'), true);
      assert.equal(isColor('rgba(100, 100, 100, 0.3)'), true);
    });

    test('should match oklch', () => {
      assert.equal(isColor('oklch(100 100 100)'), true);
      assert.equal(isColor('oklch(100 100 100 / 0.3)'), true);
    });

    test('should match hsl/hsla', () => {
      assert.equal(isColor('hsl(100 100 100)'), true);
      assert.equal(isColor('hsla(100, 100, 100, 0.3)'), true);
    });

    test('should reject non-colors', () => {
      assert.equal(isColor('1px'), false);
      assert.equal(isColor('linear-gradient(0deg, white, black)'), false);
      assert.equal(isColor('sans-serif'), false);
      assert.equal(isColor('300'), false);
      assert.equal(isColor('1.2em'), false);
      assert.equal(isColor('var(--blue-1)'), false);
    });
  });

  describe('getTokenPairs', () => {
    const tokens: TokenSection[] = [
      {
        file: 'color-text.json',
        label: 'color — text',
        tokens: [
          {
            name: '--text-primary',
            value: '',
            tier: 'core',
            type: 'color',
            usage: '',
            description: '',
            pairsWith: ['bg-main', 'bg-raised', 'bg-inset'],
          },
          {
            name: '--brand-secondary',
            value: '',
            tier: 'core',
            type: 'color',
            usage: '',
            description: '',
          },
        ],
      },
      {
        file: 'color-bg.json',
        label: 'color - background',
        tokens: [
          {
            name: '--bg-main',
            value: '',
            tier: 'core',
            type: 'color',
            usage: '',
            description: '',
          },
        ],
      },
    ];

    test('should return token', () => {
      assert.deepEqual(getToken('--text-primary', tokens), tokens[0].tokens[0]);
    });

    test('should return token from second group', () => {
      assert.deepEqual(getToken('--bg-main', tokens), tokens[1].tokens[0]);
    });

    test('should return null for no match', () => {
      assert.equal(getToken('--text-custom', tokens), null);
    });
  });

  describe('resolveColor', () => {
    test('should resolve plain color', () => {
      assert.equal(resolveColor('#369', {}, {}), '#369');
    });

    test('should resolve primitive value', () => {
      assert.equal(
        resolveColor('var(--blue-3)', { '--blue-3': '#009' }, {}),
        '#009',
      );
    });

    test('should resolve primitive value with var fallback', () => {
      assert.equal(
        resolveColor('var(--blue-3, #006)', { '--blue-3': '#009' }, {}),
        '#009',
      );
    });

    test('should resolve semantic value', () => {
      assert.equal(
        resolveColor(
          'var(--text-primary)',
          { '--blue-3': '#009' },
          { '--text-primary': 'var(--blue-3)' },
        ),
        '#009',
      );
    });

    test('should resolve simple light-dark()', () => {
      assert.deepEqual(resolveColor('light-dark(#eee, #333)', {}, {}), [
        '#eee',
        '#333',
      ]);
    });

    test('should resolve primitive light-dark()', () => {
      assert.deepEqual(
        resolveColor(
          'light-dark(var(--blue-2), var(--blue-13))',
          {
            '--blue-2': '#88f',
            '--blue-13': '#117',
          },
          {},
        ),
        ['#88f', '#117'],
      );
    });

    test('should ignore incomplete (one-param) light-dark()', () => {
      assert.equal(
        resolveColor(
          'light-dark(var(--blue-2))',
          {
            '--blue-2': '#88f',
            '--blue-13': '#117',
          },
          {},
        ),
        undefined,
      );
    });

    test('should resolve primitive light-dark() with fallback', () => {
      assert.deepEqual(
        resolveColor(
          'light-dark(var(--blue-2, #333), var(--blue-13))',
          {
            '--blue-2': '#88f',
            '--blue-13': '#117',
          },
          {},
        ),
        ['#88f', '#117'],
      );
    });

    test('should resolve semantic light-dark()', () => {
      assert.deepEqual(
        resolveColor(
          'light-dark(var(--text-one), var(--text-two))',
          {
            '--blue-2': '#88f',
            '--blue-13': '#117',
          },
          { '--text-one': 'var(--blue-2)', '--text-two': 'var(--blue-13)' },
        ),
        ['#88f', '#117'],
      );
    });

    test('should resolve indirect semantic light-dark()', () => {
      assert.deepEqual(
        resolveColor(
          'var(--text-main)',
          {
            '--blue-2': '#88f',
            '--blue-13': '#117',
          },
          { '--text-main': ['var(--blue-2)', 'var(--blue-13)'] },
        ),
        ['#88f', '#117'],
      );
    });

    test('should return undefined for raw non-color value', () => {
      assert.equal(resolveColor('3rem', {}, {}), undefined);
    });

    test('should return undefined for non-color semantic value', () => {
      assert.equal(
        resolveColor('var(--font-size-md)', {}, { '--font-size-md': '3rem' }),
        undefined,
      );
    });

    test('should resolve basic color mix', () => {
      assert.equal(
        resolveColor('color-mix(#000, #fff)', {}, {}),
        'oklch(56.897% 0 none)',
      );
    });

    test.skip('should resolve color mix with percentages', () => {
      assert.equal(
        resolveColor('color-mix(#000 50%, #fff 50%)', {}, {}),
        'oklch(56.897% 0 none)',
      );
    });
  });

  describe('parseFunction', () => {
    test('should parse one param function', () => {
      const [name, params] = parseFunction('var(--blue-3)');
      assert.equal(name, 'var');
      assert.deepEqual(params, ['--blue-3']);
    });

    test('should parse multiple param function', () => {
      const [name, params] = parseFunction(
        'light-dark(var(--blue-3), var(--blue-14))',
      );
      assert.equal(name, 'light-dark');
      assert.deepEqual(params, ['var(--blue-3)', 'var(--blue-14)']);
    });

    test('should return empty array for non-function', () => {
      assert.deepEqual(parseFunction('#334466'), []);
    });
  });

  describe('parseParams', () => {
    test('should parse two plain colors', () => {
      assert.deepEqual(parseParams('#eee, #333'), ['#eee', '#333']);
    });

    test('should parse single primitive var', () => {
      assert.deepEqual(parseParams('var(--blue-3), #333'), [
        'var(--blue-3)',
        '#333',
      ]);

      assert.deepEqual(parseParams('#eee, var(--blue-3)'), [
        '#eee',
        'var(--blue-3)',
      ]);
    });

    test('should parse primitive with fallback', () => {
      assert.deepEqual(parseParams('var(--blue-3, #eee), #333'), [
        'var(--blue-3, #eee)',
        '#333',
      ]);
    });

    test('should parse color functions', () => {
      assert.deepEqual(parseParams('oklch(40% 0.1 50deg), rgb(128 33 24)'), [
        'oklch(40% 0.1 50deg)',
        'rgb(128 33 24)',
      ]);
    });

    test('should parse multiple params', () => {
      assert.deepEqual(
        parseParams('oklch(40% 0.1 50deg), #333, rgb(128 33 24)'),
        ['oklch(40% 0.1 50deg)', '#333', 'rgb(128 33 24)'],
      );
    });

    test('should parse single param', () => {
      assert.deepEqual(parseParams('oklch(40% 0.1 50deg)'), [
        'oklch(40% 0.1 50deg)',
      ]);
    });
  });
});
