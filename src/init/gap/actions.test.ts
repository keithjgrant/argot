import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { gapScaffoldMissing } from './actions.ts';
import { recommendedDefaults } from '../defaults.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-gap-actions-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

async function inCwd(
  t: TestContext,
  cwd: string,
  fn: () => void | Promise<void>,
): Promise<void> {
  const previous = process.cwd();
  process.chdir(cwd);
  t.after(() => process.chdir(previous));
  await fn();
}

describe('gapScaffoldMissing', () => {
  test('should write missing demo.html with other scaffold files', async (t) => {
    const cwd = workspace(t);
    const config = recommendedDefaults();
    fs.mkdirSync(path.join(cwd, 'styles'), { recursive: true });
    fs.writeFileSync(path.join(cwd, 'styles', 'index.css'), 'keep');

    await inCwd(t, cwd, async () => {
      await gapScaffoldMissing(config);
    });

    assert.ok(fs.existsSync(path.join(cwd, 'demo.html')));
    assert.ok(fs.existsSync(path.join(cwd, 'styles', 'reset.css')));
    assert.equal(
      fs.readFileSync(path.join(cwd, 'styles', 'index.css'), 'utf8'),
      'keep',
    );
  });
});
