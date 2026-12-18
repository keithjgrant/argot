import { normalizePaletteDefinition } from './validation.ts';
import type {
  ArgotConfig,
  PaletteDefinition,
  SeedColor,
} from '../config/types.ts';

function paletteDefinitionFromConfig(config: ArgotConfig): PaletteDefinition {
  const palette = (config.palette ?? {}) as PaletteDefinition & {
    output?: string;
  };
  const { output: _legacyOutput, ...definition } = palette;
  void _legacyOutput;
  return {
    seedColors: [],
    ...definition,
  };
}

function resolvedSeedNames(config: ArgotConfig): string[] {
  return resolvedSeedsWithColors(config).map((seed) => seed.name);
}

function resolvedSeedsWithColors(
  config: ArgotConfig,
): { name: string; color: string }[] {
  const definition = paletteDefinitionFromConfig(config);
  const raw = definition.seedColors ?? [];
  if (raw.length === 0) {
    return [];
  }
  const normalized = normalizePaletteDefinition(definition).seedColors;
  return normalized.map((seed, index) => {
    const entry = raw[index];
    const color = typeof entry === 'string' ? entry : entry.color;
    return { name: seed.name, color };
  });
}

function validatePaletteDefinition(definition: PaletteDefinition): void {
  normalizePaletteDefinition(definition);
}

function addSeedToConfig(
  config: ArgotConfig,
  name: string,
  color: string,
): ArgotConfig {
  const palette = config.palette ?? {};
  const definition = paletteDefinitionFromConfig(config);
  const seedColors: SeedColor[] = [
    ...(definition.seedColors ?? []),
    { name: name.trim(), color: color.trim() },
  ];
  const nextDefinition = { ...definition, seedColors };
  validatePaletteDefinition(nextDefinition);

  return {
    ...config,
    palette: {
      ...palette,
      ...nextDefinition,
    },
  };
}

function removeSeedFromConfig(config: ArgotConfig, name: string): ArgotConfig {
  const names = resolvedSeedNames(config);
  const index = names.indexOf(name);
  if (index === -1) {
    throw new Error(`Seed not found: ${name}`);
  }

  const palette = config.palette ?? {};
  const definition = paletteDefinitionFromConfig(config);
  const seedColors = (definition.seedColors ?? []).filter(
    (_seed, seedIndex) => seedIndex !== index,
  );
  const nextDefinition = { ...definition, seedColors };
  validatePaletteDefinition(nextDefinition);

  return {
    ...config,
    palette: {
      ...palette,
      ...nextDefinition,
    },
  };
}

export {
  addSeedToConfig,
  paletteDefinitionFromConfig,
  removeSeedFromConfig,
  resolvedSeedNames,
  resolvedSeedsWithColors,
};
