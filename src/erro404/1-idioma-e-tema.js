(() => {
  let l = 'pt';
  try {
    const s = localStorage.getItem('gf-lang');
    if (s) l = s;
    else if (!/^pt/i.test(navigator.language || '')) l = 'en';
  } catch (e) {
    if (!/^pt/i.test(navigator.language || '')) l = 'en';
  }
  try {
    const t = localStorage.getItem('gf-tema');
    if (t === 'dark' || t === 'light') document.documentElement.dataset.theme = t;
  } catch (e) {}
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const s = document.querySelector('.nfsvg');
    s && s.pauseAnimations && s.pauseAnimations();
  }
  if (l !== 'en') return;
  const D = {
    'Erro 404': 'Error 404',
    'Rota não encontrada': 'Route not found',
    'Este voo não consta no plano. Vamos voltar para a base.':
      "This flight isn't in the flight plan. Let's head back to base.",
    'Voo GF404': 'Flight GF404',
    'Destino desconhecido': 'Destination unknown',
    'Status: retornando': 'Status: returning',
    'Voltar para a base': 'Back to base',
    'Ver os projetos': 'See the projects',
    'Talvez esta página exista em outra dimensão. Enquanto isso, ↑↑↓↓←→←→BA (ou 5 toques no nome lá em cima) libera um voo de bônus.':
      'Maybe this page exists in another dimension. Meanwhile, ↑↑↓↓←→←→BA (or 5 taps on the name up top) unlocks a bonus flight.',
  };
  document.documentElement.lang = 'en';
  document.title = 'Route not found, Guilherme Ferreira';
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = w.nextNode())) {
    const t = n.nodeValue.trim();
    if (D[t]) n.nodeValue = n.nodeValue.replace(t, D[t]);
  }
})();
