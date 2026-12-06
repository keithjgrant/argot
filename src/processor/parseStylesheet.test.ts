import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { parseStylesheet } from './parseStylesheet.ts';

describe('parseStylesheet', () => {
  test('should parse ordinary CSS', () => {
    const root = parseStylesheet('.a { color: green; }');
    assert.equal(root.nodes.length, 1);
  });

  test('should drop a statement that starts with an escaped @', () => {
    const css =
      String.raw`@import url("green.css");` +
      '\n' +
      String.raw`\40 import url("red.css");` +
      '\n';
    const root = parseStylesheet(css);
    assert.equal(root.nodes.length, 1);
    assert.equal(root.first?.type, 'atrule');
    if (root.first?.type === 'atrule') {
      assert.equal(root.first.name, 'import');
      assert.match(root.first.params, /green\.css/);
    }
  });

  test('should drop a six-digit escaped-@ statement', () => {
    const css =
      String.raw`.ok { color: green; }` +
      '\n' +
      String.raw`\000040import url("red.css");` +
      '\n';
    const root = parseStylesheet(css);
    assert.equal(root.nodes.length, 1);
    assert.equal(root.first?.type, 'rule');
  });
});
