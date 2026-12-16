import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { gapMenuChoices } from './gapMenu.ts';
import { recommendedDefaults } from './defaults.ts';

describe('gapMenuChoices', () => {
  test('should omit prefill when there are no palette seeds', () => {
    const choices = gapMenuChoices(recommendedDefaults());
    assert.equal(
      choices.some((choice) => choice.value === 'prefill'),
      false,
    );
  });

  test('should include prefill when seeds exist', () => {
    const config = recommendedDefaults();
    config.palette = {
      version: 1,
      seedColors: [{ name: 'brand', color: '#009366' }],
    };
    const choices = gapMenuChoices(config);
    assert.equal(
      choices.some((choice) => choice.value === 'prefill'),
      true,
    );
  });
});
