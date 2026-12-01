import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { processStylesheet } from './index.ts';

const SAMPLE_CSS = 'body { margin: 0; }\n';

async function fixture(): Promise<{ source: string; destDir: string }> {
  const destDir = await mkdtemp(path.join(tmpdir(), 'argot-processor-'));
  const source = path.join(destDir, 'input.css');
  await writeFile(source, SAMPLE_CSS, 'utf8');
  return { source, destDir };
}

function unminified(css: string) {
  assert.match(css, /body\s*\{\s*margin:\s+0/);
}

function minified(css: string) {
  assert.equal(css.trim(), 'body{margin:0}');
}

describe('processStylesheet', () => {
  describe('processor.minify', () => {
    test('should minify output when minify is true', async () => {
      const { source, destDir } = await fixture();
      const dest = path.join(destDir, 'out.css');
      await processStylesheet(source, dest, {
        processor: { minify: true },
      });
      minified(await readFile(dest, 'utf8'));
    });

    test('should minify output when minify is omitted', async () => {
      const { source, destDir } = await fixture();
      const dest = path.join(destDir, 'out.css');
      await processStylesheet(source, dest, {});
      minified(await readFile(dest, 'utf8'));
    });

    test('should skip minify when minify is false', async () => {
      const { source, destDir } = await fixture();
      const dest = path.join(destDir, 'out.css');
      await processStylesheet(source, dest, {
        processor: { minify: false },
      });
      unminified(await readFile(dest, 'utf8'));
    });

    test('should write unminified dest and a min.css sibling when minify is both', async () => {
      const { source, destDir } = await fixture();
      const dest = path.join(destDir, 'out.css');
      const minDest = path.join(destDir, 'out.min.css');
      await processStylesheet(source, dest, {
        processor: { minify: 'both' },
      });
      unminified(await readFile(dest, 'utf8'));
      minified(await readFile(minDest, 'utf8'));
    });
  });
});
