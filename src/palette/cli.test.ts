import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { stripAnsi } from '../cli/stripAnsi.ts';
import { generatePaletteCss } from './render.ts';
import type { ArgotConfig, PaletteDefinition } from '../config/types.ts';

const root = path.resolve(import.meta.dirname, '../..');
const definition: PaletteDefinition = {
  version: 1,
  seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
};

const defaultOutputRelative = path.join('styles', 'vars-primitive.css');

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-palette-cli-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

const entrypoint = path.join(root, 'scripts/devCli.js');

function invoke(cwd: string, ...args: string[]) {
  const result = spawnSync(process.execPath, [entrypoint, 'palette', ...args], {
    cwd,
    encoding: 'utf8' as const,
    timeout: 10000,
    env: {
      ...process.env,
      NODE_NO_WARNINGS: '1',
    },
  });
  assert.equal(result.error, undefined);
  return result;
}

function fails(
  result: {
    status: number | null;
    stdout: string;
    stderr: string;
  },
  message: RegExp,
): void {
  assert.equal(result.status, 1, result.stdout);
  const stderr = stripAnsi(result.stderr);
  assert.match(stderr, /argot: /);
  assert.match(stderr, message);
  assert.doesNotMatch(stderr, /\n\s+at /);
  assert.doesNotMatch(result.stdout, /Wrote /);
}

function withArgotConfig(
  t: TestContext,
  config: ArgotConfig = { palette: definition },
): string {
  const cwd = workspace(t);
  fs.writeFileSync(path.join(cwd, '.argot.json'), JSON.stringify(config));
  return cwd;
}

function defaultOutput(cwd: string): string {
  return path.join(cwd, defaultOutputRelative);
}

