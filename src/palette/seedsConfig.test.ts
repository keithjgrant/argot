import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addSeedToConfig,
  removeSeedFromConfig,
  resolvedSeedNames,
  resolvedSeedsWithColors,
} from './seedsConfig.ts';

const baseConfig = {
  palette: {
    version: 1 as const,
    seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
  },
};

describe('resolvedSeedsWithColors', () => {
  test('should pair normalized names with config color strings', () => {
    assert.deepEqual(resolvedSeedsWithColors(baseConfig), [
      { name: 'brand', color: 'oklch(60% 0.2 250)' },
    ]);
  });
});

describe('addSeedToConfig', () => {
  test('should append a validated seed', () => {
    const next = addSeedToConfig(baseConfig, 'accent', '#336699');
    assert.deepEqual(resolvedSeedNames(next), ['brand', 'accent']);
  });
});

describe('removeSeedFromConfig', () => {
  test('should remove a seed by name', () => {
    const next = removeSeedFromConfig(baseConfig, 'brand');
    assert.deepEqual(resolvedSeedNames(next), []);
  });

  test('should reject unknown seed names', () => {
    assert.throws(
      () => removeSeedFromConfig(baseConfig, 'missing'),
      /Seed not found: missing/,
    );
  });
});
