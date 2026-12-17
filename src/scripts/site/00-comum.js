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

/* Página pronta: carregou por inteiro (evento load), as fontes estão prontas e as imagens do
   topo do Início já foram decodificadas. As animações do Início só começam depois disso
   (pedido do Guilherme, 17/12/2026). Se fontes ou imagens travarem, segue 3 s depois do load. */
let PRONTO = false;
const pronto = (
  document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise((ok) => addEventListener('load', ok, { once: true }))
)
  .then(() =>
    Promise.race([
      Promise.all([
        document.fonts ? document.fonts.ready : 0,
        ...$$('.home .hero img').map((i) => (i.decode ? i.decode().catch(() => 0) : 0)),
      ]),
      new Promise((ok) => setTimeout(ok, 3000)),
    ])
  )
  .then(() => {
    PRONTO = true;
  });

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
const TITLE = ' - Guilherme Ferreira';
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
  /* a aba segue o padrão "Nome da página - Guilherme Ferreira", com o nome como está no menu (Início, Sobre mim,
     Projetos, Contato); só as páginas que não estão no menu, como a de cada projeto, usam o título principal delas */
  const mn = $$('.bar nav a').find((a) => a.getAttribute('href').slice(2) === h && !a.classList.contains('hplan'));
  document.title = (mn || h1).textContent.trim() + TITLE;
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
