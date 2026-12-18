import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import {
  resolveScaffoldOutputPaths,
  scaffoldOutputRelativePaths,
} from './scaffoldOutputPaths.ts';
import { templates } from './templates.ts';

describe('scaffoldOutputRelativePaths', () => {
  test('should list every template file plus generated vars CSS', () => {
    const paths = scaffoldOutputRelativePaths();
    for (const template of templates) {
      assert.ok(paths.includes(template.file));
    }
    assert.ok(paths.includes('vars-primitive.css'));
    assert.ok(paths.includes('vars-semantic.css'));
    assert.equal(
      paths.length,
      templates.length + 2,
      'unexpected extra scaffold outputs',
    );
  });
});

describe('resolveScaffoldOutputPaths', () => {
  test('should resolve paths under the scaffold root', () => {
    const root = path.join('/project', 'styles');
    const resolved = resolveScaffoldOutputPaths(root);
    assert.ok(
      resolved.includes(path.join(root, 'index.css')),
      'index.css',
    );
    assert.ok(
      resolved.includes(path.join(root, 'vars-semantic.css')),
      'vars-semantic.css',
    );
  });
});