import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { resolveConfigWriteTarget } from './resolveConfigWriteTarget.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-config-target-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

describe('resolveConfigWriteTarget', () => {
  test('should default to a new .argot.json when no config exists', (t) => {
    const cwd = workspace(t);
    const target = resolveConfigWriteTarget(cwd);
    assert.deepEqual(target, {
      kind: 'json',
      path: path.join(cwd, '.argot.json'),
    });
  });

  test('should prefer package.json when it already has an argot key', (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(
      path.join(cwd, 'package.json'),
      JSON.stringify({ name: 'app', argot: { scaffoldDirectory: 'css' } }),
    );
    fs.writeFileSync(path.join(cwd, '.argot.json'), '{}');
    const target = resolveConfigWriteTarget(cwd);
    assert.deepEqual(target, {
      kind: 'package.json',
      path: path.join(cwd, 'package.json'),
    });
  });

  test('should use .argot.json when package.json has no argot key', (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(
      path.join(cwd, 'package.json'),
      JSON.stringify({ name: 'app' }),
    );
    const argotPath = path.join(cwd, '.argot.json');
    fs.writeFileSync(argotPath, '{}');
    const target = resolveConfigWriteTarget(cwd);
    assert.deepEqual(target, { kind: 'json', path: argotPath });
  });

  test('should default to .argot.json when only package.json exists without argot', (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(
      path.join(cwd, 'package.json'),
      JSON.stringify({ name: 'app' }),
    );
    const target = resolveConfigWriteTarget(cwd);
    assert.deepEqual(target, {
      kind: 'json',
      path: path.join(cwd, '.argot.json'),
    });
  });

  test('should use argot.json when it is the only config file', (t) => {
    const cwd = workspace(t);
    const configPath = path.join(cwd, 'argot.json');
    fs.writeFileSync(configPath, '{}');
    const target = resolveConfigWriteTarget(cwd);
    assert.deepEqual(target, { kind: 'json', path: configPath });
  });
});
