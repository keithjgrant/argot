import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = path.resolve(import.meta.dirname, '../..');
const entrypoint = path.join(root, 'scripts/devCli.js');

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-init-cli-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

describe('init CLI', () => {
  test('should refuse to run when stdin is not a TTY', (t) => {
    const cwd = workspace(t);
    const result = spawnSync(process.execPath, [entrypoint, 'init'], {
      cwd,
      encoding: 'utf8',
      input: '',
    });
    assert.equal(result.status, 1);
    assert.match(result.stdout, /argot init requires an interactive terminal/);
    assert.match(result.stdout, /argot scaffold/);
    assert.equal(result.stderr, '');
  });
});
