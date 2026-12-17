/* Números do Início: contam a partir do 0 toda vez que o Início abre, mas só quando aparecem
   de fato na tela e a página terminou de carregar. Se em 5 segundos (contados a partir do fim
   do carregamento) ainda não foram vistos, contam sozinhos (pedidos do Guilherme em 17/12/2026). */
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
  const DUR = 1400,
    ESPERA = 5000;
  let raf = 0,
    timer = 0,
    armado = false,
    forcado = false,
    visivel = false;
  const fim = () => nums.forEach((n) => (n.b.textContent = n.alvo + n.resto));
  const zera = () => nums.forEach((n) => (n.b.textContent = '0' + n.resto));
  const conta = () => {
    cancelAnimationFrame(raf);
    zera();
    const t0 = performance.now();
    const passo = (t) => {
      /* o primeiro quadro pode trazer uma hora anterior a t0; sem o limite em 0 a conta dava número negativo */
      const p = Math.min(Math.max(0, (t - t0) / DUR), 1),
        e = 1 - Math.pow(1 - p, 3);
      nums.forEach((n) => (n.b.textContent = Math.round(n.alvo * e) + n.resto));
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
  };
  const go = () => {
    if (!PRONTO || !armado || document.hidden || !(visivel || forcado)) return;
    armado = forcado = false;
    clearTimeout(timer);
    conta();
  };
  /* prazo de 5 segundos, que só começa a correr com a página carregada */
  const inicia = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      forcado = true;
      go();
    }, ESPERA);
    go();
  };
  /* o Início abriu: zera e espera a página carregar e os números aparecerem */
  const arma = () => {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    armado = true;
    forcado = false;
    zera();
    if (PRONTO) inicia();
  };
  pronto.then(() => {
    if (armado) inicia();
  });
  const desarma = () => {
    armado = forcado = false;
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    fim();
  };
  new IntersectionObserver(
    (es) => {
      visivel = es[es.length - 1].intersectionRatio >= 0.5;
      go();
    },
    { threshold: [0, 0.5] }
  ).observe(dl);
  document.addEventListener('visibilitychange', go);
  addEventListener('pageshow', (e) => {
    if (e.persisted && dl.offsetParent !== null) arma();
  });
  let rota = dl.offsetParent !== null ? '' : '-';
  document.addEventListener('route', (e) => {
    const antes = rota;
    rota = e.detail;
    if (rota === '' && antes !== '') arma();
    else if (rota !== '') desarma();
  });
  if (dl.offsetParent !== null) arma();
})();
