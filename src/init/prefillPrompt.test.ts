import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { pickDefaultPrefillScale } from './prefillPrompt.ts';

describe('pickDefaultPrefillScale', () => {
  test('should prefer a seed named gray', () => {
    const config = {
      palette: {
        seedColors: [
          { name: 'brand', color: '#009366' },
          { name: 'gray', color: 'oklch(60% 0.007 250)' },
        ],
      },
    };
    assert.equal(pickDefaultPrefillScale(config), 'gray');
  });

  test('should prefer a low-chroma seed when gray is absent', () => {
    const config = {
      palette: {
        seedColors: [
          { name: 'brand', color: '#009366' },
          { name: 'stone', color: 'oklch(60% 0.007 250)' },
        ],
      },
    };
    assert.equal(pickDefaultPrefillScale(config), 'stone');
  });
});
