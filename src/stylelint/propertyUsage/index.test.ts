import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, test } from 'node:test';
import stylelint from 'stylelint';
import plugin, { messages, ruleName } from './index.ts';

describe('propertyUsage lint rule', () => {
  /** @type {string} */
  let cwd: string;

  before(() => {
    cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'argot-property-usage-'));
    fs.writeFileSync(
      path.join(cwd, 'package.json'),
      '{"type":"module","name":"argot-property-usage-fixture"}\n',
    );
    fs.mkdirSync(path.join(cwd, 'styles/modules'), { recursive: true });
    fs.writeFileSync(
      path.join(cwd, 'styles/vars-primitive.css'),
      ':root { --gray-1: #111111; --gray-16: #eeeeee; --font-body: system-ui; }\n',
    );
    fs.writeFileSync(
      path.join(cwd, 'styles/vars-semantic.css'),
      ':root {\n  --text-primary: var(--gray-1);\n  --_shadow-color: var(--gray-16);\n  --box-shadow: 0 1px 2px var(--_shadow-color);\n}\n',
    );
    fs.writeFileSync(
      path.join(cwd, 'styles/modules/card.css'),
      `.card {\n  --_card-bg: var(--gray-1);\n  color: var(--text-primary);\n  background: var(--_card-bg);\n  border-color: var(--gray-16);\n  font-family: var(--font-body);\n  background-image: light-dark(var(--gray-1), var(--gray-16));\n}\n`,
    );
  });

  after(() => {
    fs.rmSync(cwd, { recursive: true, force: true });
  });

  test('should reject primitives used on normal style properties', async () => {
    const result = await lintFile('styles/modules/card.css');
    const warnings = warningMessages(result);

    assert.deepEqual(
      [...warnings].sort(),
      [
        messages.rejectedStyle('--font-body', 'font-family'),
        messages.rejectedStyle('--gray-1', 'background-image'),
        messages.rejectedStyle('--gray-16', 'background-image'),
        messages.rejectedStyle('--gray-16', 'border-color'),
      ].sort(),
    );
  });

  test('should accept primitives used to define custom properties by default', async () => {
    const result = await lintFile('styles/modules/card.css');
    const warnings = warningMessages(result);

    assert.equal(
      warnings.includes(messages.rejectedModule('--gray-1', '--_card-bg')),
      false,
    );
  });

  test('should accept semantic token references on normal properties', async () => {
    const result = await lintFile('styles/modules/card.css');
    const warnings = warningMessages(result);

    assert.equal(
      warnings.some((message: string) => message.includes('--text-primary')),
      false,
    );
    assert.equal(
      warnings.some((message: string) => message.includes('--_card-bg')),
      false,
    );
  });

  test('should accept primitives used in semantic files', async () => {
    const result = await lintFile('styles/vars-semantic.css');
    assert.equal(result.errored, false);
    assert.equal(result.results[0]?.warnings.length, 0);
  });

  test('should reject primitives used to define module properties when disallowed', async () => {
    const result = await lintFile('styles/modules/card.css', {
      allowPrimitivesInModules: false,
    });
    const warnings = warningMessages(result);

    assert.ok(
      warnings.includes(messages.rejectedModule('--gray-1', '--_card-bg')),
    );
  });

  test('should still allow primitives in semantic files when modules are disallowed', async () => {
    const result = await lintFile('styles/vars-semantic.css', {
      allowPrimitivesInModules: false,
    });
    assert.equal(result.errored, false);
    assert.equal(result.results[0]?.warnings.length, 0);
  });

  test('should accept primitive-to-primitive definitions', async () => {
    fs.writeFileSync(
      path.join(cwd, 'styles/vars-primitive.css'),
      ':root { --gray-1: #111111; --gray-ink: var(--gray-1); }\n',
    );

    const result = await lintFile('styles/vars-primitive.css');
    assert.equal(result.results[0]?.warnings.length, 0);

    // restore fixture for other tests that may re-run in isolation
    fs.writeFileSync(
      path.join(cwd, 'styles/vars-primitive.css'),
      ':root { --gray-1: #111111; --gray-16: #eeeeee; --font-body: system-ui; }\n',
    );
  });

  /**
   * @param {string} relativePath
   * @param {Record<string, unknown> | true} [ruleConfig]
   */
  async function lintFile(
    relativePath: string,
    ruleConfig: Record<string, unknown> | true = true,
  ) {
    return stylelint.lint({
      files: path.join(cwd, relativePath),
      cwd,
      config: {
        plugins: [plugin],
        rules: {
          [ruleName]: ruleConfig,
        },
      },
    });
  }
});

/**
 * @param {Awaited<ReturnType<typeof stylelint.lint>>} result
 */
function warningMessages(result: Awaited<ReturnType<typeof stylelint.lint>>) {
  return (result.results[0]?.warnings ?? []).map((warning) => warning.text);
}
