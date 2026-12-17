import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { applyInit } from './apply.ts';
import { recommendedDefaults } from '../defaults.ts';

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
      assert.ok(fs.existsSync(path.join(cwd, 'demo.html')));
      assert.match(
        fs.readFileSync(path.join(cwd, 'demo.html'), 'utf8'),
        /href="styles\/index\.css"/,
      );
    });
  });

  test('should prefill semantic colors from semantics.prefill config', (t) => {
    const cwd = workspace(t);
    const config = recommendedDefaults();
    config.palette = {
      seedColors: [{ name: 'gray', color: 'oklch(60% 0.007 250)' }],
    };
    config.semantics = {
      set: 'core',
      colorScheme: 'light dark',
      prefill: 'gray',
    };
    withCwd(t, cwd, () => {
      applyInit(config);
      const semantics = fs.readFileSync(
        path.join(cwd, 'styles/vars-semantic.css'),
        'utf8',
      );
      assert.match(
        semantics,
        /--bg-main: light-dark\(var\(--gray-2\), var\(--gray-13\)\);/,
      );
      const saved = JSON.parse(
        fs.readFileSync(path.join(cwd, '.argot.json'), 'utf8'),
      );
      assert.equal(saved.semantics.prefill, 'gray');
    });
  });

  test('should skip existing scaffold files when skipPaths is set', (t) => {
    const cwd = workspace(t);
    const config = recommendedDefaults();
    fs.mkdirSync(path.join(cwd, 'styles'), { recursive: true });
    fs.writeFileSync(path.join(cwd, 'styles', 'index.css'), 'keep index');
    const skipPaths = new Set([path.resolve(cwd, 'styles', 'index.css')]);

    withCwd(t, cwd, () => {
      applyInit(config, cwd, { skipPaths });
      assert.equal(
        fs.readFileSync(path.join(cwd, 'styles', 'index.css'), 'utf8'),
        'keep index',
      );
      assert.ok(fs.existsSync(path.join(cwd, 'styles', 'reset.css')));
    });
  });

  test('should leave skipped semantics file unchanged when prefill is configured', (t) => {
    const cwd = workspace(t);
    const config = recommendedDefaults();
    config.palette = {
      seedColors: [{ name: 'gray', color: 'oklch(60% 0.007 250)' }],
    };
    config.semantics = {
      set: 'core',
      colorScheme: 'light dark',
      prefill: 'gray',
    };
    fs.mkdirSync(path.join(cwd, 'styles'), { recursive: true });
    const semanticsPath = path.join(cwd, 'styles', 'vars-semantic.css');
    fs.writeFileSync(semanticsPath, 'keep semantics');
    const skipPaths = new Set([path.resolve(semanticsPath)]);

    withCwd(t, cwd, () => {
      applyInit(config, cwd, { skipPaths });
      assert.equal(fs.readFileSync(semanticsPath, 'utf8'), 'keep semantics');
    });
  });

  test('should overwrite scaffold paths listed in forcePaths', (t) => {
    const cwd = workspace(t);
    const config = recommendedDefaults();
    fs.mkdirSync(path.join(cwd, 'styles'), { recursive: true });
    fs.writeFileSync(path.join(cwd, 'styles', 'layout.css'), 'keep layout');
    const forcePaths = new Set([path.resolve(cwd, 'styles', 'layout.css')]);

    withCwd(t, cwd, () => {
      applyInit(config, cwd, { forcePaths });
      assert.notEqual(
        fs.readFileSync(path.join(cwd, 'styles', 'layout.css'), 'utf8'),
        'keep layout',
      );
    });
  });
});
