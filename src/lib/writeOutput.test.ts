import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  assertPathInsideRoot,
  assertWritableOutputFile,
  outputPathExists,
  writeOutput,
  writeOutputFile,
} from './writeOutput.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-safe-write-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

describe('assertPathInsideRoot', () => {
  test('should allow paths inside the root', (t) => {
    const root = workspace(t);
    assertPathInsideRoot(path.join(root, 'nested/out.css'), root);
  });

  test('should allow the root path itself', (t) => {
    const root = workspace(t);
    assertPathInsideRoot(root, root);
  });

  test('should refuse parent-relative escapes', (t) => {
    const root = workspace(t);
    assert.throws(
      () => assertPathInsideRoot(path.resolve(root, '../outside.css'), root),
      /outside root/,
    );
  });

  test('should refuse absolute paths outside the root', (t) => {
    const root = workspace(t);
    const outside = path.join(os.tmpdir(), 'argot-outside-root.css');
    assert.throws(() => assertPathInsideRoot(outside, root), /outside root/);
  });

  test('should allow paths when root prefixes differ only by symlinks', (t) => {
    const root = workspace(t);
    const canonicalRoot = fs.realpathSync(root);
    if (canonicalRoot === root) {
      t.skip('tmpdir is not behind a symlink prefix on this host');
      return;
    }
    assertPathInsideRoot(root, canonicalRoot);
    assertPathInsideRoot(path.join(root, 'nested/out.css'), canonicalRoot);
    assertPathInsideRoot(canonicalRoot, root);
  });
});

describe('outputPathExists', () => {
  test('should return false when the path is missing', (t) => {
    const root = workspace(t);
    assert.equal(outputPathExists(path.join(root, 'missing.css')), false);
  });

  test('should return true when any filesystem entry exists', (t) => {
    const root = workspace(t);
    const existing = path.join(root, 'existing.css');
    fs.writeFileSync(existing, '');
    assert.equal(outputPathExists(existing), true);
  });
});

describe('assertWritableOutputFile', () => {
  test('should allow missing paths', (t) => {
    const root = workspace(t);
    assertWritableOutputFile(path.join(root, 'new.css'), {
      force: false,
      root,
    });
  });

  test('should refuse overwriting existing files without force', (t) => {
    const root = workspace(t);
    const existing = path.join(root, 'existing.css');
    fs.writeFileSync(existing, 'keep');
    assert.throws(
      () => assertWritableOutputFile(existing, { force: false, root }),
      /already exists/,
    );
  });

  test('should allow overwriting existing files with force', (t) => {
    const root = workspace(t);
    const existing = path.join(root, 'existing.css');
    fs.writeFileSync(existing, 'keep');
    assertWritableOutputFile(existing, { force: true, root });
  });

  test('should refuse directory outputs', (t) => {
    const root = workspace(t);
    assert.throws(
      () => assertWritableOutputFile(root, { force: true, root }),
      /non-regular file/,
    );
  });

  test('should refuse symlink outputs', (t) => {
    const root = workspace(t);
    const target = path.join(root, 'target.css');
    const link = path.join(root, 'link.css');
    fs.writeFileSync(target, 'keep');
    fs.symlinkSync(target, link);
    assert.throws(
      () => assertWritableOutputFile(link, { force: true, root }),
      /non-regular file/,
    );
  });

  test('should refuse paths outside root', (t) => {
    const root = workspace(t);
    assert.throws(
      () =>
        assertWritableOutputFile(path.resolve(root, '../escape.css'), {
          force: true,
          root,
        }),
      /outside root/,
    );
  });
});

describe('writeOutput', () => {
  test('should create parent directories', (t) => {
    const root = workspace(t);
    const output = path.join(root, 'nested/out.css');
    writeOutput(output, 'body {}', { root });
    assert.equal(fs.existsSync(path.dirname(output)), true);
    assert.equal(fs.readFileSync(output, 'utf8'), 'body {}');
  });

  test('should dry-run without creating directories', (t) => {
    const root = workspace(t);
    const output = path.join(root, 'nested/out.css');
    const result = writeOutput(output, 'body {}', { dryRun: true, root });
    assert.equal(result.written, false);
    assert.equal(fs.existsSync(path.join(root, 'nested')), false);
  });

  test('should write when skipAssert is set', (t) => {
    const root = workspace(t);
    const output = path.join(root, 'out.css');
    writeOutput(output, 'first', { skipAssert: true, root });
    assert.equal(fs.readFileSync(output, 'utf8'), 'first');
  });

  test('should replace existing files with force and skipAssert', (t) => {
    const root = workspace(t);
    const existing = path.join(root, 'existing.css');
    fs.writeFileSync(existing, 'keep');
    writeOutput(existing, 'new', { force: true, skipAssert: true, root });
    assert.equal(fs.readFileSync(existing, 'utf8'), 'new');
  });

  test('should refuse parent-relative escapes', (t) => {
    const root = workspace(t);
    assert.throws(
      () => writeOutput(path.join(root, '../escape.css'), 'nope', { root }),
      /outside root/,
    );
    assert.equal(fs.existsSync(path.resolve(root, '../escape.css')), false);
  });

  test('should refuse absolute paths outside root', (t) => {
    const root = workspace(t);
    const outside = path.join(os.tmpdir(), `argot-escape-${process.pid}.css`);
    t.after(() => fs.rmSync(outside, { force: true }));
    assert.throws(() => writeOutput(outside, 'nope', { root }), /outside root/);
    assert.equal(fs.existsSync(outside), false);
  });

  test('should still enforce root when skipAssert is set', (t) => {
    const root = workspace(t);
    assert.throws(
      () =>
        writeOutput(path.join(root, '../escape.css'), 'nope', {
          skipAssert: true,
          root,
        }),
      /outside root/,
    );
  });
});

describe('writeOutputFile', () => {
  test('should create new files with exclusive create when force is false', (t) => {
    const root = workspace(t);
    const output = path.join(root, 'new.css');
    writeOutputFile(output, 'created', { root });
    assert.equal(fs.readFileSync(output, 'utf8'), 'created');
  });

  test('should refuse paths outside root', (t) => {
    const root = workspace(t);
    assert.throws(
      () => writeOutputFile(path.join(root, '../escape.css'), 'nope', { root }),
      /outside root/,
    );
  });
});
