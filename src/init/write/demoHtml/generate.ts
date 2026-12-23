import path from 'node:path';
import { getScaffoldDirectory } from '../../../config/util.ts';
import { DEMO_INLINE_SCRIPT } from './inlineScript.ts';
import { DEMO_INLINE_STYLES } from './inlineStyles.ts';
import { renderPaletteSection, renderSemanticGrid } from './sections.ts';
import type { ArgotConfig } from '../../../config/types.ts';

function stylesStylesheetHref(config: ArgotConfig): string {
  const directory = getScaffoldDirectory(config);
  return path.posix.join(directory.replace(/\\/g, '/'), 'index.css');
}

function generateDemoHtml(config: ArgotConfig): string {
  const stylesheet = stylesStylesheetHref(config);
  const paletteSection = renderPaletteSection(config);
  const semanticCards = renderSemanticGrid();

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Argot theme preview</title>
    <link rel="stylesheet" href="${stylesheet}" />
    <style>${DEMO_INLINE_STYLES}</style>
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
    <script>${DEMO_INLINE_SCRIPT}</script>
  </body>
</html>
`;
}

export { generateDemoHtml, stylesStylesheetHref };
