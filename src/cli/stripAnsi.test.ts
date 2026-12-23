import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { stripAnsi } from './stripAnsi.ts';

describe('stripAnsi', () => {
  test('should remove SGR color codes', () => {
    assert.equal(
      stripAnsi('\u001B[31margot: oops\u001B[0m\n'),
      'argot: oops\n',
    );
  });

  test('should leave plain text unchanged', () => {
    assert.equal(stripAnsi('argot: oops\n'), 'argot: oops\n');
  });
});
