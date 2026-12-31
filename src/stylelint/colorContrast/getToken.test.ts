import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { getToken } from './getToken.ts';
import type { TokenSection } from '../../semantics/load-tokens.ts';

describe('getToken', () => {
  const tokens: TokenSection[] = [
    {
      file: 'color-text.json',
      label: 'color — text',
      tokens: [
        {
          name: '--text-primary',
          value: '',
          tier: 'core',
          type: 'color',
          usage: '',
          description: '',
          pairsWith: ['bg-main', 'bg-raised', 'bg-inset'],
        },
        {
          name: '--brand-secondary',
          value: '',
          tier: 'core',
          type: 'color',
          usage: '',
          description: '',
        },
      ],
    },
    {
      file: 'color-bg.json',
      label: 'color - background',
      tokens: [
        {
          name: '--bg-main',
          value: '',
          tier: 'core',
          type: 'color',
          usage: '',
          description: '',
        },
      ],
    },
  ];

  test('should return token', () => {
    assert.deepEqual(getToken('--text-primary', tokens), tokens[0].tokens[0]);
  });

  test('should return token from second group', () => {
    assert.deepEqual(getToken('--bg-main', tokens), tokens[1].tokens[0]);
  });

  test('should return null for no match', () => {
    assert.equal(getToken('--text-custom', tokens), null);
  });
});
