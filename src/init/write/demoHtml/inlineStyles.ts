/** Styles for the demo.html page */
const DEMO_INLINE_STYLES = `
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
        border: 1px solid var(--border-color);
        border-radius: 0.5rem;
        padding: 1rem;
      }
    `;

export { DEMO_INLINE_STYLES };
