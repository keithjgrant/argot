import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { recommendedDefaults } from './defaults.ts';

describe('recommendedDefaults', () => {
  test('should use core semantics and default processor paths', () => {
    assert.deepEqual(recommendedDefaults(), {
      scaffoldDirectory: 'styles',
      processor: {
        source: 'styles/index.css',
        destination: 'dist/styles.css',
      },
      palette: { seedColors: [] },
      semantics: { set: 'core', colorScheme: 'light dark', prefill: false },
    });
  });
});
