import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generateCss } from './generate.ts';
import { writeSemanticsTemplate } from './writeSemanticsTemplate.ts';
import type { ArgotConfig } from '../config/types.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-semantics-write-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

describe('writeSemanticsTemplate', () => {
  test('should write core template to the configured scaffold path', (t) => {
    const cwd = workspace(t);
    const outPath = path.join(cwd, 'styles', 'vars-semantic.css');
    const config: ArgotConfig = { scaffoldDirectory: 'styles' };

    const result = writeSemanticsTemplate(config, { outPath, root: cwd });

    assert.equal(result.written, true);
    assert.equal(result.prefilled, false);
    assert.equal(
      fs.readFileSync(outPath, 'utf8'),
      generateCss({ extended: false }),
    );
  });

  test('should prefill from semantics.prefill when enabled', (t) => {
    const cwd = workspace(t);
    const outPath = path.join(cwd, 'vars-semantic.css');
    const config: ArgotConfig = {
      palette: {
        seedColors: [{ name: 'gray', color: 'oklch(60% 0.007 250)' }],
      },
      semantics: {
        set: 'core',
        colorScheme: 'light dark',
        prefill: 'gray',
      },
    };

    const result = writeSemanticsTemplate(config, { outPath, root: cwd });

    assert.equal(result.prefilled, true);
    assert.match(
      fs.readFileSync(outPath, 'utf8'),
      /--bg-main: light-dark\(var\(--gray-2\), var\(--gray-13\)\);/,
    );
  });

  test('should not prefill when prefill option is false', (t) => {
    const cwd = workspace(t);
    const outPath = path.join(cwd, 'vars-semantic.css');
    const config: ArgotConfig = {
      palette: {
        seedColors: [{ name: 'gray', color: 'oklch(60% 0.007 250)' }],
      },
      semantics: {
        set: 'core',
        colorScheme: 'light dark',
        prefill: 'gray',
      },
    };

    const result = writeSemanticsTemplate(config, {
      outPath,
      prefill: false,
      root: cwd,
    });

    assert.equal(result.prefilled, false);
    assert.equal(
      fs.readFileSync(outPath, 'utf8'),
      generateCss({ extended: false, colorScheme: 'light dark' }),
    );
  });

  test('should dry-run without writing or prefilling', (t) => {
    const cwd = workspace(t);
    const outPath = path.join(cwd, 'vars-semantic.css');
    const config: ArgotConfig = {
      palette: {
        seedColors: [{ name: 'gray', color: 'oklch(60% 0.007 250)' }],
      },
      semantics: {
        set: 'core',
        prefill: 'gray',
      },
    };

    const result = writeSemanticsTemplate(config, {
      outPath,
      dryRun: true,
      root: cwd,
    });

    assert.equal(result.written, false);
    assert.equal(result.prefilled, false);
    assert.equal(fs.existsSync(outPath), false);
  });

  test('should not prefill when the template write is skipped', (t) => {
    const cwd = workspace(t);
    const outPath = path.join(cwd, 'vars-semantic.css');
    fs.writeFileSync(outPath, 'keep');
    const config: ArgotConfig = {
      palette: {
        seedColors: [{ name: 'gray', color: 'oklch(60% 0.007 250)' }],
      },
      semantics: { set: 'core', prefill: 'gray' },
    };

    assert.throws(() => writeSemanticsTemplate(config, { outPath, root: cwd }));

    assert.equal(fs.readFileSync(outPath, 'utf8'), 'keep');
  });
});
