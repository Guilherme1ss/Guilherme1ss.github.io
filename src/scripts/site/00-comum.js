const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (v, d = 0) =>
  Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const onSize = (el, fn) => {
  let w = 0;
  new ResizeObserver(() => {
    if (el.clientWidth && el.clientWidth !== w) {
      w = el.clientWidth;
      fn();
    }
  }).observe(el);
};
const IDX = [41.3, 43.0, 40.6, 44.1, 45.8, 44.2, 47.5, 46.9, 49.3, 48.1, 51.6, 52.4],
  W0 = 39;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let HERO = null;
const rng = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* rotas */
const SECS = {
  casos: 'projetos',
  principios: 'sobre',
  outros: 'projetos',
  caso: 'p/aging',
  destaques: 'projetos',
  quem: 'sobre',
};
const routes = $$('[data-route]');
const TITLE = 'Guilherme Ferreira, portfólio';
const nav = (first) => {
  let h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  let sec = null;
  if (h in SECS) {
    sec = h;
    h = SECS[sec];
  }
  let el = routes.find((r) => r.dataset.route === h);
  if (!el) {
    if (h) {
      el = routes.find((r) => r.dataset.route === '404');
      h = '404';
    } else {
      el = routes.find((r) => r.dataset.route === '');
      h = '';
    }
  }
  routes.forEach((r) => (r.hidden = r !== el));
  const cur = /^p\/|^financas$/.test(h) ? 'projetos' : h;
  $$('.bar nav a').forEach((a) => {
    const t = a.getAttribute('href').slice(2);
    a.toggleAttribute('aria-current', t === cur);
    if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page');
  });
  const h1 = el.querySelector('h1');
  document.title = h ? `${h1.textContent}, ${TITLE}` : TITLE;
  document.dispatchEvent(new CustomEvent('route', { detail: h }));
  if (sec) {
    const t = document.getElementById(sec);
    if (t) {
      requestAnimationFrame(() => t.scrollIntoView({ behavior: still || first ? 'auto' : 'smooth' }));
      return;
    }
  }
  if (first) return;
  scrollTo(0, 0);
  h1.focus({ preventScroll: true });
};
addEventListener('hashchange', () => nav(false));
nav(true);
$$('a[href^="http"],a[href^="mailto:"]').forEach((a) => {
  a.target = '_blank';
  a.rel = 'noopener';
});
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href^="#/"]');
  if (a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && a.getAttribute('href') === location.hash) {
    e.preventDefault();
    nav(false);
  }
});
