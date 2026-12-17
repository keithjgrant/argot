import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { colorSchemeToPrefillMode } from './colorScheme.ts';

describe('colorSchemeToPrefillMode', () => {
  test('should map single schemes to light or dark populate mode', () => {
    assert.equal(colorSchemeToPrefillMode('light'), 'light');
    assert.equal(colorSchemeToPrefillMode('dark'), 'dark');
  });

  test('should map dual schemes to both populate mode', () => {
    assert.equal(colorSchemeToPrefillMode('light dark'), 'both');
    assert.equal(colorSchemeToPrefillMode('dark light'), 'both');
  });
});
