/* Barra de rolagem da página, só com mouse: aparece crescendo ao rolar ou com o mouse na borda
   e implode pouco depois. Arrastar move a página; clicar fora do puxador pula uma tela. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const TOLERANCIA = 400;
  const raiz = document.documentElement;
  const barra = document.createElement('div');
  const puxador = barra.appendChild(document.createElement('i'));
  barra.className = 'barra';
  barra.setAttribute('aria-hidden', 'true');
  document.body.appendChild(barra);
  raiz.classList.add('barra-propria');
  let espera = 0,
    pega = null,
    sobre = false,
    altura = 0;
  const sobra = () => raiz.scrollHeight - raiz.clientHeight;
  /* some de vez em página curta ou travada por uma janela aberta */
  const desenhar = () => {
    const travada = [raiz, document.body].some((el) => getComputedStyle(el).overflowY === 'hidden');
    barra.hidden = travada || sobra() <= 0;
    if (barra.hidden) return;
    const tela = barra.clientHeight;
    /* metade do tamanho proporcional, para a linha ficar curta */
    altura = Math.max(32, (tela * tela) / raiz.scrollHeight / 2);
    puxador.style.height = altura + 'px';
    puxador.style.transform = `translateY(${(scrollY / sobra()) * (tela - altura)}px)`;
  };
  const mostrar = () => {
    desenhar();
    barra.classList.add('visivel');
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (!sobre && pega === null) barra.classList.remove('visivel');
    }, TOLERANCIA);
  };
  addEventListener('scroll', mostrar, { passive: true });
  addEventListener('resize', desenhar);
  new ResizeObserver(desenhar).observe(document.body);
  new MutationObserver(desenhar).observe(document.body, { attributeFilter: ['style', 'class'] });
  addEventListener(
    'pointermove',
    (e) => {
      if (e.clientX > raiz.clientWidth - 24) mostrar();
    },
    { passive: true }
  );
  barra.addEventListener('pointerenter', () => {
    sobre = true;
    mostrar();
  });
  barra.addEventListener('pointerleave', () => {
    sobre = false;
    mostrar();
  });
  barra.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const r = puxador.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) {
      scrollBy({ top: Math.sign(e.clientY - r.top) * innerHeight * 0.9, behavior: 'smooth' });
      return;
    }
    pega = e.clientY - r.top;
    barra.setPointerCapture(e.pointerId);
    barra.classList.add('arrastando');
  });
  barra.addEventListener('pointermove', (e) => {
    if (pega === null) return;
    const curso = barra.clientHeight - altura;
    scrollTo({ top: ((e.clientY - pega) / curso) * sobra(), behavior: 'instant' });
  });
  const soltar = () => {
    pega = null;
    barra.classList.remove('arrastando');
    mostrar();
  };
  barra.addEventListener('lostpointercapture', soltar);
  desenhar();
})();
