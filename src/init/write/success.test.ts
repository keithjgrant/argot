import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { processorPathsForMessage } from './success.ts';
import { recommendedDefaults } from '../defaults.ts';

describe('processorPathsForMessage', () => {
  test('should use processor paths from config', () => {
    const config = recommendedDefaults();
    assert.deepEqual(processorPathsForMessage(config), {
      source: 'styles/index.css',
      destination: 'dist/styles.css',
    });
  });

  test('should derive processor source from scaffoldDirectory when omitted', () => {
    assert.deepEqual(
      processorPathsForMessage({ scaffoldDirectory: 'assets' }),
      {
        source: 'assets/index.css',
        destination: 'dist/styles.css',
      },
    );
  });
});
