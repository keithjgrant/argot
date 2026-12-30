import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import postcss, { type Declaration, type Root } from 'postcss';
import {
  collectPrimitiveNamesFromRoot,
  isIgnoredFilePath,
  loadPrimitiveNamesFromFiles,
  resolveStylesSearchRoots,
} from './primitiveNames.ts';
import { findCustomPropertyVarNames, isAllowedPrimitiveUsage } from './util.ts';

describe('findCustomPropertyVarNames', () => {
  test('should return custom properties referenced by var()', () => {
    assert.deepEqual(findCustomPropertyVarNames('var(--gray-1)'), ['--gray-1']);
  });

  test('should find nested var() references', () => {
    assert.deepEqual(
      findCustomPropertyVarNames(
        'light-dark(var(--gray-1), color-mix(in oklch, var(--gray-16), white))',
      ),
      ['--gray-1', '--gray-16'],
    );
  });

  test('should ignore var() names that are not custom properties', () => {
    assert.deepEqual(findCustomPropertyVarNames('var(color)'), []);
  });
});

describe('collectPrimitiveNamesFromRoot', () => {
  test('should collect custom properties declared in primitive files', () => {
    const root = postcss.parse(
      ':root { --gray-1: #111; --font-body: system-ui; color: red; }',
      { from: 'styles/vars-primitive.css' },
    );

    assert.deepEqual(
      [
        ...collectPrimitiveNamesFromRoot(root, ['**/vars-primitive.css']),
      ].sort(),
      ['--font-body', '--gray-1'],
    );
  });

  test('should ignore declarations outside primitive files', () => {
    const root = postcss.parse(':root { --gray-1: #111; }', {
      from: 'styles/card.css',
    });

    assert.equal(
      collectPrimitiveNamesFromRoot(root, ['**/vars-primitive.css']).size,
      0,
    );
  });
});

describe('loadPrimitiveNamesFromFiles', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-primitives-'));
  after(() => fs.rmSync(cwd, { recursive: true, force: true }));

  fs.mkdirSync(path.join(cwd, 'styles'), { recursive: true });
  fs.mkdirSync(path.join(cwd, 'other'), { recursive: true });
  fs.mkdirSync(path.join(cwd, 'styles/node_modules/pkg'), { recursive: true });
  fs.mkdirSync(path.join(cwd, 'node_modules/dep'), { recursive: true });
  fs.writeFileSync(
    path.join(cwd, 'styles/vars-primitive.css'),
    ':root { --gray-1: #111; --space-md: 1rem; }',
  );
  fs.writeFileSync(
    path.join(cwd, 'styles/card.css'),
    '.card { --_pad: 1rem; }',
  );
  fs.writeFileSync(
    path.join(cwd, 'other/vars-primitive.css'),
    ':root { --other-primitive: #000; }',
  );
  fs.writeFileSync(
    path.join(cwd, 'styles/node_modules/pkg/primitives.css'),
    ':root { --pkg-primitive: #f00; }',
  );
  fs.writeFileSync(
    path.join(cwd, 'node_modules/dep/primitives.css'),
    ':root { --dep-primitive: #0f0; }',
  );
  fs.writeFileSync(
    path.join(cwd, 'primitives.css'),
    ':root { --root-primitive: #00f; }',
  );

  test('should load primitive names from matching files on disk', async () => {
    const names = await loadPrimitiveNamesFromFiles({
      primitiveFiles: ['**/vars-primitive.css'],
      projectRoot: cwd,
      stylesDirectories: ['styles'],
    });
    assert.deepEqual([...names].sort(), ['--gray-1', '--space-md']);
  });

  test('should not load names from non-primitive files', async () => {
    const names = await loadPrimitiveNamesFromFiles({
      primitiveFiles: ['**/vars-primitive.css'],
      projectRoot: cwd,
    });
    assert.equal(names.has('--_pad'), false);
  });

  test('should search the whole project root by default', async () => {
    const names = await loadPrimitiveNamesFromFiles({
      primitiveFiles: ['**/vars-primitive.css', '**/primitives.css'],
      projectRoot: cwd,
    });
    assert.ok(names.has('--gray-1'));
    assert.ok(names.has('--other-primitive'));
    assert.ok(names.has('--root-primitive'));
  });

  test('should limit discovery when stylesDirectories is narrowed', async () => {
    const names = await loadPrimitiveNamesFromFiles({
      primitiveFiles: ['**/vars-primitive.css', '**/primitives.css'],
      projectRoot: cwd,
      stylesDirectories: ['styles'],
    });
    assert.ok(names.has('--gray-1'));
    assert.equal(names.has('--other-primitive'), false);
    assert.equal(names.has('--root-primitive'), false);
  });

  test('should load primitives from multiple stylesDirectories', async () => {
    const names = await loadPrimitiveNamesFromFiles({
      primitiveFiles: ['**/vars-primitive.css'],
      projectRoot: cwd,
      stylesDirectories: ['styles', 'other'],
    });
    assert.ok(names.has('--gray-1'));
    assert.ok(names.has('--other-primitive'));
    assert.equal(names.has('--root-primitive'), false);
  });

  test('should ignore node_modules when loading primitives', async () => {
    const names = await loadPrimitiveNamesFromFiles({
      primitiveFiles: ['**/primitives.css'],
      projectRoot: cwd,
    });
    assert.ok(names.has('--root-primitive'));
    assert.equal(names.has('--pkg-primitive'), false);
    assert.equal(names.has('--dep-primitive'), false);
  });
});

