import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generatePaletteCss } from '../palette/render.ts';
import { generateCss } from '../semantics/generate.ts';
import { writeScaffold } from './writeScaffold.ts';
import type { ArgotConfig } from '../config/types.ts';

const paletteDefinition = {
  version: 1 as const,
  seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
};

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-scaffold-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

describe('writeScaffold', () => {
  test('should write scaffold templates, primitives, and semantics', (t) => {
    const cwd = workspace(t);
    const result = writeScaffold(cwd);
    assert.deepEqual(
      result.files.map((file) => file.path),
      [
        'index.css',
        'reset.css',
        'base.css',
        'layout.css',
        'modules/index.css',
        'vars-primitive.css',
        'vars-semantic.css',
      ].map((file) => path.resolve(cwd, file)),
    );
    assert.ok(result.files.every((file) => file.written));
    assert.match(
      fs.readFileSync(path.join(cwd, 'index.css'), 'utf8'),
      /@layer/,
    );
    assert.equal(
      fs.readFileSync(path.join(cwd, 'vars-primitive.css'), 'utf8'),
      generatePaletteCss({}),
    );
    assert.equal(
      fs.readFileSync(path.join(cwd, 'vars-semantic.css'), 'utf8'),
      generateCss({ extended: false }),
    );
  });

  test('should write color-scheme when semantics.colorScheme is set', (t) => {
    const cwd = workspace(t);
    writeScaffold(cwd, {
      semantics: { set: 'core', colorScheme: 'dark light' },
    });
    assert.match(
      fs.readFileSync(path.join(cwd, 'vars-semantic.css'), 'utf8'),
      /^:root \{\n {2}color-scheme: dark light;\n/,
    );
  });

  test('should prefill semantic colors when semantics.prefill is enabled', (t) => {
    const cwd = workspace(t);
    const config: ArgotConfig = {
      palette: {
        version: 1,
        seedColors: [{ name: 'gray', color: 'oklch(60% 0.007 250)' }],
      },
      semantics: {
        set: 'core',
        colorScheme: 'light dark',
        prefill: 'gray',
      },
    };
    writeScaffold(cwd, config);
    const semantics = fs.readFileSync(
      path.join(cwd, 'vars-semantic.css'),
      'utf8',
    );
    assert.match(
      semantics,
      /--bg-main: light-dark\(var\(--gray-2\), var\(--gray-13\)\);/,
    );
  });

  test('should use palette and semantics settings from config', (t) => {
    const cwd = workspace(t);
    const config: ArgotConfig = {
      palette: paletteDefinition,
      semantics: { set: 'extended' },
    };
    writeScaffold(cwd, config);
    assert.equal(
      fs.readFileSync(path.join(cwd, 'vars-primitive.css'), 'utf8'),
      generatePaletteCss(paletteDefinition),
    );
    assert.equal(
      fs.readFileSync(path.join(cwd, 'vars-semantic.css'), 'utf8'),
      generateCss({ extended: true }),
    );
  });

  test('should refuse to overwrite without force', (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(path.join(cwd, 'index.css'), 'keep');
    assert.throws(() => writeScaffold(cwd), /already exists/);
    assert.equal(fs.readFileSync(path.join(cwd, 'index.css'), 'utf8'), 'keep');
  });

  test('should dry-run without creating files', (t) => {
    const cwd = workspace(t);
    const result = writeScaffold(cwd, {}, { dryRun: true });
    assert.ok(result.files.every((file) => file.written === false));
    assert.equal(fs.readdirSync(cwd).length, 0);
  });

  test('should write only missing files when missingOnly is set', (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(path.join(cwd, 'index.css'), 'keep index');
    fs.mkdirSync(path.join(cwd, 'modules'), { recursive: true });
    fs.writeFileSync(path.join(cwd, 'modules/index.css'), 'keep modules');

    const result = writeScaffold(cwd, {}, { missingOnly: true });
    const written = result.files.filter((file) => file.written);
    assert.ok(written.length > 0);
    assert.ok(written.length < result.files.length);
    assert.equal(
      fs.readFileSync(path.join(cwd, 'index.css'), 'utf8'),
      'keep index',
    );
    assert.ok(fs.existsSync(path.join(cwd, 'reset.css')));
  });

  test('should dry-run while refusing existing files without force', (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(path.join(cwd, 'layout.css'), 'keep');
    assert.throws(
      () => writeScaffold(cwd, {}, { dryRun: true }),
      /already exists/,
    );
  });

  test('should skip paths listed in skipPaths', (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(path.join(cwd, 'index.css'), 'keep index');
    const skipPaths = new Set([path.resolve(cwd, 'index.css')]);
    const result = writeScaffold(cwd, {}, { skipPaths });
    const index = result.files.find(
      (file) => file.path === path.resolve(cwd, 'index.css'),
    );
    assert.equal(index?.written, false);
    assert.equal(
      fs.readFileSync(path.join(cwd, 'index.css'), 'utf8'),
      'keep index',
    );
    assert.ok(fs.existsSync(path.join(cwd, 'reset.css')));
  });

  test('should overwrite paths listed in forcePaths', (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(path.join(cwd, 'layout.css'), 'keep');
    const forcePaths = new Set([path.resolve(cwd, 'layout.css')]);
    writeScaffold(cwd, {}, { forcePaths });
    assert.notEqual(
      fs.readFileSync(path.join(cwd, 'layout.css'), 'utf8'),
      'keep',
    );
  });
});
