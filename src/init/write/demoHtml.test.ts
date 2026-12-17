import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  generateDemoHtml,
  writeInitDemoHtml,
  stylesStylesheetHref,
} from './demoHtml.ts';
import { recommendedDefaults } from '../defaults.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-init-demo-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

describe('generateDemoHtml', () => {
  test('should link the scaffold entry stylesheet', () => {
    const config = recommendedDefaults();
    const html = generateDemoHtml(config);
    assert.match(html, /href="styles\/index\.css"/);
    assert.equal(stylesStylesheetHref(config), 'styles/index.css');
  });

  test('should render a swatch row for each seed name', () => {
    const config = recommendedDefaults();
    config.palette = {
      seedColors: [
        { name: 'brand', color: '#009366' },
        { name: 'accent', color: '#663399' },
      ],
    };
    const html = generateDemoHtml(config);
    assert.match(html, /--_c: var\(--brand-1\)/);
    assert.match(html, /--_c: var\(--brand-16\)/);
    assert.match(html, /--_c: var\(--accent-8\)/);
    assert.match(html, /Semantic colors/);
    assert.match(html, /semantic-panel/);
  });

  test('should note when no seeds are configured', () => {
    const html = generateDemoHtml(recommendedDefaults());
    assert.match(html, /No palette seeds yet/);
  });
});

describe('writeInitDemoHtml', () => {
  test('should write demo.html at the project root', (t) => {
    const cwd = workspace(t);
    const result = writeInitDemoHtml(recommendedDefaults(), cwd);
    assert.equal(result.written, true);
    assert.ok(fs.existsSync(path.join(cwd, 'demo.html')));
  });

  test('should skip when the path is listed in skipPaths', (t) => {
    const cwd = workspace(t);
    const resolved = path.resolve(cwd, 'demo.html');
    fs.writeFileSync(resolved, 'keep');
    const skipPaths = new Set([resolved]);
    const result = writeInitDemoHtml(recommendedDefaults(), cwd, { skipPaths });
    assert.equal(result.written, false);
    assert.equal(fs.readFileSync(resolved, 'utf8'), 'keep');
  });

  test('should replace when the path is listed in forcePaths', (t) => {
    const cwd = workspace(t);
    const resolved = path.resolve(cwd, 'demo.html');
    fs.writeFileSync(resolved, 'keep');
    const forcePaths = new Set([resolved]);
    const result = writeInitDemoHtml(recommendedDefaults(), cwd, {
      forcePaths,
    });
    assert.equal(result.written, true);
    assert.notEqual(fs.readFileSync(resolved, 'utf8'), 'keep');
  });
});
