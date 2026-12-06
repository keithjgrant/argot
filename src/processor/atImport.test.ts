import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import postcss from 'postcss';
import atImport from './atImport.ts';
import { argotCssParser } from './parseStylesheet.ts';

async function writeTree(
  files: Record<string, string>,
): Promise<{ dir: string; entry: string }> {
  const dir = await mkdtemp(path.join(tmpdir(), 'argot-import-'));
  let entry = '';
  for (const [relative, contents] of Object.entries(files)) {
    const absolute = path.join(dir, relative);
    await mkdir(path.dirname(absolute), { recursive: true });
    await writeFile(absolute, contents, 'utf8');
    if (relative === 'entry.css') entry = absolute;
  }
  if (!entry) {
    throw new Error('writeTree requires an entry.css file');
  }
  return { dir, entry };
}

async function processEntry(files: Record<string, string>): Promise<string> {
  const { entry } = await writeTree(files);
  const css = files['entry.css'];
  const result = await postcss([atImport()]).process(css, {
    from: entry,
    parser: argotCssParser,
  });
  return result.css;
}

describe('at-import', () => {
  test('should inline a relative file after other declarations', async () => {
    const css = await processEntry({
      'entry.css': `@layer reset {
  * { box-sizing: border-box; }
}

@import './base.css';
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css, /box-sizing:\s*border-box/);
    assert.match(css, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should wrap inlined content in @layer when layer() is present', async () => {
    const css = await processEntry({
      'entry.css': `@import './base.css' layer(base);
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css, /@layer\s+base\s*\{/);
    assert.match(css, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should wrap inlined content in @supports when supports() is present', async () => {
    const css = await processEntry({
      'entry.css': `@import './base.css' supports(foo: bar);
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css, /@supports\s*\(foo:\sbar\)\s*\{/);
    assert.match(css, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should wrap inlined content in @scope when scope() is present', async () => {
    const css = await processEntry({
      'entry.css': `@import './base.css' scope(.card);
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css, /@scope\s*\(\.card\)\s*\{/);
    assert.match(css, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should wrap inlined content in @layer and @supports', async () => {
    const css = await processEntry({
      'entry.css': `@import './base.css' layer(base) supports(foo: bar);
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css, /@layer\s+base\s*\{/);
    assert.match(css, /@supports\s*\(foo:\sbar\)\s*\{/);
    assert.match(css, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should wrap inlined content in media query', async () => {
    const css = await processEntry({
      'entry.css': `@import './base.css' (width > 500px);
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css, /@media\s*\(width\s*>\s*500px\)\s*\{/);
    assert.match(css, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should wrap inlined content in @layer and media query', async () => {
    const css = await processEntry({
      'entry.css': `@import './base.css' layer(base) screen and (width > 500px);
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css, /@layer\s+base\s*\{/);
    assert.match(css, /@media\s*screen\s+and\s*\(width\s*>\s*500px\)\s*\{/);
    assert.match(css, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should wrap inlined content in @supports and media query', async () => {
    const css = await processEntry({
      'entry.css': `@import './base.css' supports(foo: bar) (pointer: fine);
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css, /@supports\s*\(foo:\sbar\)\s*\{/);
    assert.match(css, /@media\s*\(pointer:\s*fine\)\s*\{/);
    assert.match(css, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should wrap inlined content in @layer, @supports, and media query', async () => {
    const css = await processEntry({
      'entry.css': `@import './base.css' layer(base) supports(foo: bar) (pointer: fine), (width > 500px);
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css, /@layer\s+base\s*\{/);
    assert.match(css, /@supports\s*\(foo:\sbar\)\s*\{/);
    assert.match(
      css,
      /@media\s*\(pointer:\s*fine\),\s*\(width\s*>\s*500px\)\s*\{/,
    );
    assert.match(css, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should resolve imports relative to the including file', async () => {
    const css = await processEntry({
      'entry.css': `@import './nested/mid.css';
`,
      'nested/mid.css': `@import './deep/child.css';
`,
      'nested/deep/child.css': `.child { color: red; }
`,
    });

    assert.match(css, /\.child\s*\{\s*color:\s*red/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should warn and drop a missing file then continue', async () => {
    // Browsers ignore failed loads so later imports still apply.
    const { entry } = await writeTree({
      'entry.css': `@import './missing.css';
@import './local.css';
`,
      'local.css': `.local { color: green; }
`,
    });

    const result = await postcss([atImport()]).process(
      `@import './missing.css';
@import './local.css';
`,
      { from: entry, parser: argotCssParser },
    );
    assert.match(result.css, /color:\s*green/);
    assert.doesNotMatch(result.css, /@import\b/);
    assert.ok(
      result
        .warnings()
        .some((w) => /Failed to find CSS file to import/.test(w.text)),
    );
  });

  test('should warn and drop a cyclic import then keep the rest', async () => {
    const { entry } = await writeTree({
      'entry.css': `@import './a.css';
`,
      'a.css': `@import './b.css';
.a { color: green; }
`,
      'b.css': `@import './a.css';
.b { color: blue; }
`,
    });

    const result = await postcss([atImport()]).process(`@import './a.css';\n`, {
      from: entry,
      parser: argotCssParser,
    });
    assert.match(result.css, /\.b\s*\{\s*color:\s*blue/);
    assert.match(result.css, /\.a\s*\{\s*color:\s*green/);
    assert.doesNotMatch(result.css, /@import\b/);
    assert.ok(
      result.warnings().some((w) => /Circular @import dropped/.test(w.text)),
    );
  });

  test('should drop a self-import and keep following rules', async () => {
    const css = await processEntry({
      'entry.css': `@import url("entry.css");
.box { color: green; }
`,
    });
    assert.match(css, /\.box\s*\{\s*color:\s*green/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should process duplicate resolved path', async () => {
    const css = await processEntry({
      'entry.css': `@import './shared.css';
@import './other.css';
`,
      'shared.css': `.shared { color: blue; }
`,
      'other.css': `@import './shared.css';
.other { color: green; }
`,
    });

    const matches = css.match(/\.shared/g) ?? [];
    assert.equal(matches.length, 2);
    assert.match(css, /\.other\s*\{\s*color:\s*green/);
  });

  test('should leave remote http(s) imports unchanged', async () => {
    const css = await processEntry({
      'entry.css': `@import 'https://example.com/styles.css';
@import './local.css';
`,
      'local.css': `.local { display: block; }
`,
    });

    assert.match(css, /@import\s+'https:\/\/example\.com\/styles\.css'/);
    assert.match(css, /\.local\s*\{\s*display:\s*block/);
  });

  test('should produce clean whitespace', async () => {
    const layerCss = await processEntry({
      'entry.css': `@import './local.css' layer(base);\n`,
      'local.css': `.local {\n  display: block;\n}\n`,
    });
    assert.equal(
      layerCss,
      `@layer base {\n.local {\n  display: block;\n}\n}\n\n`,
    );

    const mediaCss = await processEntry({
      'entry.css': `@import './local.css' (width > 500px);\n`,
      'local.css': `.local {\n  display: block;\n}\n`,
    });
    assert.equal(
      mediaCss,
      `@media (width > 500px) {\n.local {\n  display: block;\n}\n}\n\n`,
    );

    const supportCss = await processEntry({
      'entry.css': `@import './local.css' supports(foo: bar);\n`,
      'local.css': `.local {\n  display: block;\n}\n`,
    });
    assert.equal(
      supportCss,
      `@supports (foo: bar) {\n.local {\n  display: block;\n}\n}\n\n`,
    );

    const scopeCss = await processEntry({
      'entry.css': `@import './local.css' scope(.base);\n`,
      'local.css': `.local {\n  display: block;\n}\n`,
    });
    assert.equal(
      scopeCss,
      `@scope (.base) {\n.local {\n  display: block;\n}\n}\n\n`,
    );
  });

  // deliberate deviation from CSS spec
  test('should process @import in ruleset as nested CSS', async () => {
    const result = await processEntry({
      'entry.css': `.box { @import url("local.css"); }`,
      'local.css': `.local {\n display: block;\n}\n`,
    });
    assert.equal(result, `.box {.local {\n display: block;\n}\n }`);
  });

  test('should handle mixed case import', async () => {
    const css = await processEntry({
      'entry.css': `@IMPORT './base.css';
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);

    const css2 = await processEntry({
      'entry.css': `@ImPoRt './base.css';
`,
      'base.css': `body { margin: 0; }
`,
    });

    assert.match(css2, /body\s*\{\s*margin:\s*0/);
    assert.doesNotMatch(css, /@import\b/);
  });

  test('should handle url fragments', async () => {
    const css = await processEntry({
      'entry.css': `@import url("./a.css#foo");`,
      'a.css': `.box { background-color: green; }`,
    });

    assert.equal(css, `.box { background-color: green; }\n`);
  });

  test('should handle mixed url fragments', async () => {
    const css = await processEntry({
      'entry.css': `@import url("./b.css");
@import url("./a.css#1");
`,
      'a.css': `.box { background-color: green; }`,
      'b.css': `.box { background-color: red; }`,
    });

    assert.match(css, /.box {\s*background-color: red; }/);
    assert.match(css, /.box {\s*background-color: green; }/);
  });

  // TODO
  test.skip('should warn when native import appears after styles', async () => {
    const { entry } = await writeTree({
      'entry.css': `body { color: black; }
@import './a.css';`,
      'a.css': `@import url(http://example.com/styles.css)`,
    });

    const result = await postcss([atImport()]).process(
      `body { color: black; }
@import './a.css';`,
      {
        from: entry,
        parser: argotCssParser,
      },
    );
    assert.ok(
      result
        .warnings()
        .some((w) => /Dropping unknown\/unsupported import/.test(w.text)),
    );
  });

  describe('escape sequences', () => {
    test('should inline when @import name uses a single-char escape', async () => {
      // PostCSS splits `@i\mport` into name `i` + params `\mport…`; we rejoin.
      const css = await processEntry({
        'entry.css': String.raw`@i\mport url("local.css");` + '\n',
        'local.css': `.local { color: green; }\n`,
      });
      assert.match(css, /\.local\s*\{\s*color:\s*green/);
      assert.doesNotMatch(css, /@import\b/);
    });

    test('should inline when @import name uses a hex escape', async () => {
      // `\6d ` → m (hex escape + terminating space)
      const css = await processEntry({
        'entry.css': String.raw`@i\6d port url("local.css");` + '\n',
        'local.css': `.local { color: green; }\n`,
      });
      assert.match(css, /\.local\s*\{\s*color:\s*green/);
      assert.doesNotMatch(css, /@import\b/);
    });

    test('should inline when url() name uses a hex escape', async () => {
      // `\75 ` → u
      const css = await processEntry({
        'entry.css': String.raw`@import \75 rl("local.css");` + '\n',
        'local.css': `.local { color: green; }\n`,
      });
      assert.match(css, /\.local\s*\{\s*color:\s*green/);
      assert.doesNotMatch(css, /@import\b/);
    });

    test('should resolve paths with backslash-newline line continuations', async () => {
      // CSS `\` + newline is a line continuation inside the url string.
      const entry = '@import url("./\\\nlocal\\\n.css");\n';
      const css = await processEntry({
        'entry.css': entry,
        'local.css': `.local { color: green; }\n`,
      });
      assert.match(css, /\.local\s*\{\s*color:\s*green/);
    });

    test('should resolve paths with hex escapes and terminating newlines', async () => {
      // `./gr\65` + CRLF + `en.css` → `./green.css`
      const entry = '@import url("./gr\\65\r\nen.css");';
      const css = await processEntry({
        'entry.css': entry,
        'green.css': `.local { color: green; }\n`,
      });
      assert.match(css, /\.local\s*\{\s*color:\s*green/);
    });

    test('should drop invalid escaped-@ statements and keep real imports', async () => {
      // `\40 import` is not an at-rule; browsers ignore it. PostCSS would throw
      // without argotCssParser recovery.
      const css = await processEntry({
        'entry.css':
          String.raw`@import url("green.css");` +
          '\n' +
          String.raw`\40 import url("red.css");` +
          '\n',
        'green.css': `.local { color: green; }\n`,
        'red.css': `.local { color: red; }\n`,
      });
      assert.match(css, /color:\s*green/);
      assert.doesNotMatch(css, /color:\s*red/);
    });

    test('should drop six-digit escaped-@ statements', async () => {
      const css = await processEntry({
        'entry.css':
          String.raw`@import url("green.css");` +
          '\n' +
          String.raw`\000040import url("red.css");` +
          '\n',
        'green.css': `.local { color: green; }\n`,
        'red.css': `.local { color: red; }\n`,
      });
      assert.match(css, /color:\s*green/);
      assert.doesNotMatch(css, /color:\s*red/);
    });
  });

  describe('forwards-compat', () => {
    test('should ignore @import with unknown modifier functions', async () => {
      const css = await processEntry({
        'entry.css': `@import url(red.css) does-not-exist(foo);
@import url(green.css);
`,
        'red.css': `.box { color: red; }
`,
        'green.css': `.box { color: green; }
`,
      });
      assert.match(css, /color:\s*green/);
      assert.doesNotMatch(css, /color:\s*red/);
      assert.doesNotMatch(css, /@import\b/);
    });

    test('should ignore invalid imports between valid ones', async () => {
      const css = await processEntry({
        'entry.css': `@import url(missing.css);
@import url(red.css) does-not-exist(foo);
@import url(green.css);
`,
        'red.css': `.box { color: red; }
`,
        'green.css': `.box { color: green; }
`,
      });
      assert.match(css, /color:\s*green/);
      assert.doesNotMatch(css, /color:\s*red/);
    });

    test('should apply import when media list is only partially invalid', async () => {
      const css = await processEntry({
        'entry.css': `@import url(green.css) screen, print totally-invalid(yup);
`,
        'green.css': `.box { color: green; }
`,
      });
      assert.match(css, /@media\s+screen/);
      assert.match(css, /color:\s*green/);
    });

    test('should ignore import when its only media query is invalid', async () => {
      const css = await processEntry({
        'entry.css': `@import url(green.css);
@import url(red.css) screen totally-invalid(yup);
`,
        'green.css': `.box { color: green; }
`,
        'red.css': `.box { color: red; }
`,
      });
      assert.match(css, /color:\s*green/);
      assert.doesNotMatch(css, /color:\s*red/);
    });

    test('should ignore block-form @import', async () => {
      const css = await processEntry({
        'entry.css': `@import url("green.css");
@import url("red.css") {}
`,
        'green.css': `.box { color: green; }
`,
        'red.css': `.box { color: red; }
`,
      });
      assert.match(css, /color:\s*green/);
      assert.doesNotMatch(css, /color:\s*red/);
    });

    test('should ignore duplicate layer or supports on @import', async () => {
      const css = await processEntry({
        'entry.css': `@import url("green.css");
@import url("red.css") layer(a) layer(b);
@import url("red.css") supports(display: block) supports(display: block);
`,
        'green.css': `.box { color: green; }
`,
        'red.css': `.box { color: red; }
`,
      });
      assert.match(css, /color:\s*green/);
      assert.doesNotMatch(css, /color:\s*red/);
    });

    test('should warn when dropping unknown import', async () => {
      const { entry } = await writeTree({
        'entry.css': `@import './local.css';
`,
        'local.css': `.local { color: green; }
`,
      });

      const result = await postcss([atImport()]).process(
        `@import url('./local.css' url-mod);`,
        { from: entry, parser: argotCssParser },
      );
      assert.equal(result.css, '');
      assert.ok(
        result
          .warnings()
          .some((w) => /Dropping unknown\/unsupported import/.test(w.text)),
      );
    });

    test('should warn when dropping block-form import', async () => {
      const { entry } = await writeTree({
        'entry.css': `@import './local.css';
`,
        'local.css': `.local { color: green; }
`,
      });

      const result = await postcss([atImport()]).process(
        `@import url('./local.css') { color: blue }`,
        { from: entry, parser: argotCssParser },
      );
      assert.equal(result.css, '');
      assert.ok(
        result
          .warnings()
          .some((w) => /Dropping invalid block form import/.test(w.text)),
      );
    });
  });

  describe('relative paths', () => {
    test('should update to match root', async () => {
      const css = await processEntry({
        'entry.css': `@import './modules/tile.css';
`,
        'modules/tile.css': `.tile { background-image: url('./images/bg.png'); }
`,
      });

      assert.match(
        css,
        /background-image:\s*url\('\.\/modules\/images\/bg\.png'\)/,
      );
      assert.doesNotMatch(css, /@import\b/);

      const css2 = await processEntry({
        'entry.css': `@import './modules/tile.css';
`,
        'modules/tile.css': `.tile { background-image: url('../bg.png'); }
`,
      });

      assert.match(css2, /background-image:\s*url\('bg\.png'\)/);
      assert.doesNotMatch(css2, /@import\b/);

      const css3 = await processEntry({
        'entry.css': `@import 'modules/a.css';
`,
        'modules/a.css': `@import '../b.css';
`,
        'b.css': `.tile { background-image: url('bg.png'); }
`,
      });

      assert.match(css3, /background-image:\s*url\('bg\.png'\)/);
      assert.doesNotMatch(css3, /@import\b/);
    });

    test('should keep entry-relative url in @property initial-value', async () => {
      const css = await processEntry({
        'entry.css': `@import url("./styles/green.css");

.box {
	background-image: var(--background-image);
}
`,
        'styles/green.css': `@property --background-image {
	syntax: '<url>';
	inherits: true;
	initial-value: url(./styles/green.png);
}
`,
        'styles/green.png': '',
      });

      assert.match(css, /initial-value:\s*url\(\.\/styles\/green\.png\)/);
      assert.doesNotMatch(css, /styles\/styles/);
      assert.doesNotMatch(css, /@import\b/);
    });

    test('should interpret leading slash as project root', async () => {
      const css = await processEntry({
        'entry.css': `@import './modules/a.css';`,
        'modules/a.css': `@import url('/b.css');`,
        'b.css': `.foo { color: green; }`,
      });

      assert.match(css, /color: green/);
      assert.doesNotMatch(css, /@import\b/);
    });
  });
});
