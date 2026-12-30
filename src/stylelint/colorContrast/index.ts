import stylelint from 'stylelint';
import Color from 'colorjs.io';
import type { Declaration } from 'postcss';
import { isColorPrimitive } from './isColor.ts';
import { getToken } from './getToken.ts';
import {
  resolveColor,
  getLightColor,
  getDarkColor,
  type PrimitiveValues,
  type Semantics,
} from './resolveColor.ts';
import { isCustomPropertyDeclaration } from '../shared/customProperty.ts';
import { loadTokens } from '../../semantics/load-tokens.ts';

export const ruleName = 'argot/color-contrast';

const AAA_CONTRAST = 7;
const AA_CONTRAST = 4.5;
const UI_CONTRAST = 3;

interface SemanticDeclarations {
  [key: string]: Declaration;
}

const messages = stylelint.utils.ruleMessages(ruleName, {
  unexpected: (
    propA: string,
    propB: string,
    actual: number,
    minContrast: number,
    colorScheme?: 'light' | 'dark',
  ) => {
    const theme = colorScheme ? `${colorScheme} color scheme ` : '';
    const rounded = actual.toFixed(2);
    return `"${propA}" and "${propB}" have an insufficient ${theme}contrast ratio of ${rounded}:1 (goal: ${minContrast}:1)`;
  },
});

const ruleFunction: stylelint.Rule = () => {
  const tokens = loadTokens({ extended: true });

  return async (root, result) => {
    const primitives: PrimitiveValues = {};
    const semantics: Semantics = {};
    const semanticDecls: SemanticDeclarations = {};

    root.walkDecls((decl) => {
      if (!isCustomPropertyDeclaration(decl)) {
        return;
      }

      if (isColorPrimitive(decl.prop, decl.value)) {
        primitives[decl.prop] = decl.value;
        return;
      }

      const token = getToken(decl.prop, tokens);
      if (!token) {
        return;
      }

      const colorString = resolveColor(decl.value, primitives, semantics);
      semantics[decl.prop] = colorString || 'unknown';
      semanticDecls[decl.prop] = decl;
    });

    const reportedPairs = new Set<string>();

    for (const [name, colorString] of Object.entries(semantics)) {
      if (!colorString || colorString == 'unknown') continue;

      const token = getToken(name, tokens);
      if (!token?.pairsWith?.length) continue;

      const decl = semanticDecls[name];
      if (!decl) continue;

      for (const pair of token.pairsWith) {
        const pairName = `--${pair}`;
        const pairKey = [name, pairName].sort().join('\0');
        if (reportedPairs.has(pairKey)) continue;

        const pairColor = semantics[pairName];
        if (!pairColor || pairColor === 'unknown') continue;

        const pairDecl = semanticDecls[pairName];
        if (!pairDecl) continue;

        reportedPairs.add(pairKey);

        checkContrast(
          { name, color: colorString, decl },
          { name: pairName, color: pairColor, decl: pairDecl },
          getMinContrast(name, pairName),
          result,
        );
      }
    }
  };
};

interface CheckColor {
  name: string;
  color: string | [string, string];
  decl: Declaration;
}
function checkContrast(
  color: CheckColor,
  pairColor: CheckColor,
  minContrast: number,
  result: stylelint.PostcssResult,
  colorScheme?: 'light' | 'dark',
) {
  if (Array.isArray(color.color) || Array.isArray(pairColor.color)) {
    const colorLight = getLightColor(color.color);
    const colorDark = getDarkColor(color.color);
    const pairLight = getLightColor(pairColor.color);
    const pairDark = getDarkColor(pairColor.color);

    checkContrast(
      { ...color, color: colorLight },
      { ...pairColor, color: pairLight },
      minContrast,
      result,
      'light',
    );
    checkContrast(
      { ...color, color: colorDark },
      { ...pairColor, color: pairDark },
      minContrast,
      result,
      'dark',
    );
    return;
  }

  let contrast;
  try {
    contrast = new Color(color.color).contrastWCAG21(
      new Color(pairColor.color),
    );
  } catch (err) {
    if (err instanceof TypeError) {
      return;
    }
    throw err;
  }

  if (contrast >= minContrast) return;

  stylelint.utils.report({
    ruleName,
    result,
    message: messages.unexpected(
      color.name,
      pairColor.name,
      contrast,
      minContrast,
      colorScheme,
    ),
    node: color.decl,
  });
  stylelint.utils.report({
    ruleName,
    result,
    message: messages.unexpected(
      pairColor.name,
      color.name,
      contrast,
      minContrast,
      colorScheme,
    ),
    node: pairColor.decl,
  });
}

// text checks for AAA by default; these are the exceptions:
const AA_TEXT_TOKENS = [
  '--text-subtle',
  '--text-interactive-hover',
  '--text-interactive-active',
  '--text-disabled',
];

function getMinContrast(tokenName: string, pairName: string): number {
  const either = [tokenName, pairName];

  for (const tokenName of AA_TEXT_TOKENS) {
    if (either.includes(tokenName)) {
      return AA_CONTRAST;
    }
  }

  if (either.find((name) => name.startsWith('--text'))) {
    return AAA_CONTRAST;
  }

  if (either.find((name) => name.startsWith('--icon'))) {
    return UI_CONTRAST;
  }

  return AA_CONTRAST;
}

ruleFunction.ruleName = ruleName;
ruleFunction.messages = messages;
ruleFunction.meta = {
  url: 'https://argot-css.dev/docs/processor/linting/color-contrast/',
};

export default stylelint.createPlugin(ruleName, ruleFunction);
