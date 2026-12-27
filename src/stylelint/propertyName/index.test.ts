import { describe } from 'node:test';
import { testRule } from 'stylelint-test-rule-node';
import plugin, { ruleName, messages, DEFAULT_OPTIONS } from './index.ts';

const {
  primitive: primitivePattern,
  semantic: semanticPattern,
  module: modulePattern,
} = DEFAULT_OPTIONS.patterns;

const plugins = [plugin];

describe('propertyName lint rule', () => {
  describe('primitive files', () => {
    testRule({
      plugins,
      ruleName,
      config: true,
      codeFilename: 'styles/vars-primitive.css',
      accept: [
        {
          description: 'should accept primitive vars',
          code: ':root { --gray-1: #111111; --gray-2:#161616; }',
        },
        {
          description: 'should accept multi-segment kebab-case primitives',
          code: ':root { --font-body: system-ui; --space-md: 1rem; }',
        },
        {
          description: 'should ignore non-custom-property declarations',
          code: ':root { color: red; background: blue; }',
        },
      ],
      reject: [
        {
          description: 'should reject invalid primitive vars',
          code: ':root { --GRAY-1: #111111; }',
          warnings: [
            {
              message: messages.unexpected(
                'primitive',
                '--GRAY-1',
                primitivePattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
        {
          description: 'should reject module-style names in primitive files',
          code: ':root { --_card-padding: 1rem; }',
          warnings: [
            {
              message: messages.unexpected(
                'primitive',
                '--_card-padding',
                primitivePattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
        {
          description: 'should reject primitives that start with a digit',
          code: ':root { --1gray: #111111; }',
          warnings: [
            {
              message: messages.unexpected(
                'primitive',
                '--1gray',
                primitivePattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
        {
          description: 'should reject primitives with consecutive hyphens',
          code: ':root { --gray--1: #111111; }',
          warnings: [
            {
              message: messages.unexpected(
                'primitive',
                '--gray--1',
                primitivePattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
        {
          description: 'should report each invalid primitive declaration',
          code: ':root { --Gray-1: #111; --Blue-2: #00f; }',
          warnings: [
            {
              message: messages.unexpected(
                'primitive',
                '--Gray-1',
                primitivePattern,
              ),
              line: 1,
              column: 9,
            },
            {
              message: messages.unexpected(
                'primitive',
                '--Blue-2',
                primitivePattern,
              ),
              line: 1,
              column: 25,
            },
          ],
        },
      ],
    });

    testRule({
      plugins,
      ruleName,
      config: true,
      codeFilename: 'tokens/primitives.css',
      accept: [
        {
          description:
            'should treat **/primitives.css as a primitive file by default',
          code: ':root { --mint-7: oklch(72% 0.12 165deg); }',
        },
      ],
      reject: [
        {
          description:
            'should reject invalid names in default primitives.css files',
          code: ':root { --Mint-7: oklch(72% 0.12 165deg); }',
          warnings: [
            {
              message: messages.unexpected(
                'primitive',
                '--Mint-7',
                primitivePattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });
  });

  describe('semantic files', () => {
    testRule({
      plugins,
      ruleName,
      config: true,
      codeFilename: 'styles/vars-semantic.css',
      accept: [
        {
          description: 'should accept semantic vars',
          code: ':root { --text-primary: vars(--blue-16); }',
        },
        {
          description: 'should accept multi-segment semantic names',
          code: ':root { --border-color-subtle: var(--gray-10); }',
        },
        {
          description: 'should accept module-style names in semantic files',
          code: ':root { --_legacy-bridge: var(--text-primary); }',
        },
      ],
      reject: [
        {
          description: 'should reject invalid semantic vars',
          code: ':root { --Text-Primary: #111111; }',
          warnings: [
            {
              message: messages.unexpected(
                'semantic',
                '--Text-Primary',
                semanticPattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
        {
          description:
            'should reject names that match neither semantic nor module',
          code: ':root { --_Text-Primary: #111111; }',
          warnings: [
            {
              message: messages.unexpected(
                'semantic',
                '--_Text-Primary',
                semanticPattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });

    testRule({
      plugins,
      ruleName,
      config: true,
      codeFilename: 'tokens/semantics.css',
      accept: [
        {
          description:
            'should treat **/semantics.css as a semantic file by default',
          code: ':root { --bg-raised: var(--gray-3); }',
        },
      ],
      reject: [
        {
          description:
            'should reject invalid names in default semantics.css files',
          code: ':root { --Bg-Raised: var(--gray-3); }',
          warnings: [
            {
              message: messages.unexpected(
                'semantic',
                '--Bg-Raised',
                semanticPattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });
  });

  describe('module files', () => {
    testRule({
      plugins,
      ruleName,
      config: true,
      codeFilename: 'components/card.css',
      accept: [
        {
          description: 'should accept module vars with a leading underscore',
          code: '.card { --_card-padding: 1rem; --_card-radius: 8px; }',
        },
        {
          description: 'should accept single-segment module names',
          code: '.btn { --_gap: 0.5rem; }',
        },
        {
          description: 'should ignore non-custom-property declarations',
          code: '.card { padding: 1rem; color: var(--text-primary); }',
        },
      ],
      reject: [
        {
          description: 'should reject primitive-style names in module files',
          code: '.card { --card-padding: 1rem; }',
          warnings: [
            {
              message: messages.unexpected(
                'module',
                '--card-padding',
                modulePattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
        {
          description: 'should reject semantic-style names in module files',
          code: '.card { --text-primary: #111; }',
          warnings: [
            {
              message: messages.unexpected(
                'module',
                '--text-primary',
                modulePattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
        {
          description: 'should reject uppercase module names',
          code: '.card { --_Card-Padding: 1rem; }',
          warnings: [
            {
              message: messages.unexpected(
                'module',
                '--_Card-Padding',
                modulePattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
        {
          description: 'should reject a bare underscore module name',
          code: '.card { --_: 1rem; }',
          warnings: [
            {
              message: messages.unexpected('module', '--_', modulePattern),
              line: 1,
              column: 9,
            },
          ],
        },
        {
          description: 'should report each invalid module declaration',
          code: '.card { --pad: 1rem; --rad: 8px; }',
          warnings: [
            {
              message: messages.unexpected('module', '--pad', modulePattern),
              line: 1,
              column: 9,
            },
            {
              message: messages.unexpected('module', '--rad', modulePattern),
              line: 1,
              column: 22,
            },
          ],
        },
      ],
    });
  });

  describe('custom file globs', () => {
    testRule({
      plugins,
      ruleName,
      config: {
        primitiveFiles: ['**/tokens/raw.css'],
        semanticFiles: ['**/tokens/intent.css'],
      },
      codeFilename: 'styles/tokens/raw.css',
      accept: [
        {
          description: 'should apply primitive checks to custom primitiveFiles',
          code: ':root { --gray-1: #111; }',
        },
      ],
      reject: [
        {
          description:
            'should reject invalid names against custom primitiveFiles',
          code: ':root { --_gray-1: #111; }',
          warnings: [
            {
              message: messages.unexpected(
                'primitive',
                '--_gray-1',
                primitivePattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });

    testRule({
      plugins,
      ruleName,
      config: {
        primitiveFiles: ['**/tokens/raw.css'],
        semanticFiles: ['**/tokens/intent.css'],
      },
      codeFilename: 'styles/tokens/intent.css',
      accept: [
        {
          description: 'should apply semantic checks to custom semanticFiles',
          code: ':root { --text-primary: var(--gray-1); }',
        },
      ],
      reject: [
        {
          description:
            'should reject invalid names against custom semanticFiles',
          code: ':root { --Text-Primary: var(--gray-1); }',
          warnings: [
            {
              message: messages.unexpected(
                'semantic',
                '--Text-Primary',
                semanticPattern,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });

    testRule({
      plugins,
      ruleName,
      config: {
        primitiveFiles: ['**/tokens/raw.css'],
        semanticFiles: ['**/tokens/intent.css'],
      },
      codeFilename: 'styles/vars-primitive.css',
      accept: [
        {
          description:
            'should not treat default primitive filenames as primitive when overridden',
          code: '.x { --_local: 1rem; }',
        },
      ],
      reject: [
        {
          description:
            'should require module names in former default primitive files when globs are overridden',
          code: '.x { --gray-1: #111; }',
          warnings: [
            {
              message: messages.unexpected('module', '--gray-1', modulePattern),
              line: 1,
              column: 6,
            },
          ],
        },
      ],
    });
  });

  describe('custom patterns', () => {
    const customPrimitive = /^color-[a-z0-9]+$/;
    const customSemantic = /^theme-[a-z0-9-]+$/;
    const customModule = /^__[a-z0-9-]+$/;

    testRule({
      plugins,
      ruleName,
      config: {
        patterns: {
          primitive: customPrimitive,
          semantic: customSemantic,
          module: customModule,
        },
      },
      codeFilename: 'styles/vars-primitive.css',
      accept: [
        {
          description:
            'should accept names matching a custom primitive pattern',
          code: ':root { --color-gray1: #111; }',
        },
      ],
      reject: [
        {
          description:
            'should reject default-valid names that miss a custom primitive pattern',
          code: ':root { --gray-1: #111; }',
          warnings: [
            {
              message: messages.unexpected(
                'primitive',
                '--gray-1',
                customPrimitive,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });

    testRule({
      plugins,
      ruleName,
      config: {
        patterns: {
          primitive: customPrimitive,
          semantic: customSemantic,
          module: customModule,
        },
      },
      codeFilename: 'styles/vars-semantic.css',
      accept: [
        {
          description: 'should accept names matching a custom semantic pattern',
          code: ':root { --theme-text-primary: var(--color-gray1); }',
        },
      ],
      reject: [
        {
          description:
            'should reject default-valid names that miss a custom semantic pattern',
          code: ':root { --text-primary: #111; }',
          warnings: [
            {
              message: messages.unexpected(
                'semantic',
                '--text-primary',
                customSemantic,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });

    testRule({
      plugins,
      ruleName,
      config: {
        patterns: {
          primitive: customPrimitive,
          semantic: customSemantic,
          module: customModule,
        },
      },
      codeFilename: 'components/card.css',
      accept: [
        {
          description: 'should accept names matching a custom module pattern',
          code: '.card { --__pad: 1rem; }',
        },
      ],
      reject: [
        {
          description:
            'should reject default module names that miss a custom module pattern',
          code: '.card { --_card-padding: 1rem; }',
          warnings: [
            {
              message: messages.unexpected(
                'module',
                '--_card-padding',
                customModule,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });

    testRule({
      plugins,
      ruleName,
      config: {
        patterns: {
          // string patterns are compiled with `new RegExp`
          primitive: '^p-[a-z]+$',
          module: '^m-[a-z]+$',
        },
      },
      codeFilename: 'styles/vars-primitive.css',
      accept: [
        {
          description:
            'should accept names matching a string primitive pattern',
          code: ':root { --p-gray: #111; }',
        },
      ],
      reject: [
        {
          description:
            'should reject names that miss a string primitive pattern',
          code: ':root { --gray-1: #111; }',
          warnings: [
            {
              message: messages.unexpected(
                'primitive',
                '--gray-1',
                '^p-[a-z]+$',
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });

    testRule({
      plugins,
      ruleName,
      config: {
        patterns: {
          module: /^mod-[a-z]+$/,
        },
      },
      codeFilename: 'components/card.css',
      accept: [
        {
          description:
            'should merge a partial patterns override with default patterns',
          code: '.card { --mod-pad: 1rem; }',
        },
      ],
      reject: [
        {
          description:
            'should still enforce overridden module pattern after a partial merge',
          code: '.card { --_card-padding: 1rem; }',
          warnings: [
            {
              message: messages.unexpected(
                'module',
                '--_card-padding',
                /^mod-[a-z]+$/,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });

    testRule({
      plugins,
      ruleName,
      config: {
        patterns: {
          module: /^mod-[a-z]+$/,
        },
      },
      codeFilename: 'styles/vars-primitive.css',
      accept: [
        {
          description:
            'should keep default primitive pattern when only module is overridden',
          code: ':root { --gray-1: #111; }',
        },
      ],
    });
  });

  describe('overlapping primitive and semantic files', () => {
    const overlapPrimitive = /^prim-[a-z0-9-]+$/;
    const overlapSemantic = /^sem-[a-z0-9-]+$/;

    testRule({
      plugins,
      ruleName,
      config: {
        primitiveFiles: ['**/shared-tokens.css'],
        semanticFiles: ['**/shared-tokens.css'],
        patterns: {
          primitive: overlapPrimitive,
          semantic: overlapSemantic,
        },
      },
      codeFilename: 'styles/shared-tokens.css',
      accept: [
        {
          description:
            'should accept a name that matches the primitive pattern in an overlapping file',
          code: ':root { --prim-gray-1: #111; }',
        },
        {
          description:
            'should accept a name that matches the semantic pattern in an overlapping file',
          code: ':root { --sem-text-primary: var(--prim-gray-1); }',
        },
      ],
      reject: [
        {
          description:
            'should reject a name that matches neither pattern in an overlapping file',
          code: ':root { --other-token: #111; }',
          warnings: [
            {
              message: messages.unexpected(
                'semantic',
                '--other-token',
                overlapSemantic,
              ),
              line: 1,
              column: 9,
            },
          ],
        },
      ],
    });
  });
});