describe('resolveStylesSearchRoots', () => {
  test('should resolve styles directories under the project root', () => {
    assert.deepEqual(resolveStylesSearchRoots('/proj', ['styles', 'css']), [
      path.resolve('/proj', 'styles'),
      path.resolve('/proj', 'css'),
    ]);
  });

  test('should treat "." as the project root', () => {
    assert.deepEqual(resolveStylesSearchRoots('/proj', ['.']), [
      path.resolve('/proj'),
    ]);
  });
});

describe('isIgnoredFilePath', () => {
  test('should ignore node_modules path segments', () => {
    assert.equal(
      isIgnoredFilePath(
        '/proj/styles/node_modules/pkg/primitives.css',
        '/proj',
        ['node_modules'],
      ),
      true,
    );
  });

  test('should allow normal styles paths', () => {
    assert.equal(
      isIgnoredFilePath('/proj/styles/vars-primitive.css', '/proj', [
        'node_modules',
        'dist',
      ]),
      false,
    );
  });
});

describe('isAllowedPrimitiveUsage', () => {
  const base = {
    primitiveFiles: ['**/vars-primitive.css'],
    semanticFiles: ['**/vars-semantic.css'],
  };

  test('should reject normal property declarations', () => {
    const root = postcss.parse('a { color: var(--gray-1); }', {
      from: 'styles/card.css',
    });
    assert.equal(
      isAllowedPrimitiveUsage(getFirstDeclaration(root), {
        ...base,
        allowPrimitivesInModules: true,
      }),
      false,
    );
  });

  test('should allow custom properties when modules may use primitives', () => {
    const root = postcss.parse('.card { --_bg: var(--gray-1); }', {
      from: 'styles/card.css',
    });
    assert.equal(
      isAllowedPrimitiveUsage(getFirstDeclaration(root), {
        ...base,
        allowPrimitivesInModules: true,
      }),
      true,
    );
  });

  test('should reject module custom properties when modules may not use primitives', () => {
    const root = postcss.parse('.card { --_bg: var(--gray-1); }', {
      from: 'styles/card.css',
    });
    assert.equal(
      isAllowedPrimitiveUsage(getFirstDeclaration(root), {
        ...base,
        allowPrimitivesInModules: false,
      }),
      false,
    );
  });

  test('should allow semantic-file custom properties in strict mode', () => {
    const root = postcss.parse(':root { --text-primary: var(--gray-1); }', {
      from: 'styles/vars-semantic.css',
    });
    assert.equal(
      isAllowedPrimitiveUsage(getFirstDeclaration(root), {
        ...base,
        allowPrimitivesInModules: false,
      }),
      true,
    );
  });
});

function getFirstDeclaration(root: Root): Declaration {
  let decl: Declaration | undefined;
  root.walkDecls((node) => {
    decl = node;
    return false;
  });
  assert.ok(decl, 'expected a declaration in the parsed CSS');
  return decl;
}
