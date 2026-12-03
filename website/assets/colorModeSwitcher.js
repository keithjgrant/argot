const STORAGE_KEY = 'argot-color-mode';

function init() {
  const stored = getStoredMode();
  if (stored) {
    applyColorMode(stored);
  } else {
    // document.documentElement.dataset.colorMode = getSystemMode();
  }

  const toggleButton = document.querySelector('.theme-switcher');
  if (!toggleButton) {
    return;
  }

  toggleButton.addEventListener('click', () => {
    const current = getEffectiveMode();
    const next = current === 'dark' ? 'light' : 'dark';
    applyColorMode(next);
  });
}

init();

function getEffectiveMode() {
  return getStoredMode() ?? getSystemMode();
}

function getSystemMode() {
  return window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

function getStoredMode() {
  try {
    const scheme = localStorage.getItem(STORAGE_KEY);
    if (scheme === 'light' || scheme === 'dark') {
      return scheme;
    }
  } catch {
    // ignore unavailable storage
  }
  return null;
}

function applyColorMode(mode) {
  document.documentElement.dataset.colorMode = mode;

  try {
    localStorage.setItem(STORAGE_KEY, mode);
  } catch {
    // ignore unavailable storage
  }
}
