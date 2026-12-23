import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  buildInitWriteDispositions,
  existingInitOutputPaths,
} from './overwrites.ts';
import { planInitWrite } from './plan.ts';
import { recommendedDefaults } from '../defaults.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-init-overwrite-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

describe('existingInitOutputPaths', () => {
  test('should list only scaffold paths that already exist', (t) => {
    const cwd = workspace(t);
    const config = recommendedDefaults();
    const plan = planInitWrite(config, cwd);
    fs.mkdirSync(path.join(cwd, 'styles'), { recursive: true });
    fs.writeFileSync(path.join(cwd, 'styles', 'index.css'), 'keep');

    const existing = existingInitOutputPaths(plan, cwd);
    assert.deepEqual(existing, [path.resolve(cwd, 'styles', 'index.css')]);
  });
});

describe('buildInitWriteDispositions', () => {
  test('should place skipped and overwritten paths into separate sets', () => {
    const conflicts = ['/a.css', '/b.css', '/c.css'];
    const dispositions = buildInitWriteDispositions(conflicts, [
      'skip',
      'overwrite',
      'skip',
    ]);

    assert.equal(dispositions.cancelled, false);
    assert.deepEqual(dispositions.skipPaths, new Set(['/a.css', '/c.css']));
    assert.deepEqual(dispositions.forcePaths, new Set(['/b.css']));
  });

  test('should cancel with partial dispositions when cancel is chosen', () => {
    const conflicts = ['/a.css', '/b.css', '/c.css'];
    const dispositions = buildInitWriteDispositions(conflicts, [
      'overwrite',
      'cancel',
    ]);

    assert.equal(dispositions.cancelled, true);
    assert.deepEqual(dispositions.forcePaths, new Set(['/a.css']));
    assert.deepEqual(dispositions.skipPaths, new Set());
  });

  test('should return empty sets when there are no conflicts', () => {
    const dispositions = buildInitWriteDispositions([], []);

    assert.equal(dispositions.cancelled, false);
    assert.equal(dispositions.forcePaths.size, 0);
    assert.equal(dispositions.skipPaths.size, 0);
  });
});
