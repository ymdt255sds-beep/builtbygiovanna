// Shared navigation for all five pages.
const toggle = document.querySelector('#menu-toggle');
const nav = document.querySelector('#primary-nav');
const closeMenu = () => {
  toggle.setAttribute('aria-expanded', 'false');
  toggle.setAttribute('aria-label', 'Open navigation menu');
  nav.classList.remove('open');
};
toggle.addEventListener('click', () => {
  const open = toggle.getAttribute('aria-expanded') !== 'true';
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
  nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    closeMenu();
    toggle.focus();
  }
});
const desktopMenu = window.matchMedia('(min-width: 901px)');
desktopMenu.addEventListener('change', event => { if (event.matches) closeMenu(); });
document.querySelector('#copyright-year').textContent = new Date().getFullYear();

// Keep old homepage section bookmarks working after moving to five pages.
const legacySections = {
  '#services': 'services.html',
  '#packages': 'services.html#packages',
  '#about': 'about.html',
  '#journal': 'about.html#journal',
  '#contact': 'contact.html',
  '#workshop': 'portfolio.html#star-table'
};
const routeLegacySection = () => {
  const isHome = /\/(?:index\.html)?$/.test(window.location.pathname);
  if (isHome && Object.hasOwn(legacySections, window.location.hash)) {
    window.location.replace(legacySections[window.location.hash]);
  }
};
routeLegacySection();
window.addEventListener('hashchange', routeLegacySection);
