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
});
