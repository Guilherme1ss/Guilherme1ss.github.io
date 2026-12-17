/* Início: a seção "Os projetos, de relance" entra com fade-in quando aparece na tela, depois
   que a página termina de carregar, toda vez que o Início abre ou recarrega. Roda mesmo com "reduzir movimento" ligado no sistema (pedido
   do Guilherme, 17/12/2026). O estilo fica em estilos/32-entrada-da-vitrine.css. */
(() => {
  const sec = $('.home #vitrine');
  if (!sec || !('IntersectionObserver' in window)) return;
  let armado = false,
    visivel = false;
  const go = () => {
    if (!PRONTO || !armado || document.hidden || !visivel) return;
    armado = false;
    sec.classList.add('vit-in');
  };
  const arma = () => {
    sec.classList.remove('vit-in');
    sec.classList.add('vit-fora');
    armado = true;
    requestAnimationFrame(() => requestAnimationFrame(go));
  };
  new IntersectionObserver(
    (es) => {
      visivel = es[es.length - 1].intersectionRatio >= 0.12;
      go();
    },
    { threshold: [0, 0.12] }
  ).observe(sec);
  document.addEventListener('visibilitychange', go);
  pronto.then(go);
  addEventListener('pageshow', (e) => {
    if (e.persisted && sec.offsetParent !== null) arma();
  });
  let rota = sec.offsetParent !== null ? '' : '-';
  document.addEventListener('route', (e) => {
    const antes = rota;
    rota = e.detail;
    if (rota === '' && antes !== '') arma();
    else if (rota !== '') armado = false;
  });
  if (sec.offsetParent !== null) arma();
})();
