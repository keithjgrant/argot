export type SemanticColorMode = 'light' | 'dark' | 'both';

export interface SemanticPrefillRequest {
  scale: string;
  mode: SemanticColorMode;
}

type StepPair = { light: number; dark: number };

/** Heuristic steps aligned with website/styles/semantics.css (neutral scale). */
const PREFILL_STEPS: Record<string, StepPair> = {
  '--bg-body': { light: 2, dark: 13 },
  '--bg-main': { light: 2, dark: 13 },
  '--bg-inset': { light: 1, dark: 15 },
  '--bg-raised': { light: 3, dark: 12 },
  '--bg-inverse': { light: 15, dark: 5 },
  '--text-primary': { light: 15, dark: 1 },
  '--text-secondary': { light: 12, dark: 3 },
  '--text-subtle': { light: 9, dark: 6 },
  '--text-inverse': { light: 3, dark: 14 },
  '--border-color': { light: 4, dark: 10 },
  '--border-color-subtle': { light: 3, dark: 12 },
};

function scaleVar(scale: string, step: number): string {
  return `var(--${scale}-${step})`;
}

function formatPrefillValue(
  scale: string,
  mapping: StepPair,
  mode: SemanticColorMode,
): string {
  const { light, dark } = mapping;
  if (mode === 'light') {
    return scaleVar(scale, light);
  }
  if (mode === 'dark') {
    return scaleVar(scale, dark);
  }
  return `light-dark(${scaleVar(scale, light)}, ${scaleVar(scale, dark)})`;
}

function isEmptySemanticValue(value: string): boolean {
  return value.trim() === '';
}

/**
 * Fill empty semantic color slots from a primitive scale. Skips tokens that
 * already have values unless `force` is set.
 *
 * Expects scaffold-style CSS: one custom property per line, `name: value;`.
 */
function populateSemanticColors(
  css: string,
  request: SemanticPrefillRequest,
  { force = false }: { force?: boolean } = {},
): string {
  const { scale, mode } = request;

  return css
    .split('\n')
    .map((line) => {
      const match = line.match(/^(\s*(--[\w-]+):)(.*?)(;)\s*$/);
      if (!match) {
        return line;
      }

      const [, prefix, name, valuePart] = match;
      const mapping = PREFILL_STEPS[name];
      if (!mapping) {
        return line;
      }

      if (!force && !isEmptySemanticValue(valuePart)) {
        return line;
      }

      const filled = formatPrefillValue(scale, mapping, mode);
      return `${prefix} ${filled};`;
    })
    .join('\n');
}

function parseColorMode(value: string): SemanticColorMode | undefined {
  if (value === 'light' || value === 'dark' || value === 'both') {
    return value;
  }
  return undefined;
}

export { populateSemanticColors, parseColorMode, PREFILL_STEPS };
