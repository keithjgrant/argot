import Color from 'colorjs.io';
import { isColor } from './isColor.ts';
import { parseFunction } from './parseCssFunction.ts';

type ResolvedColor = string | [string, string] | undefined;

export interface PrimitiveValues {
  [key: string]: string;
}

export interface Semantics {
  [key: string]: string | [string, string];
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
