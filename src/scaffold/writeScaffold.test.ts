import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generatePaletteCss } from '../palette/render.ts';
import { generateCss } from '../semantics/generate.ts';
import { buildScaffold } from './writeScaffold.ts';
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
    const result = buildScaffold(cwd);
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

  test('should use palette and semantics settings from config', (t) => {
    const cwd = workspace(t);
    const config: ArgotConfig = {
      palette: paletteDefinition,
      semantics: { set: 'extended' },
    };
    buildScaffold(cwd, config);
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
    assert.throws(() => buildScaffold(cwd), /already exists/);
    assert.equal(fs.readFileSync(path.join(cwd, 'index.css'), 'utf8'), 'keep');
  });

  test('should dry-run without creating files', (t) => {
    const cwd = workspace(t);
    const result = buildScaffold(cwd, {}, { dryRun: true });
    assert.ok(result.files.every((file) => file.written === false));
    assert.equal(fs.readdirSync(cwd).length, 0);
  });

  test('should dry-run while refusing existing files without force', (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(path.join(cwd, 'layout.css'), 'keep');
    assert.throws(
      () => buildScaffold(cwd, {}, { dryRun: true }),
      /already exists/,
    );
  });
});
