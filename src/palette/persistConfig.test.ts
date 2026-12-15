import { describe, test, type TestContext } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { persistPaletteConfig } from './persistConfig.ts';
import { addSeedToConfig } from './seedsConfig.ts';

const definition = {
  palette: {
    version: 1 as const,
    seedColors: [{ name: 'brand', color: 'oklch(60% 0.2 250)' }],
  },
};

function workspace(t: TestContext): string {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-palette-persist-'));
  t.after(() => fs.rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

function withCwd(t: TestContext, cwd: string, fn: () => void): void {
  const previous = process.cwd();
  process.chdir(cwd);
  t.after(() => process.chdir(previous));
  fn();
}

describe('persistPaletteConfig', () => {
  test('should write config and overwrite primitive CSS', (t) => {
    const cwd = workspace(t);
    fs.writeFileSync(
      path.join(cwd, '.argot.json'),
      JSON.stringify(definition),
    );
    withCwd(t, cwd, () => {
      const config = addSeedToConfig(definition, 'accent', '#112233');
      const result = persistPaletteConfig(config);
      assert.equal(result.configPath, '.argot.json');
      assert.match(result.palettePath, /vars-primitive\.css$/);
      const saved = JSON.parse(
        fs.readFileSync(path.join(cwd, '.argot.json'), 'utf8'),
      );
      assert.equal(saved.palette.seedColors.length, 2);
      assert.match(
        fs.readFileSync(path.join(cwd, result.palettePath), 'utf8'),
        /--accent-16:/,
      );
    });
  });
});