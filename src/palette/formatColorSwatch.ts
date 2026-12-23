import Color from 'colorjs.io';
import chalk from 'chalk';
import type { OklchColor } from './types.ts';

const DEFAULT_SWATCH_CHAR = '█';

/**
 * Terminal block swatch for a CSS color string or OKLCH coordinates.
 * Returns an empty string when the color cannot be rendered.
 */
function formatColorSwatch(
  source: string | OklchColor,
  { character = DEFAULT_SWATCH_CHAR }: { character?: string } = {},
): string {
  const color = colorFromSwatchSource(source);
  if (!color) {
    return '';
  }
  const [r, g, b] = srgbBytesFromColor(color);
  return chalk.rgb(r, g, b)(character);
}

function formatSeedLabel(
  name: string,
  color: string | OklchColor,
  { character = DEFAULT_SWATCH_CHAR }: { character?: string } = {},
): string {
  const swatch = formatColorSwatch(color, { character });
  return swatch ? `${swatch} ${name}` : name;
}

function srgbBytesFromColor(color: Color): [number, number, number] {
  const srgb = color.to('srgb');
  return srgb.coords.map((channel) => {
    const normalized = typeof channel === 'number' ? channel : 0;
    return Math.round(Math.max(0, Math.min(255, normalized * 255)));
  }) as [number, number, number];
}

function colorFromSwatchSource(source: string | OklchColor): Color | undefined {
  try {
    if (typeof source === 'string') {
      return new Color(source.trim()).to('srgb');
    }
    return new Color({
      space: 'oklch',
      coords: [source.l, source.c, source.h],
    }).to('srgb');
  } catch {
    return undefined;
  }
}

export { DEFAULT_SWATCH_CHAR, formatColorSwatch, formatSeedLabel };
