import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCssColor } from './parseCssColor.ts';
import { generateName } from './generateName.ts';
import { resolveAddSeedFromPositionals } from './resolveAddSeed.ts';

describe('resolveAddSeedFromPositionals', () => {
  test('should accept an explicit name and color', () => {
    assert.deepEqual(resolveAddSeedFromPositionals(['brand', '#009366']), {
      name: 'brand',
      color: '#009366',
    });
  });

  test('should generate a name when only a color is provided', () => {
    const color = '#339966';
    const resolved = resolveAddSeedFromPositionals([color]);
    assert.equal(resolved.color, color);
    assert.equal(resolved.name, generateName(parseCssColor(color)));
  });

  test('should reject too many arguments', () => {
    assert.throws(
      () => resolveAddSeedFromPositionals(['a', 'b', 'c']),
      /expected <color> or <name> <color>/,
    );
  });
});
