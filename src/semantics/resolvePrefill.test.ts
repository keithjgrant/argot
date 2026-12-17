import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  pickDefaultPrefillScale,
  prefillScaleIsMissing,
  semanticPrefillRequest,
} from './resolvePrefill.ts';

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

describe('semanticPrefillRequest', () => {
  test('should return undefined when prefill is disabled', () => {
    const config = {
      palette: { seedColors: [{ name: 'gray', color: '#888' }] },
      semantics: { set: 'core' as const, prefill: false as const },
    };
    assert.equal(semanticPrefillRequest(config), undefined);
  });

  test('should use the named seed and colorScheme for populate mode', () => {
    const config = {
      palette: {
        seedColors: [{ name: 'gray', color: 'oklch(60% 0.007 250)' }],
      },
      semantics: {
        set: 'core' as const,
        prefill: 'gray',
        colorScheme: 'light' as const,
      },
    };
    assert.deepEqual(semanticPrefillRequest(config), {
      scale: 'gray',
      mode: 'light',
    });
  });

  test('should report a missing prefill scale', () => {
    const config = {
      palette: { seedColors: [{ name: 'brand', color: '#009366' }] },
      semantics: { set: 'core' as const, prefill: 'gray' },
    };
    assert.equal(prefillScaleIsMissing(config), true);
    assert.equal(semanticPrefillRequest(config), undefined);
  });

  test('should default colorScheme to light dark for dual populate mode', () => {
    const config = {
      palette: {
        seedColors: [{ name: 'stone', color: 'oklch(60% 0.007 250)' }],
      },
      semantics: { set: 'core' as const, prefill: 'stone' },
    };
    assert.deepEqual(semanticPrefillRequest(config), {
      scale: 'stone',
      mode: 'both',
    });
  });
});
