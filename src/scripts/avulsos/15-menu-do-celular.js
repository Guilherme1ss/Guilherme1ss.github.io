/* menu do celular: o botão de três tracinhos abre e fecha as seções */
{
  const bar = document.querySelector('.bar'),
    tog = bar && bar.querySelector('.mtog');
  if (tog) {
    const set = (on) => {
      bar.classList.toggle('aberto', on);
      tog.setAttribute('aria-expanded', on ? 'true' : 'false');
      tog.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu');
    };
    tog.addEventListener('click', () => set(!bar.classList.contains('aberto')));
    /* o modo planilha fica de fora: o portal nasce no próprio botão, e fechar o menu escondia o botão antes da animação */
    bar.querySelector('#mnu nav').addEventListener('click', (e) => {
      if (e.target.closest('a:not(.hplan)')) set(false);
    });
    /* ao voltar da planilha pelo botão Voltar, a página pode vir da memória do navegador com o menu ainda aberto */
    addEventListener('pageshow', (e) => {
      if (e.persisted) set(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && bar.classList.contains('aberto')) {
        set(false);
        tog.focus();
      }
    });
    addEventListener('hashchange', () => set(false));
    matchMedia('(min-width: 641px)').addEventListener('change', (e) => {
      if (e.matches) set(false);
    });
  }
}
