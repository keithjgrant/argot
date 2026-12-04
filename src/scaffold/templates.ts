interface Template {
  file: string;
  contents: string;
}

export const templates: Template[] = [
  {
    file: 'index.css',
    contents: `@layer reset, base, theme, layout, modules, utilities;

@import 'reset.css' layer(reset);
@import 'base.css' layer(base);
@import 'vars-primitive.css' layer(theme);
@import 'vars-semantic.css' layer(theme);
@import 'layout.css' layer(layout);
@import 'modules/index.css' layer(modules);
`,
  },
  {
    file: 'reset.css',
    contents: `*,
*::before,
*::after {
  box-sizing: border-box;
}

html {
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
  font-synthesis: none;
  -moz-text-size-adjust: none;
  -webkit-text-size-adjust: none;
  text-size-adjust: none;
}

body {
  margin: unset;
  font-size-adjust: from-font;
}

button,
input,
textarea,
select {
  font: inherit;
}

img,
picture,
svg,
canvas {
  display: block;
  max-inline-size: 100%;
  block-size: auto;
}
`,
  },
  { file: 'base.css', contents: '' },
  { file: 'layout.css', contents: '' },
  { file: 'modules/index.css', contents: '' },
];
