import type { ChildNode, Declaration } from 'postcss';
import type { TokenSection } from '../../semantics/load-tokens.ts';
import Color from 'colorjs.io';

type ResolvedColor = string | [string, string] | undefined;

export interface PrimitiveValues {
  [key: string]: string;
}

export interface Semantics {
  [key: string]: string | [string, string];
}

export function isCustomPropertyDeclaration(
  rule: ChildNode,
): rule is Declaration {
  return rule.type === 'decl' && rule.prop.startsWith('--');
}

const primitiveNamePattern = /^--[a-zA-Z0-9-_]+-[0-9]+$/;

export function isColorPrimitive(prop: string, value: string) {
  const match = primitiveNamePattern.exec(prop);
  if (!match) {
    return false;
  }
  return isColor(value);
}

const hexColorPattern = /^#([0-9a-f]{3,8})$/;
const colorFuncs = [
  'oklch(',
  'hsl(',
  'hsla(',
  'rgb(',
  'rgba(',
  'hwb(',
  'oklab(',
  'lch(',
  'lab(',
];
// TODO: keyword colors?

/* loose color match; more permissive is ok */
export function isColor(value: string) {
  const hexMatch = hexColorPattern.exec(value);
  if (hexMatch) {
    return true;
  }
  for (const func of colorFuncs) {
    if (value.startsWith(func)) {
      return true;
    }
  }
  return false;
}

export function getToken(name: string, tokens: TokenSection[]) {
  for (const section of tokens) {
    const match = section.tokens.find((t) => t.name === name);
    if (match) {
      return match;
    }
  }

  return null;
}

export function resolveColor(
  value: string | [string, string],
  primitives: PrimitiveValues,
  semantics: Semantics,
): ResolvedColor {
  if (Array.isArray(value)) {
    return unwrapLightDarkTuple(
      resolveColor(value[0], primitives, semantics),
      resolveColor(value[1], primitives, semantics),
    );
  }
  if (isColor(value)) {
    return value;
  }

  const [funcName, params] = parseFunction(value);

  if (!funcName || !params) {
    return;
  }

  switch (funcName) {
    case 'var':
      return resolveVar(params, primitives, semantics);

    case 'light-dark':
      return resolveLightDarkColor(params, primitives, semantics);

    case 'color-mix':
      return resolveColorMix(params, primitives, semantics);
  }

  return;
}

const functionNamePattern = /^[a-zA-Z-]+\(/;

export function parseFunction(value: string): [string, string[]] | [] {
  const match = functionNamePattern.exec(value);
  if (!match || value.slice(-1) !== ')') {
    return [];
  }

  const funcName = match[0].slice(0, -1);
  const params = parseParams(value.slice(match[0].length, -1)) || [];
  return [funcName, params];
}

function resolveVar(
  params: string[],
  primitives: PrimitiveValues,
  semantics: Semantics,
): ResolvedColor {
  for (const key of Object.keys(primitives)) {
    if (key === params[0]) {
      return resolveColor(primitives[key], primitives, semantics);
    }
  }

  for (const key of Object.keys(semantics)) {
    if (key === params[0]) {
      return resolveColor(semantics[key], primitives, semantics);
    }
  }
}

function resolveLightDarkColor(
  params: string[],
  primitives: PrimitiveValues,
  semantics: Semantics,
): [string, string] | undefined {
  if (params.length < 2) return;

  return unwrapLightDarkTuple(
    resolveColor(params[0], primitives, semantics),
    resolveColor(params[1], primitives, semantics),
  );
}

function unwrapLightDarkTuple(
  light: ResolvedColor,
  dark: ResolvedColor,
): [string, string] | undefined {
  if (!light || !dark) return;

  return [getLightColor(light), getDarkColor(dark)];
}

export function getLightColor(color: string | [string, string]): string {
  return Array.isArray(color) ? color[0] : color;
}

export function getDarkColor(color: string | [string, string]): string {
  return Array.isArray(color) ? color[1] : color;
}

// mostly placeholder for now: currently only supports basic color mix with
// no color space specified or percentages given
function resolveColorMix(
  params: string[],
  primitives: PrimitiveValues,
  semantics: Semantics,
): ResolvedColor {
  if (params.length !== 2) return;

  const color1 = resolveColor(params[0], primitives, semantics);
  const color2 = resolveColor(params[1], primitives, semantics);

  if (typeof color1 !== 'string' || typeof color2 !== 'string') return;

  return Color.mix(color1, color2).toString({ format: 'oklch' });
}

// splits comma-separated list of strings, ignoring commas in parens
export function parseParams(str: string): string[] | undefined {
  let rest = str;
  const values: string[] = [];
  while (rest.length > 0) {
    const [value, remainder] = parseNextParam(rest);
    values.push(value.trim());
    rest = remainder.trim();
  }

  return values;
}

// strips off next string from comma-separated list
function parseNextParam(str: string): [string, string] {
  let depth = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str[i]!;
    if (ch === '(') {
      depth++;
    } else if (ch === ')') {
      depth--;
    }

    if (ch === ',' && depth === 0) {
      return [str.slice(0, i), str.slice(i + 1)];
    }
  }

  return [str, ''];
}
