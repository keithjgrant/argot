import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { writeArgotConfig } from './writeArgotConfig.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-write-config-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

describe('writeArgotConfig', () => {
  test('should create .argot.json with the merged config', (t) => {
    const cwd = workspace(t);
    const target = {
      kind: 'json' as const,
      path: path.join(cwd, '.argot.json'),
    };
    const written = writeArgotConfig(target, {
      scaffoldDirectory: 'styles',
      semantics: { set: 'core' },
    });
    assert.deepEqual(written, {
      scaffoldDirectory: 'styles',
      semantics: { set: 'core' },
    });
    assert.deepEqual(JSON.parse(fs.readFileSync(target.path, 'utf8')), written);
  });

  test('should merge nested palette fields into an existing JSON config', (t) => {
    const cwd = workspace(t);
    const target = {
      kind: 'json' as const,
      path: path.join(cwd, '.argot.json'),
    };
    fs.writeFileSync(
      target.path,
      JSON.stringify({
        scaffoldDirectory: 'styles',
        palette: { seedColors: [{ name: 'brand', color: '#009366' }] },
      }),
    );
    writeArgotConfig(target, {
      palette: { output: 'styles/vars-primitive.css' },
    });
    assert.deepEqual(JSON.parse(fs.readFileSync(target.path, 'utf8')), {
      scaffoldDirectory: 'styles',
      palette: {
        seedColors: [{ name: 'brand', color: '#009366' }],
        output: 'styles/vars-primitive.css',
      },
    });
  });

  test('should update the argot key in package.json', (t) => {
    const cwd = workspace(t);
    const target = {
      kind: 'package.json' as const,
      path: path.join(cwd, 'package.json'),
    };
    fs.writeFileSync(
      target.path,
      JSON.stringify({ name: 'app', type: 'module', argot: {} }, null, 2),
    );
    writeArgotConfig(target, { scaffoldDirectory: 'assets' });
    const pkg = JSON.parse(fs.readFileSync(target.path, 'utf8'));
    assert.equal(pkg.name, 'app');
    assert.deepEqual(pkg.argot, { scaffoldDirectory: 'assets' });
  });
});
