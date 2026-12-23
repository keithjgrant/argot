import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { warnMissingPrefillSeed } from './warnMissingPrefillSeed.ts';

describe('warnMissingPrefillSeed', () => {
  test('should print a warning when the prefill scale is absent from seeds', (t) => {
    const lines: string[] = [];
    const original = console.log;
    console.log = (message?: unknown) => {
      lines.push(String(message));
    };
    t.after(() => {
      console.log = original;
    });

    warnMissingPrefillSeed({
      palette: { seedColors: [{ name: 'brand', color: '#009366' }] },
      semantics: { set: 'core', prefill: 'gray' },
    });

    assert.match(lines.join('\n'), /semantics\.prefill "gray"/);
    assert.match(lines.join('\n'), /palette\.seedColors/);
  });

  test('should stay silent when prefill matches a seed', () => {
    const lines: string[] = [];
    const original = console.log;
    console.log = (message?: unknown) => {
      lines.push(String(message));
    };

    warnMissingPrefillSeed({
      palette: {
        seedColors: [{ name: 'gray', color: 'oklch(60% 0.007 250)' }],
      },
      semantics: { set: 'core', prefill: 'gray' },
    });

    console.log = original;
    assert.equal(lines.length, 0);
  });
});
