// Adresses en #/… : fonctionne tel quel sur GitHub Pages et hors ligne.
let routes, cleanup, main;
export const go = (path) => { location.hash = '#/' + path; };
export function start(table, view) {
  routes = table; main = view;
  addEventListener('hashchange', () => render(true));
  render(false);
}
export function render(animate = false) {
  const [name = 'aujourdhui', ...args] = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  const view = routes[name] || routes.aujourdhui;
  const draw = () => {
    cleanup?.(); cleanup = null;
    document.querySelector('dialog.sheet')?.close();
    cleanup = view(main, ...args) || null;
  };
  const moved = animate && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const after = () => {
    const tab = main.dataset.tab;
    for (const a of document.querySelectorAll('#nav a')) a.toggleAttribute('aria-current', a.dataset.tab === tab);
    for (const a of document.querySelectorAll('#nav a[aria-current]')) a.setAttribute('aria-current', 'page');
    if (animate) { scrollTo(0, 0); main.querySelector('h1')?.focus({ preventScroll: true }); }
  };
  if (moved) document.startViewTransition(draw).updateCallbackDone.then(after);
  else { draw(); after(); }
}
