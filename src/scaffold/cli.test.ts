import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { getConfig } from '../config/getConfig.ts';
import { generateCss } from '../semantics/generate.ts';
import { runScaffold } from './cli.ts';
import type { ArgotConfig } from '../config/types.ts';

const root = path.resolve(import.meta.dirname, '../..');
const entrypoint = path.join(root, 'scripts/devCli.js');

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-scaffold-cli-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

function withCwd(t: TestContext, cwd: string, fn: () => void | Promise<void>) {
  const previous = process.cwd();
  process.chdir(cwd);
  t.after(() => process.chdir(previous));
  return fn();
}

function withArgotConfig(t: TestContext, config: ArgotConfig): string {
  const cwd = workspace(t);
  fs.writeFileSync(path.join(cwd, '.argot.json'), JSON.stringify(config));
  return cwd;
}

function invoke(cwd: string, ...args: string[]) {
  const result = spawnSync(
    process.execPath,
    [entrypoint, 'scaffold', ...args],
    {
      cwd,
      encoding: 'utf8' as const,
      timeout: 10000,
    },
  );
  assert.equal(result.error, undefined);
  return result;
}

describe('Scaffold CLI', () => {
  describe('config handoff', () => {
    test('should write demo.html at the project root', async (t) => {
      const cwd = withArgotConfig(t, { scaffoldDirectory: '.' });
      await withCwd(t, cwd, async () => {
        runScaffold([], (await getConfig())!);
      });
      assert.ok(fs.existsSync(path.join(cwd, 'demo.html')));
      assert.match(
        fs.readFileSync(path.join(cwd, 'demo.html'), 'utf8'),
        /Argot theme preview/,
      );
    });

    test('should generate primitives from palette.seedColors loaded via getConfig', async (t) => {
      const cwd = workspace(t);
      const outDir = path.join(cwd, 'out');
      fs.mkdirSync(outDir);
      fs.writeFileSync(
        path.join(cwd, '.argot.json'),
        JSON.stringify({
          scaffoldDirectory: 'out',
          palette: {
            seedColors: [{ name: 'acme', color: 'oklch(60% 0.2 250)' }],
          },
        }),
      );
      await withCwd(t, cwd, async () => {
        runScaffold([], (await getConfig())!);
      });
      assert.match(
        fs.readFileSync(path.join(outDir, 'vars-primitive.css'), 'utf8'),
        /--acme-16:/,
      );
    });

    test('should generate extended semantics from config loaded via getConfig', async (t) => {
      const cwd = workspace(t);
      fs.writeFileSync(
        path.join(cwd, '.argot.json'),
        JSON.stringify({
          scaffoldDirectory: '.',
          semantics: { set: 'extended' },
        }),
      );
      await withCwd(t, cwd, async () => {
        runScaffold([], (await getConfig())!);
      });
      assert.equal(
        fs.readFileSync(path.join(cwd, 'vars-semantic.css'), 'utf8'),
        generateCss({ extended: true }),
      );
    });
  });

  describe('--dry-run', () => {
    test('should not create scaffold files', (t) => {
      const cwd = withArgotConfig(t, { scaffoldDirectory: '.' });
      const preview = invoke(cwd, '--dry-run');
      assert.equal(preview.status, 0, preview.stderr);
      assert.match(preview.stdout, /Would write/);
      assert.match(preview.stdout, /demo\.html/);
      assert.deepEqual(fs.readdirSync(cwd), ['.argot.json']);
    });
  });

  describe('arguments', () => {
    test('should print usage for --help', (t) => {
      const help = invoke(workspace(t), '--help');
      assert.equal(help.status, 0, help.stderr);
      assert.match(help.stdout, /Usage: argot scaffold/);
    });
  });
});
