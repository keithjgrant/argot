import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { stripAnsi } from '../../cli/stripAnsi.ts';
import { formatInitStatus } from './status.ts';
import { recommendedDefaults } from '../defaults.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-init-status-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

describe('formatInitStatus', () => {
  test('should list config, seeds, and file presence', (t) => {
    const cwd = workspace(t);
    const config = recommendedDefaults();
    config.palette = {
      version: 1,
      seedColors: [{ name: 'brand', color: '#009366' }],
    };
    fs.writeFileSync(path.join(cwd, '.argot.json'), JSON.stringify(config));
    fs.mkdirSync(path.join(cwd, 'styles'), { recursive: true });
    fs.writeFileSync(path.join(cwd, 'styles/index.css'), '@layer base;');

    const status = stripAnsi(formatInitStatus(config, cwd));
    assert.match(status, /Config: \.argot\.json/);
    assert.match(status, /Palette seeds: █ brand/);
    assert.match(status, /styles\/index\.css/);
    assert.match(status, /styles\/reset\.css/);
  });
});
