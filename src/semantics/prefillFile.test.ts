import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { generateCss } from './generate.ts';
import { populateSemanticColors } from './populate.ts';
import { writePopulatedSemantics } from './prefillFile.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-prefill-file-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

function withCwd(t: TestContext, cwd: string, fn: () => void): void {
  const previous = process.cwd();
  process.chdir(cwd);
  t.after(() => process.chdir(previous));
  fn();
}

describe('writePopulatedSemantics', () => {
  test('should skip writing when existing values leave populate unchanged', (t) => {
    const cwd = workspace(t);
    const outPath = path.join(cwd, 'vars-semantic.css');
    const filled = populateSemanticColors(generateCss({ extended: false }), {
      scale: 'gray',
      mode: 'both',
    });
    fs.writeFileSync(outPath, filled);
    const mtimeBefore = fs.statSync(outPath).mtimeMs;

    withCwd(t, cwd, () => {
      const result = writePopulatedSemantics(
        outPath,
        {},
        { scale: 'gray', mode: 'both' },
      );
      assert.equal(result.unchanged, true);
      assert.equal(result.written, false);
      assert.equal(fs.statSync(outPath).mtimeMs, mtimeBefore);
    });
  });

  test('should write when populate fills empty slots', (t) => {
    const cwd = workspace(t);
    const outPath = path.join(cwd, 'vars-semantic.css');
    fs.writeFileSync(outPath, generateCss({ extended: false }));

    withCwd(t, cwd, () => {
      const result = writePopulatedSemantics(
        outPath,
        {},
        { scale: 'gray', mode: 'both' },
      );
      assert.equal(result.unchanged, false);
      assert.equal(result.written, true);
      assert.match(
        fs.readFileSync(outPath, 'utf8'),
        /--bg-main: light-dark\(var\(--gray-2\), var\(--gray-13\)\);/,
      );
    });
  });

  test('should report unchanged without writing on dry-run', (t) => {
    const cwd = workspace(t);
    const outPath = path.join(cwd, 'vars-semantic.css');
    const filled = populateSemanticColors(generateCss({ extended: false }), {
      scale: 'gray',
      mode: 'both',
    });
    fs.writeFileSync(outPath, filled);

    withCwd(t, cwd, () => {
      const result = writePopulatedSemantics(
        outPath,
        {},
        { scale: 'gray', mode: 'both' },
        { dryRun: true },
      );
      assert.equal(result.unchanged, true);
      assert.equal(result.written, false);
    });
  });
});
