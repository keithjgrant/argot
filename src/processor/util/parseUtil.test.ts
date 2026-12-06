import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatUrlFunction,
  matchUrlFunction,
  normalizeMediaQueryList,
  replaceUrlFunctions,
} from './parseUtils.ts';

describe('parseUtils', () => {
  describe('matchUrlFunction', () => {
    test('should match quoted url', () => {
      const match = matchUrlFunction('url("tile.css")');
      assert.deepEqual(match, {
        uri: 'tile.css',
        rest: '',
        quote: '"',
      });

      const match2 = matchUrlFunction("url('tile.css')");
      assert.deepEqual(match2, {
        uri: 'tile.css',
        rest: '',
        quote: "'",
      });
    });

    test('should match unquoted url', () => {
      const match = matchUrlFunction('url(tile.css)');
      assert.deepEqual(match, {
        uri: 'tile.css',
        rest: '',
        quote: null,
      });
    });

    test('should match with extra whitespace', () => {
      const match = matchUrlFunction('url("tile.css"   )   ');
      assert.deepEqual(match, {
        uri: 'tile.css',
        rest: '',
        quote: '"',
      });
    });

    test('should return rest of input', () => {
      const match = matchUrlFunction('url("tile.css") layer(module)');
      assert.deepEqual(match, {
        uri: 'tile.css',
        rest: 'layer(module)',
        quote: '"',
      });
    });

    test('should not match unknown syntax', () => {
      const match = matchUrlFunction('url("tile.css" url-mod)');
      assert.equal(match, null);
    });

    test('should match url with hash', () => {
      const match = matchUrlFunction('url("tile.css#foo")');
      assert.deepEqual(match, {
        uri: 'tile.css#foo',
        rest: '',
        quote: '"',
      });

      const match2 = matchUrlFunction("url('tile.css#foo')");
      assert.deepEqual(match2, {
        uri: 'tile.css#foo',
        rest: '',
        quote: "'",
      });
    });
  });

  describe('formatUrlFunction', () => {
    test('should preserve quote style', () => {
      assert.equal(formatUrlFunction('a.png', "'"), "url('a.png')");
      assert.equal(formatUrlFunction('a.png', '"'), 'url("a.png")');
      assert.equal(formatUrlFunction('a.png', null), 'url(a.png)');
    });
  });

  describe('replaceUrlFunctions', () => {
    test('should rewrite url() embedded in a declaration value', () => {
      const value = 'cross-fade(url(a.png), url("b.png"))';
      const out = replaceUrlFunctions(value, (match) => `${match.uri}!`);
      assert.equal(out, 'cross-fade(url(a.png!), url("b.png!"))');
    });

    test('should skip invalid url() sequences', () => {
      const value = "url('bad' mod) url('ok.png')";
      const out = replaceUrlFunctions(value, () => 'x');
      assert.equal(out, "url('bad' mod) url('x')");
    });
  });

  describe('normalizeMediaQueryList', () => {
    test('should match basic query', () => {
      const queries = normalizeMediaQueryList('(min-width: 600px)');
      assert.deepEqual(queries, '(min-width: 600px)');
    });

    test('should match multiple queries', () => {
      const queries = normalizeMediaQueryList('screen and (min-width: 600px)');
      assert.deepEqual(queries, 'screen and (min-width: 600px)');
    });

    test('should match comma-separated queries', () => {
      const queries = normalizeMediaQueryList(
        '(min-width: 600px), (pointer: fine)',
      );
      assert.deepEqual(queries, '(min-width: 600px), (pointer: fine)');
    });

    test('should not match invalid query', () => {
      const queries = normalizeMediaQueryList('invalid-query()');
      assert.deepEqual(queries, null);
    });

    test('should match valid portion of query', () => {
      const queries = normalizeMediaQueryList('screen, invalid-query()');
      assert.deepEqual(queries, 'screen');
    });

    test('should not match valid portion paired with invalid', () => {
      const queries = normalizeMediaQueryList('screen and invalid-query()');
      assert.deepEqual(queries, null);
    });
  });
});
