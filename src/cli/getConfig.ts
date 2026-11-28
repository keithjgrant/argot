import { createRequire } from 'module';
import { FileSearcher, type SearcherOptions } from 'search-closest';

export interface ArgotConfig {
  cssSource?: string;
  cssDest?: string;
  lintConfig?: string;
  minify?: boolean | 'both';
}

type SearchTarget =
  string | { name: string; filter: SearcherOptions['filter'] };

const CONFIG_FILES: SearchTarget[] = [
  {
    name: 'package.json',
    async filter({ path }: { path: string }) {
      try {
        return Boolean(await loadConfigFromPackageJson(path));
      } catch {
        return false;
      }
    },
  },
  // '.argotrc',
  '.argotrc.json',
  'argot.config.json',
];

const require = createRequire(import.meta.url);

async function loadConfigFromPackageJson(path: string) {
  const json = await import(path);
  const { argot } = JSON.parse(json);
  return !!argot;
}

export async function getConfig() {
  const searcher = new FileSearcher(CONFIG_FILES);

  const startDirectory = process.cwd();
  const path = await searcher.search(startDirectory);

  if (path === undefined) {
    return undefined;
  }
  const result = require(path);

  if (path.endsWith('package.json')) {
    return result.argot;
  }

  return result;
}
