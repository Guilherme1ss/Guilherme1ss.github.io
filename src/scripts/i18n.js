(() => {
  const D = window.__I18N || {},
    root = document.documentElement;
  const DOCS = {
    'versão geral': 'the overall version',
    'versão de uma regional': 'one regional version',
    'Estoque e Giro': 'Stock and Turnover',
    'Leitura da nota': 'Score Reading',
    'Captação e Avaliação': 'Sourcing and Appraisal',
    'Comparativo de Lojas': 'Store Comparison',
    'Análise de afinidade de compras': 'Purchase Affinity Analysis',
    'Apresentação do clube de vantagens': 'Loyalty Club Presentation',
  };
  const dn = (s) => DOCS[s] || s;
  const R = [
    [/^Página (\d+) de (\d+)$/, (m) => `Page ${m[1]} of ${m[2]}`],
    [/^Parte (\d+) de (\d+)$/, (m) => `Part ${m[1]} of ${m[2]}`],
    [/^Projeto (\d+) de (\d+)$/, (m) => `Project ${m[1]} of ${m[2]}`],
    [/^(.+) · (\d+) de (\d+)$/, (m) => `${D[m[1]] || m[1]} · ${m[2]} of ${m[3]}`],
    [/^Posição (\d+) de (\d+)$/, (m) => `Position ${m[1]} of ${m[2]}`],
    [/^Mostrar o arquivo inteiro, (\d+) linhas$/, (m) => `Show the whole file, ${m[1]} lines`],
    [
      /^Página (\d+) da (.+), com números inventados$/,
      (m) => `Page ${m[1]} of ${dn(m[2])}, with made-up numbers`,
    ],
    [/^Ampliar a página (\d+) da (.+)$/, (m) => `Enlarge page ${m[1]} of ${dn(m[2])}`],
    [/^Página (\d+) da (.+)$/, (m) => `Page ${m[1]} of ${dn(m[2])}`],
    [/^Páginas da (.+)$/, (m) => `Pages of ${dn(m[1])}`],
    [/^Ampliar a foto: (.+)$/, (m) => 'Enlarge photo: ' + (D[m[1]] || m[1])],
    [/^Foto (\d+) de (\d+)$/, (m) => `Photo ${m[1]} of ${m[2]}`],
    [/^(.+), páginas do PDF$/, (m) => (D[m[1]] || dn(m[1])) + ', PDF pages'],
    [/^(.+) em foco$/, (m) => (D[m[1]] || m[1]) + ' in focus'],
    [/^(.+), Guilherme Ferreira, portfólio$/, (m) => (D[m[1]] || m[1]) + ', Guilherme Ferreira, portfolio'],
  ];
  const tr = (s) => {
    const t = s.trim();
    if (!t) return null;
    let e = D[t];
    if (e == null)
      for (const [re, f] of R) {
        const m = t.match(re);
        if (m) {
          e = f(m);
          break;
        }
      }
    if (e == null || e === t) return null;
    const i = s.indexOf(t);
    return s.slice(0, i) + e + s.slice(i + t.length);
  };
  const SKIP = new Set(['SCRIPT', 'STYLE', 'PRE', 'CODE', 'TEXTAREA', 'IFRAME', 'TEMPLATE', 'svg']);
  const ATTRS = ['aria-label', 'title', 'alt', 'placeholder'];
  const skip = (el) => {
    for (let a = el; a && a !== document; a = a.parentNode) {
      if (a.nodeType !== 1) continue;
      if (SKIP.has(a.nodeName) || SKIP.has(a.tagName)) return true;
      if (
        a.classList &&
        (a.classList.contains('demo') ||
          a.classList.contains('pbhost') ||
          a.classList.contains('nmx') ||
          a.id === 'cs-b' ||
          a.hasAttribute('data-noi18n'))
      )
        return true;
    }
    return false;
  };
  const orig = new Map();
  let lang = 'pt',
    busy = false;
  const setText = (n, v) => {
    if (n.nodeValue !== v) n.nodeValue = v;
  };
  function enNode(n) {
    if (n.nodeType === 3) {
      if (n.parentNode && skip(n.parentNode)) return;
      const cur = n.nodeValue;
      const rec = orig.get(n);
      if (rec && rec.en === cur) return;
      const e = tr(cur);
      if (e != null) {
        orig.set(n, { pt: cur, en: e });
        setText(n, e);
      }
      return;
    }
    if (n.nodeType !== 1 || skip(n)) return;
    for (const a of ATTRS) {
      const v = n.getAttribute(a);
      if (v == null) continue;
      const k = 'data-i18n-' + a;
      if (n.getAttribute(k + '-en') === v) continue;
      const e = tr(v);
      if (e != null) {
        n.setAttribute(k, v);
        n.setAttribute(k + '-en', e);
        n.setAttribute(a, e);
      }
    }
    const w = document.createTreeWalker(n, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (x) => (x.nodeType === 1 && skip(x) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    let x;
    while ((x = w.nextNode())) {
      if (x.nodeType === 3) enNode(x);
      else
        for (const a of ATTRS) {
          const v = x.getAttribute(a);
          if (v == null) continue;
          const k = 'data-i18n-' + a;
          if (x.getAttribute(k + '-en') === v) continue;
          const e = tr(v);
          if (e != null) {
            x.setAttribute(k, v);
            x.setAttribute(k + '-en', e);
            x.setAttribute(a, e);
          }
        }
    }
  }
  function toPt() {
    for (const [n, r] of orig) if (n.nodeValue === r.en) n.nodeValue = r.pt;
    orig.clear();
    for (const a of ATTRS)
      document.querySelectorAll('[data-i18n-' + a + ']').forEach((el) => {
        const k = 'data-i18n-' + a;
        if (el.getAttribute(a) === el.getAttribute(k + '-en')) el.setAttribute(a, el.getAttribute(k));
        el.removeAttribute(k);
        el.removeAttribute(k + '-en');
      });
  }
  const title = () => {
    const e = tr(document.title);
    if (e != null) document.title = e;
  };
  const mo = new MutationObserver((ms) => {
    if (lang !== 'en' || busy) return;
    busy = true;
    try {
      for (const m of ms) {
        if (m.type === 'characterData') enNode(m.target);
        else if (m.type === 'attributes') enNode(m.target);
        else m.addedNodes.forEach(enNode);
      }
      title();
    } finally {
      busy = false;
    }
  });
  function notes(on) {
    document.querySelectorAll('.demo:not([data-i18n-own]),.pbhost,.nmx').forEach((d) => {
      const p = d.previousElementSibling;
      if (p && p.classList.contains('i18n-dn')) {
        p.hidden = !on;
        return;
      }
      if (!on) return;
      const s = document.createElement('p');
      s.className = 'i18n-dn';
      s.textContent = 'Interactive demo in Portuguese, the language the real tool runs in.';
      d.before(s);
    });
  }
  const btn = document.getElementById('lng');
  function set(l, save) {
    lang = l;
    root.lang = l === 'en' ? 'en' : 'pt-BR';
    busy = true;
    try {
      if (l === 'en') {
        enNode(document.body);
        title();
      } else {
        toPt();
        document.title = document.title.replace(/^(.+), Guilherme Ferreira, portfolio$/, (_, n) => {
          const pt = Object.keys(D).find((k) => D[k] === n);
          return (pt || n) + ', Guilherme Ferreira, portfólio';
        });
      }
    } finally {
      busy = false;
    }
    notes(l === 'en');
    if (btn)
      btn.querySelectorAll('button').forEach((b) => {
        const on = b.dataset.l === l;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.classList.toggle('on', on);
      });
    if (save)
      try {
        localStorage.setItem('gf-lang', l);
      } catch (e) {}
    document.dispatchEvent(new Event('idioma'));
  }
  mo.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRS,
  });
  let start = 'pt';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const s = localStorage.getItem('gf-lang');
    start = q === 'en' || q === 'pt' ? q : s === 'en' || s === 'pt' ? s : 'pt';
  } catch (e) {}
  if (btn)
    btn.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-l]');
      if (b && b.dataset.l !== lang) set(b.dataset.l, true);
    });
  set(start, false);
  window.__setLang = (l) => set(l, true);
})();
