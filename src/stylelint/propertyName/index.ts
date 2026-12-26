import { matchesGlob } from 'node:path';
import stylelint from 'stylelint';
import type { ChildNode, Declaration } from 'postcss';

export const ruleName = 'argot/property-name';

interface Options {
  primitiveFiles: string[];
  semanticFiles: string[];
  patterns: {
    primitive: string | RegExp;
    semantic: string | RegExp;
    module: string | RegExp;
  };
}

export const DEFAULT_OPTIONS: Options = {
  primitiveFiles: ['**/vars-primitive.css', '**/primitives.css'],
  semanticFiles: ['**/vars-semantic.css', '**/semantics.css'],
  patterns: {
    primitive: /^([a-z][a-z0-9]*)(-[a-z0-9]+)*$/,
    semantic: /^([a-z][a-z0-9]*)(-[a-z0-9]+)*$/,
    module: /^(_[a-z][a-z0-9]*)(-[a-z0-9]+)*$/,
  },
};

export const messages = stylelint.utils.ruleMessages(ruleName, {
  unexpected: (type: string, name: string, pattern: string | RegExp) => {
    return `Expected ${type} custom property "${name}" to match pattern "${pattern}"`;
  },
});

/*
  if primitive/semantic filenames overlap:
    - assert matches either pattern
    - assert selector is :root/html
    - return
  in primitive file:
    - assert matches primitive pattern
    - assert selector is :root/html
  in semantic file:
    - assert matches semantic or module pattern
    - assert selector is :root/html
  in any other file:
    - assert matches module pattern
    - assert selector is not :root/html ? (with option to disable this check)
*/

const ruleFunction: stylelint.Rule = (opts) => {
  const options: Options = isObject(opts)
    ? {
        ...DEFAULT_OPTIONS,
        ...opts,
        patterns: {
          ...DEFAULT_OPTIONS.patterns,
          ...opts.patterns,
        },
      }
    : DEFAULT_OPTIONS;

  return async (root, result) => {
    root.walkDecls((decl) => {
      if (!isCustomPropertyDeclaration(decl)) return;

      const sourceFile = decl.source?.input.file;

      if (!sourceFile) return;

      let inPrimitiveFile = false;
      for (const glob of options.primitiveFiles) {
        if (matchesGlob(sourceFile, glob)) {
          inPrimitiveFile = true;
        }
      }
      let inSemanticFile = false;
      for (const glob of options.semanticFiles) {
        if (matchesGlob(sourceFile, glob)) {
          inSemanticFile = true;
        }
      }

      const matchesPrimitive = propMatchesPattern(
        decl.prop,
        options.patterns.primitive,
      );
      const matchesSemantic = propMatchesPattern(
        decl.prop,
        options.patterns.semantic,
      );
      const matchesModule = propMatchesPattern(
        decl.prop,
        options.patterns.module,
      );

      if (inPrimitiveFile && inSemanticFile) {
        if (!matchesPrimitive && !matchesSemantic) {
          report(
            decl,
            result,
            messages.unexpected(
              'semantic',
              decl.prop,
              options.patterns.semantic,
            ),
          );
        }
        return;
      }

      if (inPrimitiveFile && !matchesPrimitive) {
        report(
          decl,
          result,
          messages.unexpected(
            'primitive',
            decl.prop,
            options.patterns.primitive,
          ),
        );
      }

      if (inSemanticFile && !matchesSemantic && !matchesModule) {
        report(
          decl,
          result,
          messages.unexpected('semantic', decl.prop, options.patterns.semantic),
        );
      }

      if (!matchesModule && !inPrimitiveFile && !inSemanticFile) {
        report(
          decl,
          result,
          messages.unexpected('module', decl.prop, options.patterns.module),
        );
      }
    });
  };
};

// TODO: move to common utils/shared with color-contrast
export function isCustomPropertyDeclaration(
  rule: ChildNode,
): rule is Declaration {
  return rule.type === 'decl' && rule.prop.startsWith('--');
}

/* eslint-disable-next-line @typescript-eslint/no-explicit-any */
function isObject(val: any) {
  return typeof val === 'object' && !Array.isArray(val) && val !== null;
}

function propMatchesPattern(name: string, pattern: string | RegExp) {
  const reg = typeof pattern === 'string' ? new RegExp(pattern) : pattern;

  return reg.test(name.slice(2));
}

function report(
  decl: Declaration,
  result: stylelint.PostcssResult,
  message: string,
) {
  stylelint.utils.report({
    ruleName,
    result,
    message,
    node: decl,
  });
}

ruleFunction.ruleName = ruleName;
ruleFunction.messages = messages;
ruleFunction.meta = {
  url: 'https://argot-css.dev/docs/processor/linting/property-name/',
};

export default stylelint.createPlugin(ruleName, ruleFunction);
