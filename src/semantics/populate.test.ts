import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { generateCss } from './generate.ts';
import { populateSemanticColors } from './populate.ts';

describe('populateSemanticColors', () => {
  test('should fill empty slots with light-dark references', () => {
    const css = generateCss({ extended: false });
    const filled = populateSemanticColors(css, { scale: 'gray', mode: 'both' });
    assert.match(
      filled,
      /--bg-main: light-dark\(var\(--gray-2\), var\(--gray-13\)\);/,
    );
    assert.match(
      filled,
      /--text-primary: light-dark\(var\(--gray-15\), var\(--gray-1\)\);/,
    );
    assert.match(
      filled,
      /--bg-inset: light-dark\(var\(--gray-1\), var\(--gray-15\)\);/,
    );
  });

  test('should use single-mode var references when requested', () => {
    const css = generateCss({ extended: false });
    const filled = populateSemanticColors(css, {
      scale: 'brand',
      mode: 'light',
    });
    assert.match(filled, /--bg-main: var\(--brand-2\);/);
    assert.match(filled, /--text-primary: var\(--brand-15\);/);
    assert.doesNotMatch(filled, /light-dark/);
  });

  test('should not replace values that are already set', () => {
    const css = `:root {\n  --bg-main: var(--custom);\n  --text-primary: ;\n}\n`;
    const filled = populateSemanticColors(css, {
      scale: 'gray',
      mode: 'both',
    });
    assert.match(filled, /--bg-main: var\(--custom\);/);
    assert.match(
      filled,
      /--text-primary: light-dark\(var\(--gray-15\), var\(--gray-1\)\);/,
    );
  });

  test('should replace existing values when force is set', () => {
    const css = `:root {\n  --bg-main: var(--custom);\n}\n`;
    const filled = populateSemanticColors(
      css,
      { scale: 'gray', mode: 'dark' },
      { force: true },
    );
    assert.match(filled, /--bg-main: var\(--gray-13\);/);
  });
});
