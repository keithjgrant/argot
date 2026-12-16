import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { defaultProcessorPaths } from './paths.ts';

describe('defaultProcessorPaths', () => {
  test('should derive entry CSS from the styles directory', () => {
    assert.deepEqual(defaultProcessorPaths('assets'), {
      source: 'assets/index.css',
      destination: 'dist/styles.css',
    });
  });
});
