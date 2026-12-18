/* acompanhamento das visitas com o Microsoft Clarity e aviso de privacidade (PT/EN).
   O build troca o marcador da linha "const ID" pelo ID do projeto no Clarity (site.json, "acompanhamento").
   Antes da escolha: mede sem cookies. Aceitar: usa cookies para juntar as páginas da visita.
   Recusar: para de medir. A escolha fica no navegador (gf-privacidade) e vale no site,
   no modo planilha e na página 404.
   Nada carrega (nem o aviso) em navegador automatizado (navigator.webdriver, headless) nem
   num navegador com a medição desligada: ?medicao=off grava gf-sem-medicao, ?medicao=on apaga. */
(() => {
  const ID = __CLARITY_ID__;
  if (!ID) return;
  const W = window,
    D = document,
    CH = 'gf-privacidade',
    OFF = 'gf-sem-medicao';
  try {
    const q = new URLSearchParams(location.search).get('medicao');
    if (q === 'off') localStorage.setItem(OFF, '1');
    if (q === 'on') localStorage.removeItem(OFF);
  } catch (e) {}
  let off = false;
  try {
    off = localStorage.getItem(OFF) === '1';
  } catch (e) {}
  const robo =
    navigator.webdriver === true ||
    /HeadlessChrome|Headless|PhantomJS|Playwright|Puppeteer|Claude|Anthropic/i.test(navigator.userAgent || '');
  if (off || robo) return;
  const T = {
    pt: {
      txt: 'Uso o Microsoft Clarity para ver, sem saber quem você é, quais páginas são vistas, os cliques e o movimento do mouse. Com sua permissão, ele usa cookies para juntar as páginas da mesma visita.',
      sim: 'Aceitar',
      nao: 'Recusar',
      mais: 'Política do Clarity',
      rot: 'Aviso de privacidade',
    },
    en: {
      txt: "I use Microsoft Clarity to see, without knowing who you are, which pages are viewed, the clicks and the mouse movement. With your permission, it uses cookies to link the pages of the same visit.",
      sim: 'Accept',
      nao: 'Decline',
      mais: 'Clarity policy',
      rot: 'Privacy notice',
    },
  };
  const lg = () => (D.documentElement.lang.startsWith('en') ? 'en' : 'pt');
  let esc = null;
  try {
    esc = localStorage.getItem(CH);
  } catch (e) {}

  const c = (...a) => W.clarity && W.clarity(...a);
  let ligado = false;
  function ligar() {
    if (ligado) return;
    ligado = true;
    (function (c, l, a, r, i, t, y) {
      c[a] =
        c[a] ||
        function () {
          (c[a].q = c[a].q || []).push(arguments);
        };
      if (i === 'previa') return;
      t = l.createElement(r);
      t.async = 1;
      t.src = 'https://www.clarity.ms/tag/' + i;
      y = l.getElementsByTagName(r)[0];
      y.parentNode.insertBefore(t, y);
    })(W, D, 'clarity', 'script', ID);
    consent();
    marcar();
  }
  function consent() {
    const s = esc === 'sim' ? 'granted' : 'denied';
    c('consentv2', { ad_Storage: 'denied', analytics_Storage: s });
  }

  const rota = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')) || 'inicio';
  const pagina = () =>
    location.pathname.startsWith('/planilha') ? 'planilha' : D.querySelector('.nfsvg') ? '404' : 'site';
  function marcar() {
    c('set', 'pagina', pagina());
    c('set', 'idioma', lg());
    if (pagina() === 'site') {
      c('set', 'rota', rota());
      c('event', 'rota ' + rota());
    }
  }
  addEventListener('hashchange', () => {
    if (!ligado || pagina() !== 'site') return;
    c('set', 'rota', rota());
    c('event', 'rota ' + rota());
  });
  new MutationObserver(() => {
    if (ligado) c('set', 'idioma', lg());
    texto();
  }).observe(D.documentElement, { attributes: true, attributeFilter: ['lang'] });

  const ALVOS = [
    [/^mailto:/, 'contato e-mail'],
    [/wa\.me|whatsapp/, 'contato WhatsApp'],
    [/linkedin\.com/, 'contato LinkedIn'],
    [/github\.com/, 'contato GitHub'],
    [/^\/planilha\/?$/, 'abrir modo planilha'],
  ];
  D.addEventListener(
    'click',
    (e) => {
      if (!ligado) return;
      const el = e.target.closest && e.target.closest('a[href], button[data-l]');
      if (!el) return;
      if (el.matches('button[data-l]')) return c('event', 'idioma ' + el.dataset.l);
      const h = el.getAttribute('href');
      if (/\.pdf($|[?#])/i.test(h)) return c('event', 'pdf ' + h.split('/').pop().split(/[?#]/)[0]);
      for (const [re, nome] of ALVOS) if (re.test(h)) return c('event', nome);
    },
    true,
  );

  let caixa = null;
  function texto() {
    if (!caixa) return;
    const t = T[lg()];
    caixa.setAttribute('aria-label', t.rot);
    caixa.querySelector('p span').textContent = t.txt + ' ';
    caixa.querySelector('p a').textContent = t.mais;
    caixa.querySelector('[data-r="sim"]').textContent = t.sim;
    caixa.querySelector('[data-r="nao"]').textContent = t.nao;
  }
  function estilo() {
    if (D.getElementById('gfpv-css')) return;
    const s = D.createElement('style');
    s.id = 'gfpv-css';
    s.textContent =
      '.gfpv{position:fixed;left:16px;bottom:16px;z-index:1300;max-width:380px;box-sizing:border-box;padding:14px 16px;' +
      'border:1px solid #30363c;border-radius:12px;background:#1a1d21f5;box-shadow:0 8px 24px #0006;color:#b3bac1;' +
      "font:13px/1.45 'Inter',system-ui,-apple-system,'Segoe UI',sans-serif;text-align:left}" +
      '.gfpv[hidden]{display:none}.gfpv p{margin:0 0 12px}.gfpv a{color:#f3f4f5;text-underline-offset:3px}' +
      '.gfpv div{display:flex;gap:8px;justify-content:flex-end}' +
      '.gfpv button{font:inherit;font-weight:600;min-height:32px;padding:6px 14px;border-radius:8px;cursor:pointer;' +
      'border:1px solid #30363c;background:none;color:#f3f4f5}.gfpv button:hover{border-color:#b3bac1}' +
      '.gfpv button[data-r="sim"]{background:#f3f4f5;border-color:#f3f4f5;color:#111315}' +
      '.gfpv button[data-r="sim"]:hover{background:#fff}' +
      '.gfpv button:focus-visible,.gfpv a:focus-visible{outline:2px solid #ff3b2f;outline-offset:2px}' +
      '@media (max-width:719px){.gfpv{left:12px;right:12px;max-width:none;bottom:max(12px,env(safe-area-inset-bottom))}' +
      'body:has(.mobnote:not([hidden])) .gfpv{bottom:calc(max(12px,env(safe-area-inset-bottom)) + 64px)}}' +
      '@media print{.gfpv{display:none}}';
    D.head.appendChild(s);
  }
  function abrir() {
    estilo();
    if (!caixa) {
      caixa = D.createElement('section');
      caixa.className = 'gfpv';
      caixa.setAttribute('role', 'region');
      caixa.setAttribute('data-noi18n', '');
      caixa.innerHTML =
        '<p><span></span><a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener"></a></p>' +
        '<div><button type="button" data-r="nao"></button><button type="button" data-r="sim"></button></div>';
      caixa.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-r]');
        if (b) escolher(b.dataset.r);
      });
      D.body.appendChild(caixa);
    }
    texto();
    caixa.hidden = false;
  }
  function escolher(r) {
    esc = r;
    try {
      localStorage.setItem(CH, r);
    } catch (e) {}
    caixa.hidden = true;
    if (r === 'sim') {
      ligar();
      consent();
    } else if (ligado) {
      c('consent', false);
      c('stop');
    }
  }
  D.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('[data-privacidade]')) {
      e.preventDefault();
      abrir();
    }
  });

  if (esc !== 'nao') ligar();
  if (esc !== 'sim' && esc !== 'nao') {
    if (D.body) abrir();
    else D.addEventListener('DOMContentLoaded', abrir);
  }
})();
