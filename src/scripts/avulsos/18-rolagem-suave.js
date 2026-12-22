/* Rolagem suave da roda do mouse: cada giro define um destino e a página desliza até ele.
   Fica nativa no toque, no trackpad (passos pequenos), no teclado, na barra de rolagem,
   dentro de caixas com rolagem própria e com "reduzir movimento" ligado. */
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const raiz = document.documentElement;
  let alvo = 0,
    atual = 0,
    quadro = 0,
    antes = 0;
  const parar = () => {
    cancelAnimationFrame(quadro);
    quadro = 0;
  };
  const passo = (t) => {
    /* outra coisa moveu a página (troca de rota, barra, teclado): larga o destino antigo */
    if (Math.abs(scrollY - atual) > 2) return parar();
    const k = 1 - Math.exp(-Math.min(Math.max(t - antes, 8), 50) / 90);
    antes = t;
    atual += (alvo - atual) * k;
    if (Math.abs(alvo - atual) < 0.5) atual = alvo;
    scrollTo({ top: atual, behavior: 'instant' });
    quadro = atual === alvo ? 0 : requestAnimationFrame(passo);
  };
  const rolaPorDentro = (el, dy) => {
    for (; el && el !== document.body && el !== raiz; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1) continue;
      const s = getComputedStyle(el);
      if (!/auto|scroll/.test(s.overflowY)) continue;
      if (s.overscrollBehaviorY !== 'auto') return true;
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
  };
  const travada = () => [raiz, document.body].some((el) => getComputedStyle(el).overflowY === 'hidden');
  addEventListener(
    'wheel',
    (e) => {
      const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      if (
        e.defaultPrevented ||
        !e.cancelable ||
        e.ctrlKey ||
        e.shiftKey ||
        calmo.matches ||
        Math.abs(dy) < 40 ||
        Math.abs(e.deltaX) > Math.abs(dy) ||
        travada() ||
        rolaPorDentro(e.target, dy)
      )
        return parar();
      e.preventDefault();
      if (!quadro) alvo = atual = scrollY;
      alvo = Math.max(0, Math.min(raiz.scrollHeight - raiz.clientHeight, alvo + dy));
      if (!quadro) {
        antes = performance.now();
        quadro = requestAnimationFrame(passo);
      }
    },
    { passive: false }
  );
  ['pointerdown', 'keydown', 'hashchange'].forEach((ev) => addEventListener(ev, parar, { passive: true }));
})();
