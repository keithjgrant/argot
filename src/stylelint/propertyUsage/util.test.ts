import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import postcss, { type Declaration, type Root } from 'postcss';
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
