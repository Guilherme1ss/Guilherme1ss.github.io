/* acompanhamento das visitas com o Microsoft Clarity, sem cookies e sem pop-up (PT/EN).
   O build troca o marcador da linha "const ID" pelo ID do projeto no Clarity (site.json, "acompanhamento").
   O Clarity roda sempre no modo sem cookies (consentv2 negado): cada página conta separada.
   Nada aparece na tela: a explicação fica no botão "Privacidade" do rodapé, que abre um bloco
   curto com a opção de não medir este navegador.
   Nada carrega em navegador automatizado (navigator.webdriver, headless). ?medicao=off grava
   gf-sem-medicao e desliga a medição no site, no modo planilha e na 404; ?medicao=on liga de novo.
   Clique em contato (e-mail, WhatsApp, LinkedIn, GitHub) marca a gravação com upgrade, para o Clarity guardá-la. */
(() => {
  const ID = __CLARITY_ID__;
  if (!ID) return;
  const W = window,
    D = document,
    OFF = 'gf-sem-medicao';
  const robo =
    navigator.webdriver === true ||
    /HeadlessChrome|Headless|PhantomJS|Playwright|Puppeteer|Claude|Anthropic/i.test(navigator.userAgent || '');
  if (robo) return;
  const guardar = (v) => {
    try {
      v ? localStorage.setItem(OFF, '1') : localStorage.removeItem(OFF);
    } catch (e) {}
  };
  try {
    const q = new URLSearchParams(location.search).get('medicao');
    if (q === 'off') guardar(true);
    if (q === 'on') guardar(false);
  } catch (e) {}
  let off = false;
  try {
    off = localStorage.getItem(OFF) === '1';
  } catch (e) {}

  const T = {
    pt: {
      tit: 'Privacidade',
      txt: 'Este site conta as visitas com o Microsoft Clarity, sem cookies e sem saber quem você é: quais páginas são vistas, os cliques e o movimento do mouse. Serve só para eu melhorar o portfólio.',
      offtxt: 'A medição está desligada neste navegador.',
      parar: 'Não medir minhas visitas',
      voltar: 'Voltar a medir',
      fechar: 'Fechar',
      mais: 'Política do Clarity',
    },
    en: {
      tit: 'Privacy',
      txt: "This site counts visits with Microsoft Clarity, with no cookies and without knowing who you are: which pages are viewed, the clicks and the mouse movement. It's only used to improve the portfolio.",
      offtxt: 'Measurement is turned off in this browser.',
      parar: "Don't measure my visits",
      voltar: 'Measure again',
      fechar: 'Close',
      mais: 'Clarity policy',
    },
  };
  const lg = () => (D.documentElement.lang.startsWith('en') ? 'en' : 'pt');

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
    c('consentv2', { ad_Storage: 'denied', analytics_Storage: 'denied' });
    marcar();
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
    if (!ligado || off || pagina() !== 'site') return;
    c('set', 'rota', rota());
    c('event', 'rota ' + rota());
  });
  new MutationObserver(() => {
    if (ligado && !off) c('set', 'idioma', lg());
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
      if (!ligado || off) return;
      const el = e.target.closest && e.target.closest('a[href], button[data-l]');
      if (!el) return;
      if (el.matches('button[data-l]')) return c('event', 'idioma ' + el.dataset.l);
      const h = el.getAttribute('href');
      if (/\.pdf($|[?#])/i.test(h)) return c('event', 'pdf ' + h.split('/').pop().split(/[?#]/)[0]);
      for (const [re, nome] of ALVOS)
        if (re.test(h)) {
          c('event', nome);
          if (nome.startsWith('contato')) c('upgrade', nome);
          return;
        }
    },
    true,
  );

  let caixa = null;
  function texto() {
    if (!caixa) return;
    const t = T[lg()];
    caixa.setAttribute('aria-label', t.tit);
    caixa.querySelector('h2').textContent = t.tit;
    caixa.querySelector('p span').textContent = (off ? t.offtxt : t.txt) + ' ';
    caixa.querySelector('p a').textContent = t.mais;
    caixa.querySelector('[data-r="medir"]').textContent = off ? t.voltar : t.parar;
    caixa.querySelector('[data-r="fechar"]').textContent = t.fechar;
  }
  function estilo() {
    if (D.getElementById('gfpv-css')) return;
    const s = D.createElement('style');
    s.id = 'gfpv-css';
    s.textContent =
      '.gfpv{position:fixed;left:16px;bottom:16px;z-index:1300;max-width:380px;box-sizing:border-box;padding:14px 16px;' +
      'border:1px solid #30363c;border-radius:12px;background:#1a1d21f5;box-shadow:0 8px 24px #0006;color:#b3bac1;' +
      "font:13px/1.45 'Inter',system-ui,-apple-system,'Segoe UI',sans-serif;text-align:left}" +
      '.gfpv[hidden]{display:none}.gfpv h2{margin:0 0 6px;font-size:14px;font-weight:600;color:#f3f4f5}' +
      '.gfpv p{margin:0 0 12px}.gfpv a{color:#f3f4f5;text-underline-offset:3px}' +
      '.gfpv div{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}' +
      '.gfpv button{font:inherit;font-weight:600;min-height:32px;padding:6px 14px;border-radius:8px;cursor:pointer;' +
      'border:1px solid #30363c;background:none;color:#f3f4f5}.gfpv button:hover{border-color:#b3bac1}' +
      '.gfpv button[data-r="fechar"]{background:#f3f4f5;border-color:#f3f4f5;color:#111315}' +
      '.gfpv button[data-r="fechar"]:hover{background:#fff}' +
      '.gfpv button:focus-visible,.gfpv a:focus-visible{outline:2px solid #ff3b2f;outline-offset:2px}' +
      '@media (max-width:719px){.gfpv{left:12px;right:12px;max-width:none;bottom:max(12px,env(safe-area-inset-bottom))}}' +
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
        '<h2></h2><p><span></span><a href="https://privacy.microsoft.com/privacystatement" target="_blank" rel="noopener"></a></p>' +
        '<div><button type="button" data-r="medir"></button><button type="button" data-r="fechar"></button></div>';
      caixa.addEventListener('click', (e) => {
        const b = e.target.closest('button[data-r]');
        if (!b) return;
        if (b.dataset.r === 'fechar') return (caixa.hidden = true);
        off = !off;
        guardar(off);
        if (off && ligado) c('stop');
        if (!off) ligado ? c('start') : ligar();
        texto();
      });
      D.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && caixa && !caixa.hidden) caixa.hidden = true;
      });
      D.body.appendChild(caixa);
    }
    texto();
    caixa.hidden = false;
    caixa.querySelector('[data-r="fechar"]').focus();
  }
  D.addEventListener('click', (e) => {
    if (e.target.closest && e.target.closest('[data-privacidade]')) {
      e.preventDefault();
      abrir();
    }
  });

  if (!off) ligar();
})();
