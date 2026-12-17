/* Números do Início: contam a partir do 0 toda vez que o Início abre (pedido do Guilherme em 17/12/2026) */
(() => {
  const dl = $('.home .stats');
  if (!dl) return;
  const nums = $$('dt b', dl)
    .map((b) => {
      const m = b.textContent.trim().match(/^(\d+)(.*)$/);
      return m ? { b, alvo: +m[1], resto: m[2] } : null;
    })
    .filter(Boolean);
  if (!nums.length) return;
  const DUR = 1400;
  let raf = 0,
    armado = false,
    visivel = false;
  const fim = () => nums.forEach((n) => (n.b.textContent = n.alvo + n.resto));
  const zera = () => nums.forEach((n) => (n.b.textContent = '0' + n.resto));
  const conta = () => {
    cancelAnimationFrame(raf);
    zera();
    const t0 = performance.now();
    const passo = (t) => {
      const p = Math.min((t - t0) / DUR, 1),
        e = 1 - Math.pow(1 - p, 3);
      nums.forEach((n) => (n.b.textContent = Math.round(n.alvo * e) + n.resto));
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
  };
  const go = () => {
    if (document.hidden || !visivel) {
      armado = true;
      zera();
      return;
    }
    armado = false;
    conta();
  };
  new IntersectionObserver((es) => {
    visivel = es[es.length - 1].isIntersecting;
    if (visivel && armado) go();
  }).observe(dl);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && armado) go();
  });
  addEventListener('pageshow', (e) => {
    if (e.persisted) go();
  });
  let rota = dl.offsetParent !== null ? '' : '-';
  document.addEventListener('route', (e) => {
    const antes = rota;
    rota = e.detail;
    if (rota === '' && antes !== '') go();
    else if (rota !== '') {
      armado = false;
      cancelAnimationFrame(raf);
      fim();
    }
  });
  if (dl.offsetParent !== null) {
    armado = true;
    zera();
  }
})();
