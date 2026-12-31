import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { resolveColor } from './resolveColor.ts';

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
