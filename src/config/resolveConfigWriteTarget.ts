import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

const JSON_CONFIG_NAMES = [
  '.argot.json',
  'argot.json',
  '.argotrc.json',
  'argot.config.json',
] as const;

export type ConfigWriteTarget =
  { kind: 'package.json'; path: string } | { kind: 'json'; path: string };

/**
 * Decide where `init` (and future config mutation) should write Argot config.
 * Matches priority in docs/cli.md: `package.json#argot` when present, else the
 * first existing JSON config file, else a new `.argot.json` in `cwd`.
 */
function resolveConfigWriteTarget(
  cwd: string = process.cwd(),
): ConfigWriteTarget {
  const packagePath = path.join(cwd, 'package.json');
  if (fs.existsSync(packagePath)) {
    try {
      const json = require(packagePath) as { argot?: unknown };
      if (json.argot !== undefined) {
        return { kind: 'package.json', path: packagePath };
      }
    } catch {
      // fall through to JSON config names
    }
  }

  for (const name of JSON_CONFIG_NAMES) {
    const filePath = path.join(cwd, name);
    if (fs.existsSync(filePath)) {
      return { kind: 'json', path: filePath };
    }
  }

  return { kind: 'json', path: path.join(cwd, '.argot.json') };
}

export { resolveConfigWriteTarget, JSON_CONFIG_NAMES };
