import {
  generateName,
  dedupeNames as dedupeSeedNames,
} from './generateName.ts';
import {
  type NormalizedPaletteDefinition,
  type PaletteOptions,
  type NormalizedSeedColor,
  type OklchColor,
  LightnessCurve,
  ChromaCurve,
  ColorFormat,
} from './types.ts';
import Color from 'colorjs.io';

const OPTION_VALUES = {
  lightnessCurve: Object.values(LightnessCurve),
  chromaCurve: Object.values(ChromaCurve),
  format: Object.values(ColorFormat),
} as const;

/**
 * Validate a palette definition and return a "normalized" fresh copy with
 * explicit defaults set.
 * Color names must also be unique across all emitted step names and aliases.
 */
function normalizePaletteDefinition(
  definition: unknown,
): NormalizedPaletteDefinition {
  checkObjectKeys(definition, 'definition', [
    'version',
    'seedColors',
    'lightnessCurve',
    'chromaCurve',
    'format',
  ]);

  if (definition.version && definition.version !== 1) {
    throw new Error('definition.version: expected supported version 1');
  }

  if (!Array.isArray(definition.seedColors)) {
    definition.seedColors = [];
  }

  // if (
  //   !Array.isArray(definition.seedColors) ||
  //   definition.seedColors.length === 0
  // ) {
  //   throw new Error('definition.seedColors: expected a nonempty array');
  // }

  const entries: unknown[] = definition.seedColors as unknown[];
  const colors = Array.from(entries, normalizeSeedColor);

  return {
    version: 1,
    seedColors: dedupeSeedNames(colors),
    options: normalizeOptions(definition),
  };
}

function normalizeSeedColor(entry: unknown, index: number) {
  {
    const fieldName = `definition.seedColors[${index}]`;
    // let seed: Partial<NormalizedSeedColor> = {};

    let colorStr: string;
    let name: string = '';
    if (typeof entry === 'string') {
      colorStr = entry;
    } else {
      checkObjectKeys(entry, fieldName, ['name', 'color']);
      colorStr = entry.color as string;
      name = entry.name as string;
    }

    let parsed;
    try {
      parsed = new Color(colorStr.trim()).to('oklch');
    } catch (error) {
      throw new Error(
        `${fieldName}.color: expected a CSS color (${error instanceof Error ? error.message : String(error)})`,
        { cause: error },
      );
    }

    const [l, c, h] = parsed.coords;
    const coords = { l, c, h };
    checkCoordinates(coords, fieldName);

    const seed: NormalizedSeedColor = {
      name,
      ...coords,
    };

    if (!name) {
      seed.name = generateName(seed);
    }
    checkName(seed.name, `${fieldName}.name`);

    return seed;
  }
}

function normalizeOptions(options: unknown = {}): PaletteOptions {
  const supplied: Partial<PaletteOptions> = options || {};

  function option<K extends keyof PaletteOptions>(
    key: K,
    fallback: PaletteOptions[K],
  ): PaletteOptions[K] {
    const value = Object.hasOwn(supplied, key) ? supplied[key] : fallback;
    const values = OPTION_VALUES[key];

    if (!values.some((candidate) => candidate === value)) {
      throw new Error(`palette.${key}: expected one of ${values.join(', ')}`);
    }

    return value as PaletteOptions[K];
  }

  const result: PaletteOptions = {
    lightnessCurve: option('lightnessCurve', LightnessCurve.UNIFORM),
    chromaCurve: option('chromaCurve', ChromaCurve.CENTERED),
    format: option('format', ColorFormat.OKLCH),
  };
  return result;
}

/* Asserts `value` is an object with no unknown/unexpected keys */
function checkObjectKeys(
  value: unknown,
  fieldName: string,
  validKeys: readonly string[],
): asserts value is Record<string, unknown> {
  if (
    value === null ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    ![Object.prototype, null].includes(Object.getPrototypeOf(value))
  ) {
    throw new Error(`${fieldName}: expected a plain object`);
  }

  for (const key of Object.keys(value)) {
    if (!validKeys.includes(key)) {
      throw new Error(`${fieldName}.${key}: unknown field`);
    }
  }
}

function checkName(name: unknown, field: string): asserts name is string {
  if (
    typeof name !== 'string' ||
    !/^[a-zA-Z][a-zA-Z0-9]*(?:-[a-zA-Z0-9]+)*$/.test(name)
  ) {
    throw new Error(
      `${field}: expected an alphanumeric name such as "blue" or "BrandPrimary"`,
    );
  }
}

/** Validate numeric seeds without conversion, wrapping, clamping, or rounding. */
function checkCoordinates(
  value: Record<string, unknown>,
  field: string,
): asserts value is Record<string, unknown> & OklchColor {
  const { l, c, h } = value;
  if (typeof l !== 'number' || !Number.isFinite(l) || l < 0 || l > 1) {
    throw new Error(`${field}.l: expected finite lightness between 0 and 1`);
  }
  if (typeof c !== 'number' || !Number.isFinite(c) || c < 0) {
    throw new Error(`${field}.c: expected finite, nonnegative chroma`);
  }
  if (typeof h !== 'number' || !Number.isFinite(h)) {
    throw new Error(`${field}.h: expected a finite hue angle in degrees`);
  }
}

export {
  normalizePaletteDefinition,
  normalizeOptions,
  checkName,
  checkCoordinates,
};
