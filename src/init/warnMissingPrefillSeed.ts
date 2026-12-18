import chalk from 'chalk';
import {
  configuredPrefillScale,
  prefillScaleIsMissing,
} from '../semantics/resolvePrefill.ts';
import type { ArgotConfig } from '../config/types.ts';

function warnMissingPrefillSeed(config: ArgotConfig): void {
  if (!prefillScaleIsMissing(config)) {
    return;
  }
  const scale = configuredPrefillScale(config);
  console.log(
    chalk.yellow(
      `Warning: semantics.prefill "${scale}" is not in palette.seedColors — skipping semantic prefill.\n`,
    ),
  );
}

export { warnMissingPrefillSeed };
