/* Barra de rolagem da página: aparece enquanto rola ou com o mouse perto dela e some 1 s depois. */
(() => {
  const raiz = document.documentElement;
  let espera = 0;
  /* a classe vai no html (Firefox) e no body (os demais, onde o seletor da barra da página é o do body) */
  const marcar = (sim) => [raiz, document.body].forEach((el) => el.classList.toggle('rolando', sim));
  const mostrar = () => {
    marcar(true);
    clearTimeout(espera);
    espera = setTimeout(() => marcar(false), 1000);
  };
  addEventListener('scroll', mostrar, { passive: true });
  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType === 'mouse' && e.clientX > raiz.clientWidth - 24) mostrar();
    },
    { passive: true }
  );
})();
