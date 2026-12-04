import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  assertWritableOutputFile,
  writeOutput,
  writeOutputFile,
} from './writeOutput.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-safe-write-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

describe('assertWritableOutputFile', () => {
  test('should allow missing paths', (t) => {
    const cwd = workspace(t);
    assertWritableOutputFile(path.join(cwd, 'new.css'), { force: false });
  });

  test('should refuse existing files without force', (t) => {
    const existing = path.join(workspace(t), 'existing.css');
    fs.writeFileSync(existing, 'keep');
    assert.throws(
      () => assertWritableOutputFile(existing, { force: false }),
      /already exists/,
    );
  });

  test('should allow existing files with force', (t) => {
    const existing = path.join(workspace(t), 'existing.css');
    fs.writeFileSync(existing, 'keep');
    assertWritableOutputFile(existing, { force: true });
  });

  test('should refuse directory outputs', (t) => {
    const cwd = workspace(t);
    assert.throws(
      () => assertWritableOutputFile(cwd, { force: true }),
      /non-regular file/,
    );
  });

  test('should refuse symlink outputs', (t) => {
    const cwd = workspace(t);
    const target = path.join(cwd, 'target.css');
    const link = path.join(cwd, 'link.css');
    fs.writeFileSync(target, 'keep');
    fs.symlinkSync(target, link);
    assert.throws(
      () => assertWritableOutputFile(link, { force: true }),
      /non-regular file/,
    );
  });
});

describe('writeOutput', () => {
  test('should create parent directories', (t) => {
    const cwd = workspace(t);
    const output = path.join(cwd, 'nested/out.css');
    writeOutput(output, 'body {}');
    assert.equal(fs.existsSync(path.dirname(output)), true);
    assert.equal(fs.readFileSync(output, 'utf8'), 'body {}');
  });

  test('should dry-run without creating directories', (t) => {
    const cwd = workspace(t);
    const output = path.join(cwd, 'nested/out.css');
    const result = writeOutput(output, 'body {}', { dryRun: true });
    assert.equal(result.written, false);
    assert.equal(fs.existsSync(path.join(cwd, 'nested')), false);
  });

  test('should write when skipAssert is set', (t) => {
    const cwd = workspace(t);
    const output = path.join(cwd, 'out.css');
    writeOutput(output, 'first', { skipAssert: true });
    assert.equal(fs.readFileSync(output, 'utf8'), 'first');
  });

  test('should replace existing files with force and skipAssert', (t) => {
    const existing = path.join(workspace(t), 'existing.css');
    fs.writeFileSync(existing, 'keep');
    writeOutput(existing, 'new', { force: true, skipAssert: true });
    assert.equal(fs.readFileSync(existing, 'utf8'), 'new');
  });
});

describe('writeOutputFile', () => {
  test('should create new files with exclusive create when force is false', (t) => {
    const output = path.join(workspace(t), 'new.css');
    writeOutputFile(output, 'created');
    assert.equal(fs.readFileSync(output, 'utf8'), 'created');
  });
});