describe('Palette CLI', () => {
  describe('--dry-run', () => {
    test('should not create output directories', (t) => {
      const cwd = withArgotConfig(t);
      const preview = invoke(cwd, 'nested/primitives.css', '--dry-run');
      assert.equal(preview.status, 0, preview.stderr);
      assert.match(preview.stdout, /Would write/);
      assert.equal(fs.existsSync(path.join(cwd, 'nested')), false);
    });

    test('should refuse overwrite of an existing file', (t) => {
      const cwd = withArgotConfig(t);
      const output = defaultOutput(cwd);
      fs.mkdirSync(path.dirname(output), { recursive: true });
      fs.writeFileSync(output, 'user edit');
      fails(invoke(cwd, '--dry-run'), /already exists/);
    });

    test('should not modify existing output when combined with --force', (t) => {
      const cwd = withArgotConfig(t);
      const output = defaultOutput(cwd);
      fs.mkdirSync(path.dirname(output), { recursive: true });
      fs.writeFileSync(output, 'user edit');
      const forcedPreview = invoke(cwd, '--force', '--dry-run');
      assert.equal(forcedPreview.status, 0, forcedPreview.stderr);
      assert.equal(fs.readFileSync(output, 'utf8'), 'user edit');
    });
  });

  describe('default output', () => {
    test('should write vars-primitive.css from argot config', (t) => {
      const cwd = withArgotConfig(t);
      const created = invoke(cwd);
      assert.equal(created.status, 0, created.stderr);
      assert.equal(
        fs.readFileSync(defaultOutput(cwd), 'utf8'),
        generatePaletteCss(definition),
      );
    });

    test('should write palette.output from config without a positional arg', (t) => {
      const outputRelative = path.join('custom', 'primitives.css');
      const cwd = withArgotConfig(t, {
        palette: { ...definition, output: outputRelative },
      });
      const created = invoke(cwd);
      assert.equal(created.status, 0, created.stderr);
      assert.match(created.stdout, /Wrote/);
      assert.equal(
        fs.readFileSync(path.join(cwd, outputRelative), 'utf8'),
        generatePaletteCss(definition),
      );
    });

    test('should refuse to overwrite an existing file', (t) => {
      const cwd = withArgotConfig(t);
      const output = defaultOutput(cwd);
      fs.mkdirSync(path.dirname(output), { recursive: true });
      fs.writeFileSync(output, 'user edit');
      fails(invoke(cwd), /already exists/);
      assert.equal(fs.readFileSync(output, 'utf8'), 'user edit');
    });
  });

  describe('--force', () => {
    test('should replace an existing file', (t) => {
      const cwd = withArgotConfig(t);
      const output = defaultOutput(cwd);
      fs.mkdirSync(path.dirname(output), { recursive: true });
      fs.writeFileSync(output, 'user edit');
      const forced = invoke(cwd, '--force');
      assert.equal(forced.status, 0, forced.stderr);
      assert.equal(
        fs.readFileSync(output, 'utf8'),
        generatePaletteCss(definition),
      );
    });
  });

  describe('arguments', () => {
    test('should reject too many positional arguments', (t) => {
      const cwd = withArgotConfig(t);
      fails(invoke(cwd, 'one.css', 'two.css'), /Error: too many arguments/i);
    });

    test('should reject unknown options', (t) => {
      const cwd = withArgotConfig(t);
      fails(invoke(cwd, '--unknown'), /Unknown option/i);
    });

    test('should reject --force with a value', (t) => {
      const cwd = withArgotConfig(t);
      fails(invoke(cwd, '--force=true'), /does not take an argument/i);
    });

    test('should print usage for --help', (t) => {
      const help = invoke(workspace(t), '--help');
      assert.equal(help.status, 0, help.stderr);
      assert.match(help.stdout, /Usage: argot palette/);
    });
  });

  describe('palette errors', () => {
    test('should report schema errors without creating output', (t) => {
      const cwd = withArgotConfig(t, {
        palette: {
          version: 2,
          seedColors: [{ name: 'x', color: '#000' }],
        } as unknown as PaletteDefinition,
      });
      fails(
        invoke(cwd, 'missing/primitives.css', '--dry-run'),
        /definition\.version/,
      );
      assert.equal(fs.existsSync(path.join(cwd, 'missing')), false);
    });
  });

  describe('--add', () => {
    test('should generate a seed name when only a color is provided', (t) => {
      const cwd = withArgotConfig(t);
      const created = invoke(cwd, '--add', '#339966');
      assert.equal(created.status, 0, created.stderr);
      const config = JSON.parse(
        fs.readFileSync(path.join(cwd, '.argot.json'), 'utf8'),
      );
      assert.equal(config.palette.seedColors.length, 2);
      assert.equal(config.palette.seedColors[1].color, '#339966');
      assert.match(
        fs.readFileSync(defaultOutput(cwd), 'utf8'),
        new RegExp(`--${config.palette.seedColors[1].name}-16:`),
      );
    });

    test('should update config and regenerate primitives', (t) => {
      const cwd = withArgotConfig(t);
      const created = invoke(cwd, '--add', 'accent', 'oklch(55% 0.15 200)');
      assert.equal(created.status, 0, created.stderr);
      assert.match(created.stdout, /Wrote \.argot\.json \(seedColors\)/);
      assert.match(created.stdout, /Wrote .*vars-primitive\.css/);
      const config = JSON.parse(
        fs.readFileSync(path.join(cwd, '.argot.json'), 'utf8'),
      );
      assert.equal(config.palette.seedColors.length, 2);
      assert.match(fs.readFileSync(defaultOutput(cwd), 'utf8'), /--accent-16:/);
    });

    test('should refuse interactive use when stdin is not a TTY', (t) => {
      const cwd = withArgotConfig(t);
      const result = spawnSync(
        process.execPath,
        [entrypoint, 'palette', '--add'],
        { cwd, encoding: 'utf8', input: '' },
      );
      assert.equal(result.status, 1);
      assert.match(result.stdout, /argot palette --add and --remove require/);
    });

    test('should not write files with --dry-run', (t) => {
      const cwd = withArgotConfig(t);
      const preview = invoke(cwd, '--add', 'accent', '#112233', '--dry-run');
      assert.equal(preview.status, 0, preview.stderr);
      assert.match(preview.stdout, /Would write/);
      const config = JSON.parse(
        fs.readFileSync(path.join(cwd, '.argot.json'), 'utf8'),
      );
      assert.equal(config.palette.seedColors.length, 1);
      assert.equal(fs.existsSync(defaultOutput(cwd)), false);
    });
  });

  describe('--remove', () => {
    test('should remove a seed from config and regenerate primitives', (t) => {
      const cwd = withArgotConfig(t);
      const removed = invoke(cwd, '--remove', 'brand');
      assert.equal(removed.status, 0, removed.stderr);
      const config = JSON.parse(
        fs.readFileSync(path.join(cwd, '.argot.json'), 'utf8'),
      );
      assert.equal(config.palette.seedColors.length, 0);
      assert.doesNotMatch(
        fs.readFileSync(defaultOutput(cwd), 'utf8'),
        /--brand-16:/,
      );
    });

    test('should report unknown seed names', (t) => {
      const cwd = withArgotConfig(t);
      fails(invoke(cwd, '--remove', 'missing'), /Seed not found: missing/);
    });
  });

  describe('non-regular output', () => {
    test('should refuse directory output even with --force', (t) => {
      const cwd = withArgotConfig(t);
      fails(invoke(cwd, cwd, '--force'), /non-regular file/);
    });

    test('should refuse symlink output even with --force', (t) => {
      const cwd = withArgotConfig(t);
      fs.writeFileSync(path.join(cwd, 'target.css'), 'keep target');
      fs.symlinkSync(path.join(cwd, 'target.css'), path.join(cwd, 'link.css'));
      fails(invoke(cwd, 'link.css', '--force'), /non-regular file/);
    });

    test('should leave symlink targets unchanged', (t) => {
      const cwd = withArgotConfig(t);
      fs.writeFileSync(path.join(cwd, 'target.css'), 'keep target');
      fs.symlinkSync(path.join(cwd, 'target.css'), path.join(cwd, 'link.css'));
      fails(invoke(cwd, 'link.css', '--force'), /non-regular file/);
      assert.equal(
        fs.readFileSync(path.join(cwd, 'target.css'), 'utf8'),
        'keep target',
      );
    });
  });
});
