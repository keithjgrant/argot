import { confirm, select } from '@inquirer/prompts';
import {
  ChromaCurve,
  ColorFormat,
  LightnessCurve,
  type ChromaCurveEnum,
  type ColorFormatEnum,
  type LightnessCurveEnum,
} from '../../palette/types.ts';
import type { PaletteDefinition } from '../../config/types.ts';

async function promptPaletteOptions(
  palette: PaletteDefinition,
): Promise<PaletteDefinition> {
  const customize = await confirm({
    message: 'Customize palette generation (curves / format)?',
    default: false,
  });

  if (!customize) {
    return palette;
  }

  const lightnessCurve = await select<LightnessCurveEnum>({
    message: 'Lightness curve',
    choices: Object.values(LightnessCurve).map((value) => ({
      name: value,
      value,
    })),
    default: palette.lightnessCurve ?? LightnessCurve.UNIFORM,
  });

  const chromaCurve = await select<ChromaCurveEnum>({
    message: 'Chroma curve',
    choices: Object.values(ChromaCurve).map((value) => ({
      name: value,
      value,
    })),
    default: palette.chromaCurve ?? ChromaCurve.CENTERED,
  });

  const format = await select<ColorFormatEnum>({
    message: 'CSS format',
    choices: Object.values(ColorFormat).map((value) => ({
      name: value,
      value,
    })),
    default: palette.format ?? ColorFormat.OKLCH,
  });

  return {
    ...palette,
    lightnessCurve,
    chromaCurve,
    format,
  };
}

export { promptPaletteOptions };
