import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFunction, parseParams } from './parseCssFunction.ts';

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
