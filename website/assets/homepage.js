const labels = [
  'toolset',
  'processor',
  'palette builder',
  'vocabulary',
  'quick start',
  'lint plugin',
];

const colors = [
  '--text-success',
  '--text-danger',
  '--text-info',
  '--text-warning',
];

function init() {
  const accent = document.querySelector('.hero__accent');
  let lIndex = 0;
  let cIndex = 0;

  const update = () => {
    accent.innerHTML = labels[lIndex];
    accent.style.color = `var(${colors[cIndex]})`;

    lIndex = (lIndex + 1) % labels.length;
    cIndex = (cIndex + 1) % colors.length;
  };

  update();
  setInterval(update, 5000);
}

init();
