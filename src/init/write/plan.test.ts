import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { planInitWrite, formatInitPlanSummary } from './plan.ts';
import { recommendedDefaults } from '../defaults.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-init-plan-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

function withCwd(t: TestContext, cwd: string, fn: () => void): void {
  const previous = process.cwd();
  process.chdir(cwd);
  t.after(() => process.chdir(previous));
  fn();
}

describe('planInitWrite', () => {
  test('should list config and scaffold paths without writing files', (t) => {
    const cwd = workspace(t);
    const config = recommendedDefaults();
    withCwd(t, cwd, () => {
      const plan = planInitWrite(config);

      assert.equal(plan.configPath, '.argot.json');
      assert.ok(plan.outputPaths.includes('styles/index.css'));
      assert.ok(plan.outputPaths.includes('demo.html'));
      assert.equal(plan.seedSummary, 'no seeds yet');
      assert.match(
        formatInitPlanSummary(plan),
        /vars-primitive\.css\s+\(no seeds yet\)/,
      );
      assert.equal(fs.existsSync(path.join(cwd, 'styles')), false);
    });
  });
});
