function init() {
  const toggle = document.querySelector('.docs-nav-toggle');
  const close = document.querySelector('.docs-sidebar--close');

  toggle.addEventListener('click', handleClick);
  close.addEventListener('click', handleClick);
}

if (typeof document !== 'undefined') init(document);

function handleClick(e) {
  e.preventDefault();

  const toggle = document.querySelector('.docs-nav-toggle');
  const nav = document.querySelector('.docs-sidebar');
  const isActive = toggle.hasAttribute('data-active');

  if (isActive) {
    document.body.classList.remove('noscroll');
    nav.removeAttribute('data-active');
    toggle.removeAttribute('data-active');
  } else {
    document.body.classList.add('noscroll');
    nav.setAttribute('data-active', true);
    toggle.setAttribute('data-active', true);
  }
}
