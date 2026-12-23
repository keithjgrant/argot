import { createRequire } from 'module';
import { FileSearcher, type SearcherOptions } from 'search-closest';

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
  '.argot.json',
  'argot.json',
  '.argotrc.json',
  'argot.config.json',
];

const require = createRequire(import.meta.url);

async function loadConfigFromPackageJson(path: string) {
  const json = require(path);
  return !!json.argot;
}

export async function getConfig() {
  const searcher = new FileSearcher(CONFIG_FILES);

  const startDirectory = process.cwd();
  const path = await searcher.search(startDirectory);

  if (path === undefined) {
    return undefined;
  }

  const resolved = require.resolve(path);
  delete require.cache[resolved];
  const result = require(resolved);

  if (path.endsWith('package.json')) {
    return result.argot;
  }

  return result;
}
