import chalk from 'chalk';
import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { stripAnsi } from '../cli/stripAnsi.ts';
import {
  DEFAULT_SWATCH_CHAR,
  formatColorSwatch,
  formatSeedLabel,
} from './formatColorSwatch.ts';

describe('formatColorSwatch', () => {
  test('should render a block swatch for a css color', () => {
    const swatch = formatColorSwatch('#009366');
    assert.equal(stripAnsi(swatch), DEFAULT_SWATCH_CHAR);
    if (chalk.level > 0) {
      assert.notEqual(swatch, DEFAULT_SWATCH_CHAR);
    }
  });

  test('should return an empty string for invalid colors', () => {
    assert.equal(formatColorSwatch('not-a-color'), '');
  });
});

describe('formatSeedLabel', () => {
  test('should prefix the seed name with a swatch', () => {
    const label = formatSeedLabel('brand', '#009366');
    assert.match(
      stripAnsi(label),
      new RegExp(`^${DEFAULT_SWATCH_CHAR} brand$`),
    );
  });
});
