import path from 'node:path';
import fs from 'node:fs';
import { outputPathExists, writeOutput } from '../../lib/writeOutput.ts';
import { getScaffoldDirectory } from '../../config/util.ts';
import { resolvedSeedNames } from '../../palette/seedsConfig.ts';
import type { ArgotConfig } from '../../config/types.ts';

const INIT_DEMO_HTML = 'demo.html';

const CARD_COLORS: Card[] = [
  { bg: 'bg-main', color: 'text-primary' },
  { bg: 'bg-main', color: 'text-secondary' },
  { bg: 'bg-main', color: 'text-subtle' },
  { bg: 'bg-inset', color: 'text-primary' },
  { bg: 'bg-inset', color: 'text-secondary' },
  { bg: 'bg-inset', color: 'text-subtle' },
  { bg: 'bg-raised', color: 'text-primary' },
  { bg: 'bg-raised', color: 'text-secondary' },
  { bg: 'bg-raised', color: 'text-subtle' },
  { bg: 'bg-inverse', color: 'text-inverse' },
];

interface Card {
  bg: string;
  color: string;
}

interface WriteInitDemoHtmlOptions {
  skipPaths?: ReadonlySet<string>;
  forcePaths?: ReadonlySet<string>;
}

interface WriteInitDemoHtmlResult {
  path: string;
  written: boolean;
}

function initDemoHtmlRelativePath(): string {
  return INIT_DEMO_HTML;
}

function stylesStylesheetHref(config: ArgotConfig): string {
  const directory = getScaffoldDirectory(config);
  return path.posix.join(directory.replace(/\\/g, '/'), 'index.css');
}

function generateDemoHtml(config: ArgotConfig): string {
  const stylesheet = stylesStylesheetHref(config);
  const seedNames = resolvedSeedNames(config);
  const paletteSection =
    seedNames.length === 0
      ? `    <p class="demo-note">No palette seeds yet. Add colors with <code>npx argot palette --add &lt;color&gt;</code>, then refresh this page.</p>`
      : seedNames.map(renderPaletteScaleSection).join('\n\n');
  const semanticCards = CARD_COLORS.map(renderSemanticCard).join('\n\n');

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Argot theme preview</title>
    <link rel="stylesheet" href="${stylesheet}" />
    <style>
      html[data-color-mode="dark"] {
        color-scheme: dark;
      }
      
      html[data-color-mode="light"] {
        color-scheme: light;
      }
        
      body {
        background: var(--bg-body);
        color: var(--text-primary);
        font-family: system-ui, sans-serif;
        line-height: 1.5;
        padding: 2rem clamp(1rem, 4vw, 3rem);
      }

      .main-container {
        background: var(--bg-main);
        padding: 1rem;
      }
      
      h1, h2, h3, p {
        margin: unset;
      }

      h3 {
        text-wrap: balance;
      }

      button {
        color: var(--text-primary);
        background-color: var(--bg-raised);
        border: 1px solid var(--border-color);
        border-radius: 5px;
      }

      .stack {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .prose > * + * {
        margin-block-start: 1em;
      }

      .container {
        padding: 1rem;
      }

      .demo-note {
        color: var(--text-secondary, inherit);
      }

      .palette-demo {
        display: flex;
        flex-wrap: wrap;
        margin: 0;
      }

      .palette-demo > div {
        display: flex;
        justify-content: end;
        align-items: end;
        background-color: var(--_c);
        color: #0008;
        font-size: 0.65rem;
        height: 50px;
        width: 50px;
        padding: 3px 6px;
      }

      .palette-demo > div:nth-child(n + 9) {
        color: #fff8;
      }

      .semantic-grid {
        display: grid;
        gap: 1rem;
        grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
      }

      .semantic-panel {
        border: 1px solid var(--border-color, color-mix(in oklab, canvastext 20%, canvas));
        border-radius: 0.5rem;
        padding: 1rem;
      }
    </style>
  </head>
  <body class="prose">
    <h1>Argot theme preview</h1>
    <div class="main-container stack">
      <p>
        Your color palette and semantic variables. Styles load from
        <code>${stylesheet}</code>.
        <button class="theme-switcher" type="button">Toggle light/dark</button>
      </p>

      <section class="prose">
        <h2 id="palette-heading">Palette</h2>
  ${paletteSection}
      </section>

      <section class="prose">
        <h2 id="semantics-heading">Semantic colors</h2>
        <div class="semantic-grid">
          ${semanticCards}
        </div>
      </section>
    </div>
    <script>
      const mode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      document.documentElement.dataset.colorMode = mode;
      const btn = document.querySelector('.theme-switcher');

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const nextMode = document.documentElement.dataset.colorMode === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.colorMode = nextMode;
      });
    </script>
  </body>
</html>
`;
}

function renderPaletteScaleSection(name: string): string {
  const swatches = Array.from({ length: 16 }, (_, index) => {
    const step = index + 1;
    return `        <div style="--_c: var(--${name}-${step})">${step}</div>`;
  }).join('\n');

  return `      <p>${name}</p>
      <div class="palette-demo" role="list" aria-label="${name} scale">
${swatches}
      </div>`;
}

function renderSemanticCard({ bg, color }: Card) {
  return `          <div class="semantic-panel prose" style="background-color: var(--${bg}); color: var(--${color})">
            <h3>${color} on ${bg}</h3>
            <p>Example body text to illustrate color contrast levels.</p>
          </div>`;
}

function writeInitDemoHtml(
  config: ArgotConfig,
  cwd: string = process.cwd(),
  { skipPaths, forcePaths }: WriteInitDemoHtmlOptions = {},
): WriteInitDemoHtmlResult {
  const resolved = path.resolve(cwd, INIT_DEMO_HTML);
  if (pathInSet(resolved, skipPaths)) {
    return { path: resolved, written: false };
  }
  const force = pathInSet(resolved, forcePaths);
  if (outputPathExists(resolved) && !force) {
    return { path: resolved, written: false };
  }
  const result = writeOutput(resolved, generateDemoHtml(config), {
    force,
    skipAssert: true,
    root: cwd,
  });
  return { path: result.path, written: result.written };
}

function pathInSet(resolved: string, paths?: ReadonlySet<string>): boolean {
  if (!paths?.size) {
    return false;
  }
  const canonical = realpathWhenExists(resolved);
  for (const candidate of paths) {
    if (realpathWhenExists(candidate) === canonical) {
      return true;
    }
  }
  return false;
}

function realpathWhenExists(resolved: string): string {
  try {
    return fs.realpathSync.native(resolved);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      return path.resolve(resolved);
    }
    throw error;
  }
}

export {
  INIT_DEMO_HTML,
  generateDemoHtml,
  initDemoHtmlRelativePath,
  writeInitDemoHtml,
  stylesStylesheetHref,
};
