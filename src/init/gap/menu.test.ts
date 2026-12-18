import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { gapMenuChoices } from './menu.ts';
import { recommendedDefaults } from '../defaults.ts';

describe('gapMenuChoices', () => {
  test('should describe semantics regeneration in config terms without populate copy', () => {
    const choices = gapMenuChoices(recommendedDefaults());
    const semantics = choices.find((c) => c.value === 'semantics');
    assert.ok(semantics);
    const text = `${semantics.name} ${semantics.description ?? ''}`;
    assert.doesNotMatch(text, /populate/i);
    assert.match(text, /semantics\.prefill/);
  });

  test('should disable regenerate primitives when there are no seeds', () => {
    const choices = gapMenuChoices(recommendedDefaults());
    const primitives = choices.find((c) => c.value === 'primitives');
    assert.ok(primitives);
    assert.equal(primitives.disabled, 'Add palette seeds first');
  });
});
