import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, describe, test } from 'node:test';
import postcss, { type Declaration, type Root } from 'postcss';
import {
  collectPrimitiveNamesFromRoot,
  findCustomPropertyVarNames,
  isAllowedPrimitiveUsage,
  loadPrimitiveNamesFromFiles,
} from './util.ts';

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
  fs.writeFileSync(
    path.join(cwd, 'styles/vars-primitive.css'),
    ':root { --gray-1: #111; --space-md: 1rem; }',
  );
  fs.writeFileSync(
    path.join(cwd, 'styles/card.css'),
    '.card { --_pad: 1rem; }',
  );

  test('should load primitive names from matching files on disk', async () => {
    const names = await loadPrimitiveNamesFromFiles(
      ['**/vars-primitive.css'],
      cwd,
    );
    assert.deepEqual([...names].sort(), ['--gray-1', '--space-md']);
  });

  test('should not load names from non-primitive files', async () => {
    const names = await loadPrimitiveNamesFromFiles(
      ['**/vars-primitive.css'],
      cwd,
    );
    assert.equal(names.has('--_pad'), false);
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
