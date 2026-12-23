const INIT_DEMO_HTML = 'demo.html';

interface SemanticPreviewCard {
  bg: string;
  color: string;
}

const SEMANTIC_PREVIEW_CARDS: SemanticPreviewCard[] = [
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

export { INIT_DEMO_HTML, SEMANTIC_PREVIEW_CARDS, type SemanticPreviewCard };
