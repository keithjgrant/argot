import { resolvedSeedNames } from '../../../palette/seedsConfig.ts';
import {
  SEMANTIC_PREVIEW_CARDS,
  type SemanticPreviewCard,
} from './constants.ts';
import type { ArgotConfig } from '../../../config/types.ts';

function renderPaletteSection(config: ArgotConfig): string {
  const seedNames = resolvedSeedNames(config);
  if (seedNames.length === 0) {
    return `    <p class="demo-note">No palette seeds yet. Add colors with <code>npx argot palette --add &lt;color&gt;</code>, then refresh this page.</p>`;
  }
  return seedNames.map(renderPaletteScaleSection).join('\n\n');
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

function renderSemanticGrid(): string {
  return SEMANTIC_PREVIEW_CARDS.map(renderSemanticCard).join('\n\n');
}

function renderSemanticCard({ bg, color }: SemanticPreviewCard): string {
  return `          <div class="semantic-panel prose" style="background-color: var(--${bg}); color: var(--${color})">
            <h3>${color} on ${bg}</h3>
            <p>Example body text to illustrate color contrast levels.</p>
          </div>`;
}

export {
  renderPaletteSection,
  renderPaletteScaleSection,
  renderSemanticGrid,
  renderSemanticCard,
};
