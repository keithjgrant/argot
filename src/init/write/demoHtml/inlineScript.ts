/** Light/dark toggle for the init theme preview. */
const DEMO_INLINE_SCRIPT = `
      const mode = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
      document.documentElement.dataset.colorMode = mode;
      const btn = document.querySelector('.theme-switcher');

      btn.addEventListener('click', (e) => {
        e.preventDefault();
        const nextMode = document.documentElement.dataset.colorMode === 'dark' ? 'light' : 'dark';
        document.documentElement.dataset.colorMode = nextMode;
      });
    `;

export { DEMO_INLINE_SCRIPT };
