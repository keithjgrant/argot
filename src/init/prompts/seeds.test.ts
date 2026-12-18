import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCssColor } from '../../palette/parseCssColor.ts';
import { deriveNeutralSeed, NEUTRAL_SEED_CHROMA } from './seeds.ts';

describe('deriveNeutralSeed', () => {
  test('should use 0.007 chroma and the seed hue', () => {
    const first = parseCssColor('#009366');
    const seed = deriveNeutralSeed(first, 'gray');
    assert.equal(typeof seed === 'string' ? undefined : seed.name, 'gray');
    const parsed = parseCssColor(typeof seed === 'string' ? seed : seed.color);
    assert.ok(Math.abs(parsed.h - first.h) < 0.01);
    assert.ok(Math.abs(parsed.c - NEUTRAL_SEED_CHROMA) < 1e-6);
    assert.ok(Math.abs(parsed.l - first.l) < 0.001);
  });
});
