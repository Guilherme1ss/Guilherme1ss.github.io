/* Início: o ponto final do título pula palavra por palavra até o lugar dele toda vez que o
   Início abre, e cada palavra reage quando é tocada. As palavras começam cifradas, com símbolos
   no lugar das letras, e cada uma é descriptografada quando o ponto pousa nela. Roda mesmo com "reduzir movimento" ligado
   no sistema (pedido do Guilherme, 17/12/2026). Usa GSAP e SplitText (assets/bibliotecas).
   O título tem data-noi18n: a tradução dele é feita aqui, porque o SplitText separa as palavras. */
(() => {
  const h1 = $('#h-home'),
    hpt = h1 && $('.hpt', h1),
    hl = h1 && $('.hl', h1),
    dot = h1 && $('.hdot', h1),
    ball = dot && dot.firstElementChild;
  if (!hpt || !hl || !ball) return;
  const G = window.gsap,
    S = window.SplitText,
    vivo = !!(G && S),
    pt = [hpt.textContent, hl.textContent],
    en = () => document.documentElement.lang === 'en',
    tr = (s) => (en() && (window.__I18N || {})[s]) || s;
  if (vivo) {
    G.registerPlugin(S);
    h1.classList.add('vivo');
  }
  let split = null,
    intro = null,
    hop = null,
    esperando = false;

  /* Palavra cifrada: o texto real continua no lugar (não muda a largura nem o que o leitor de tela
     lê), só recortado; os símbolos ficam por cima, um em cada letra. Há poucas letras no meio, para o
     texto continuar parecendo cifrado e não uma palavra errada. Símbolo mais largo que a letra
     encolhe para caber, e letra estreita só recebe símbolo estreito. */
  const LARGOS = [...'!@#$%&*?{}[]()<>/\\=+XKZRkxz'],
    FINOS = [...'!*?{}[]()/\\'],
    cifras = new Map();
  const embaralhar = (c) =>
    c.letras.forEach((l) => {
      const s = l.de[Math.floor(Math.random() * l.de.length)];
      l.el.dataset.s = s;
      const cabe = Math.min(1, (l.larg * 1.05) / c.medidas[s]);
      l.el.style.transform = `scale(${l.de === FINOS ? Math.max(0.8, cabe) : cabe})`;
    });
  let trocou = 0;
  const trocar = () => {
    const t = performance.now();
    if (t - trocou < 55) return;
    trocou = t;
    cifras.forEach(embaralhar);
  };
  const cifrar = (w) => {
    if (cifras.has(w)) return;
    const texto = w.textContent,
      real = document.createElement('span'),
      capa = document.createElement('span'),
      f = fs(),
      est = getComputedStyle(w),
      lapis = document.createElement('canvas').getContext('2d'),
      medidas = {},
      faixa = document.createRange();
    lapis.font = `${est.fontWeight} ${est.fontSize} ${est.fontFamily}`;
    LARGOS.forEach((s) => (medidas[s] = lapis.measureText(s).width));
    real.className = 'hwr';
    real.textContent = texto;
    capa.className = 'hwc';
    capa.setAttribute('aria-hidden', 'true');
    w.replaceChildren(real, capa);
    const r0 = real.getBoundingClientRect();
    const letras = [...texto].map((ch, i) => {
      faixa.setStart(real.firstChild, i);
      faixa.setEnd(real.firstChild, i + 1);
      const r = faixa.getBoundingClientRect(),
        el = document.createElement('i');
      el.style.left = r.left - r0.left + 'px';
      el.style.width = r.width + 'px';
      return { el, larg: r.width, fim: r.right - r0.left, de: r.width < f * 0.42 ? FINOS : LARGOS };
    });
    capa.append(...letras.map((l) => l.el));
    const c = { texto, real, letras, medidas, larg: r0.width };
    embaralhar(c);
    if (!cifras.size) G.ticker.add(trocar);
    cifras.set(w, c);
    revelar(w, 0);
  };
  /* k vai de 0 (tudo cifrado) a 1 (tudo legível), da esquerda para a direita */
  const revelar = (w, k) => {
    const c = cifras.get(w);
    if (!c) return;
    const n = Math.floor(k * c.letras.length);
    c.letras.forEach((l, i) => (l.el.hidden = i < n));
    c.real.style.clipPath = n ? `inset(-0.3em ${c.larg - c.letras[n - 1].fim}px -0.3em -0.3em)` : 'inset(0 100% 0 0)';
  };
  const abrir = (w) => {
    const c = cifras.get(w);
    if (!c) return;
    cifras.delete(w);
    w.textContent = c.texto;
    if (!cifras.size) G.ticker.remove(trocar);
  };
  const decifrar = (tl, w, at) => {
    const p = { k: 0 };
    tl.to(
      p,
      {
        k: 1,
        duration: 0.36,
        ease: 'none',
        onStart: () => cifrar(w),
        onUpdate: () => revelar(w, p.k),
        onComplete: () => abrir(w),
      },
      at
    );
  };
  /* antes de o ponto entrar: ele escondido e o título inteiro cifrado */
  const esconder = () => {
    if (!split || split.words.length < 2) return;
    esperando = true;
    G.set(ball, { opacity: 0 });
    split.words.forEach(cifrar);
  };

  const reset = () => {
    [intro, hop].forEach((t) => t && t.kill());
    intro = hop = null;
    if (!vivo) return;
    [...cifras.keys()].forEach(abrir);
    G.set([dot, ball], { clearProps: 'transform,opacity' });
    if (split) G.set(split.words, { clearProps: 'transform' });
  };
  const render = () => {
    const tocando = !!intro;
    reset();
    if (split) split.revert();
    hpt.textContent = tr(pt[0]);
    hl.textContent = tr(pt[1]);
    split = vivo ? S.create([hpt, hl], { type: 'words', wordsClass: 'hw', tag: 'span' }) : null;
    if (tocando) go();
    else if (esperando) esconder();
  };

  /* lugar de pouso em cima de cada palavra, medido a partir do lugar do ponto */
  const ALTA = /[A-ZÀ-Ýbdfhiklt0-9áàâãéêíóôõú]/;
  const fs = () => parseFloat(getComputedStyle(h1).fontSize);
  const base = () => {
    const r = dot.getBoundingClientRect();
    return { cx: r.left + r.width / 2, top: r.top };
  };
  const spot = (w, b0, f, cifrada) => {
    const r = w.getBoundingClientRect(),
      alta = cifrada || ALTA.test(w.textContent);
    return { x: r.left + r.width / 2 - b0.cx, y: r.top - b0.top - f * (alta ? 0.74 : 0.56) };
  };

  /* um pulo de a até b a partir de "at" na linha do tempo; devolve o momento do pouso */
  const pouso = (tl, at, f, w) => {
    tl.to(ball, { scaleX: 1.32, scaleY: 0.72, duration: 0.07, ease: 'power1.out' }, at).to(
      ball,
      { scaleX: 1, scaleY: 1, duration: 0.24, ease: 'power2.out' },
      at + 0.07
    );
    if (w) tl.to(w, { y: f * 0.06, duration: 0.09, ease: 'power1.out', yoyo: true, repeat: 1 }, at);
    return at;
  };
  const pulo = (tl, a, b, at, f, w) => {
    const dist = Math.hypot(b.x - a.x, b.y - a.y),
      dur = 0.3 + (Math.min(dist, 600) / 600) * 0.22,
      alto = Math.min(a.y, b.y) - (f * 0.5 + Math.min(dist * 0.14, f * 0.7));
    tl.to(dot, { x: b.x, duration: dur, ease: 'none' }, at)
      .to(ball, { y: alto, duration: dur / 2, ease: 'power2.out' }, at)
      .to(ball, { y: b.y, duration: dur / 2, ease: 'power2.in' }, at + dur / 2)
      .to(ball, { scaleX: 0.9, scaleY: 1.12, duration: dur * 0.22, ease: 'power1.in' }, at + dur * 0.78);
    return pouso(tl, at + dur, f, w);
  };

  const play = () => {
    if (!vivo || h1.offsetParent === null || !split) return;
    reset();
    esperando = false;
    const ws = split.words,
      f = fs(),
      b0 = base();
    if (ws.length < 2) return;
    const pts = ws.map((w) => spot(w, b0, f, true));
    pts.push({ x: 0, y: 0 });
    ws.forEach(cifrar);
    G.set(dot, { x: pts[0].x });
    G.set(ball, { y: pts[0].y - f * 1.6, opacity: 0, transformOrigin: '50% 85%' });
    const tl = (intro = G.timeline({ delay: 0.35, onComplete: () => (intro = null) }));
    tl.to(ball, { opacity: 1, duration: 0.3, ease: 'none' }, 0)
      .to(ball, { y: pts[0].y, duration: 0.5, ease: 'power2.in' }, 0);
    let at = pouso(tl, 0.5, f, ws[0]);
    decifrar(tl, ws[0], at);
    for (let i = 1; i < pts.length; i++) {
      at = pulo(tl, pts[i - 1], pts[i], at, f, ws[i]);
      if (ws[i]) decifrar(tl, ws[i], at);
    }
    tl.to(ball, { scaleX: 1.12, scaleY: 0.9, duration: 0.12, ease: 'sine.inOut', yoyo: true, repeat: 1 }, at + 0.3);
  };

  /* toque numa palavra: o ponto vai até ela, a palavra pula e se decifra de novo, e o ponto volta para o lugar */
  const toque = (w) => {
    if (intro) intro.progress(1);
    if (hop) hop.progress(1);
    const f = fs(),
      b0 = base(),
      p = spot(w, b0, f),
      casa = { x: 0, y: 0 },
      tl = (hop = G.timeline({ onComplete: () => (hop = null) }));
    G.set(ball, { transformOrigin: '50% 85%' });
    const at = pulo(tl, casa, p, 0, f, null);
    decifrar(tl, w, at);
    tl.to(w, { y: -f * 0.2, duration: 0.2, ease: 'power2.out' }, at + 0.04)
      .to(w, { y: 0, duration: 0.55, ease: 'bounce.out' }, at + 0.24)
      .to(w, { rotation: -4, duration: 0.1, ease: 'sine.out', yoyo: true, repeat: 1 }, at + 0.04);
    pulo(tl, p, casa, at + 0.12, f, null);
  };

  render();
  document.addEventListener('idioma', render);
  if (!vivo) return;
  addEventListener('resize', () => {
    if (intro) intro.progress(1);
    if (hop) hop.progress(1);
  });
  h1.addEventListener('click', (e) => {
    const w = e.target.closest('.hw'),
      sel = getSelection();
    if (w && (!sel || sel.isCollapsed)) toque(w);
  });
  h1.addEventListener('pointerover', (e) => {
    const w = e.pointerType === 'mouse' && e.target.closest('.hw');
    if (w && !intro && !hop) G.to(w, { y: -fs() * 0.05, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
  });
  h1.addEventListener('pointerout', (e) => {
    const w = e.pointerType === 'mouse' && e.target.closest('.hw');
    if (w && !w.contains(e.relatedTarget) && !hop)
      G.to(w, { y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
  });
  /* roda quando o título aparece de fato na tela e a página terminou de carregar: ao carregar
     ou recarregar, ao voltar para o Início, ao voltar pelo histórico e quando a aba ou a prévia
     fica visível. Enquanto espera o carregamento, o ponto fica escondido para não aparecer parado
     e depois sumir. */
  let armado = false,
    visivel = false;
  const go = () => {
    if (!vivo) return;
    if (document.hidden || !visivel) {
      armado = true;
      return;
    }
    armado = false;
    pronto.then(() => requestAnimationFrame(() => requestAnimationFrame(play)));
  };
  new IntersectionObserver((es) => {
    visivel = es[es.length - 1].isIntersecting;
    if (visivel && armado) go();
  }).observe(h1);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && armado) go();
  });
  addEventListener('pageshow', (e) => {
    if (e.persisted) go();
  });
  let rota = h1.offsetParent !== null ? '' : '-';
  document.addEventListener('route', (e) => {
    const antes = rota;
    rota = e.detail;
    if (rota === '' && antes !== '') {
      /* Ao voltar para o Início, o Chrome remonta o título que estava escondido e pode perder os
         espaços entre as palavras separadas. Por isso o título é separado de novo, já visível. */
      void h1.offsetWidth;
      render();
      esconder();
      go();
    } else if (rota !== '') {
      armado = esperando = false;
      reset();
    }
  });
  if (h1.offsetParent !== null) {
    armado = true;
    esconder();
  }
})();
