/* Título do Início cifrado desde a primeira imagem da página. Fica embutido logo depois do <h1>
   (componentes/paginas.py), para o texto não aparecer legível enquanto os outros scripts carregam.
   site/15-ponto-que-pula.js assume daqui: chama abrirTudo(), separa as palavras com o SplitText e
   decifra cada uma quando o ponto pousa. Se ele não chegar, o título se abre sozinho. */
(() => {
  document.documentElement.classList.remove('cifrando');
  /* Palavra cifrada: o texto real continua no lugar (não muda a largura nem o que o leitor de tela
     lê), só recortado; os símbolos ficam por cima, um em cada letra. Há poucas letras no meio, para o
     texto continuar parecendo cifrado e não uma palavra errada. Símbolo mais largo que a letra
     encolhe para caber, e letra estreita só recebe símbolo estreito. */
  const LARGOS = [...'!@#$%&*?{}[]()<>/\\=+XKZRkxz'],
    FINOS = [...'!*?{}[]()/\\'],
    cifras = new Map();
  let relogio = 0;
  const embaralhar = (c) =>
    c.letras.forEach((l) => {
      const s = l.de[Math.floor(Math.random() * l.de.length)];
      l.el.dataset.s = s;
      const cabe = Math.min(1, (l.larg * 1.05) / c.medidas[s]);
      l.el.style.transform = `scale(${l.de === FINOS ? Math.max(0.8, cabe) : cabe})`;
    });
  const cifrar = (w) => {
    if (cifras.has(w)) return;
    const texto = w.textContent,
      real = document.createElement('span'),
      capa = document.createElement('span'),
      est = getComputedStyle(w),
      f = parseFloat(est.fontSize),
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
    if (!relogio) relogio = setInterval(() => cifras.forEach(embaralhar), 55);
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
    if (!cifras.size) relogio = clearInterval(relogio) || 0;
  };
  const h1 = document.getElementById('h-home'),
    bola = h1.querySelector('.hdot > span'),
    partes = [...h1.querySelectorAll('.hpt, .hl')];
  let sozinho = true;
  const abrirTudo = () => {
    sozinho = false;
    [...cifras.keys()].forEach(abrir);
    bola.style.opacity = '';
  };
  window.__cifra = { cifrar, revelar, abrir, abrirTudo };

  partes.forEach((p) =>
    p.replaceChildren(
      ...p.textContent.split(/( +)/).map((t) => {
        if (!t.trim()) return t;
        const w = document.createElement('span');
        w.className = 'hw';
        w.textContent = t;
        return w;
      })
    )
  );
  const palavras = h1.querySelectorAll('.hw');
  bola.style.opacity = 0;
  palavras.forEach(cifrar);
  /* a fonte do site chegou: mede as letras de novo */
  if (document.fonts)
    document.fonts.ready.then(() => {
      if (!sozinho) return;
      palavras.forEach(abrir);
      palavras.forEach(cifrar);
    });
  addEventListener('load', () => setTimeout(() => sozinho && abrirTudo(), 1000));
})();
