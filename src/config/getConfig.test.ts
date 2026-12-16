import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { getConfig } from './getConfig.ts';

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-get-config-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

function withCwd(t: TestContext, cwd: string, fn: () => void | Promise<void>) {
  const previous = process.cwd();
  process.chdir(cwd);
  t.after(() => process.chdir(previous));
  return fn();
}

describe('getConfig', () => {
  test('should return undefined when no config file exists', async (t) => {
    const cwd = workspace(t);
    await withCwd(t, cwd, async () => {
      assert.equal(await getConfig(), undefined);
    });
  });

  test('should reload .argot.json after the file changes on disk', async (t) => {
    const cwd = workspace(t);
    const filePath = path.join(cwd, '.argot.json');
    fs.writeFileSync(
      filePath,
      JSON.stringify({
        scaffoldDirectory: 'styles',
        palette: { seedColors: [] },
      }),
    );
    await withCwd(t, cwd, async () => {
      assert.deepEqual((await getConfig())?.palette?.seedColors, []);
      fs.writeFileSync(
        filePath,
        JSON.stringify({
          scaffoldDirectory: 'styles',
          palette: {
            seedColors: [{ name: 'brand', color: '#009366' }],
          },
        }),
      );
      assert.deepEqual((await getConfig())?.palette?.seedColors, [
        { name: 'brand', color: '#009366' },
      ]);
    });
  });

  test('should load .argot.json', async (t) => {
    const cwd = workspace(t);
    const palette = {
      seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
    };
    fs.writeFileSync(
      path.join(cwd, '.argot.json'),
      JSON.stringify({ palette, scaffoldDirectory: 'styles' }),
    );
    await withCwd(t, cwd, async () => {
      assert.deepEqual(await getConfig(), {
        palette,
        scaffoldDirectory: 'styles',
      });
    });
  });

  test('should load argot.json', async (t) => {
    const cwd = workspace(t);
    const config = { scaffoldDirectory: './assets' };
    fs.writeFileSync(path.join(cwd, 'argot.json'), JSON.stringify(config));
    await withCwd(t, cwd, async () => {
      assert.deepEqual(await getConfig(), config);
    });
  });

  test('should load the argot key from package.json', async (t) => {
    const cwd = workspace(t);
    const argot = {
      palette: {
        output: 'out.css',
        seedColors: [{ name: 'brand', color: '#336699' }],
      },
    };
    fs.writeFileSync(
      path.join(cwd, 'package.json'),
      JSON.stringify({ name: 'fixture', type: 'module', argot }),
    );
    await withCwd(t, cwd, async () => {
      assert.deepEqual(await getConfig(), argot);
    });
  });

  test('should ignore package.json without an argot key', async (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(
      path.join(cwd, 'package.json'),
      JSON.stringify({ name: 'fixture', type: 'module' }),
    );
    await withCwd(t, cwd, async () => {
      assert.equal(await getConfig(), undefined);
    });
  });

  test('should reject invalid JSON in a config file', async (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(path.join(cwd, '.argot.json'), '{ broken');
    await withCwd(t, cwd, async () => {
      await assert.rejects(() => getConfig(), /SyntaxError|Unexpected token/);
    });
  });
});
