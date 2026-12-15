import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { applyInit } from './apply.ts';
import { recommendedDefaults } from './defaults.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-init-apply-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

function withCwd(t: TestContext, cwd: string, fn: () => void): void {
  const previous = process.cwd();
  process.chdir(cwd);
  t.after(() => process.chdir(previous));
  fn();
}

describe('applyInit', () => {
  test('should write config and scaffold files', (t) => {
    const cwd = workspace(t);
    const config = recommendedDefaults();
    config.palette = {
      version: 1,
      seedColors: [{ name: 'brand', color: '#009366' }],
    };

    withCwd(t, cwd, () => {
      const result = applyInit(config);
      assert.equal(result.configPath, '.argot.json');
      assert.ok(result.files.some((file) => file.path === 'styles/index.css'));

      const saved = JSON.parse(
        fs.readFileSync(path.join(cwd, '.argot.json'), 'utf8'),
      );
      assert.equal(saved.scaffoldDirectory, 'styles');
      assert.deepEqual(saved.palette.seedColors, [
        { name: 'brand', color: '#009366' },
      ]);
      assert.ok(fs.existsSync(path.join(cwd, 'styles/vars-primitive.css')));
      assert.ok(fs.existsSync(path.join(cwd, 'styles/vars-semantic.css')));
    });
  });
});
