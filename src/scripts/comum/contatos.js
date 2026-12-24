/* e-mail e WhatsApp escondidos dos robôs que varrem o HTML e o repositório.
   Eles ficam embaralhados (texto invertido em base64) e só viram link quando alguém de verdade mexe na página:
   mouse, toque, rolagem ou teclado. Para gerar um código novo: python3 src/build.py --esconder "texto".
   data-gf-link = endereço do link, data-gf-texto = texto que aparece. O modo planilha escuta o evento "contatos". */
(() => {
  const ler = (s) => [...atob(s)].reverse().join('');
  const SINAIS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'click'];
  let pos = null;
  const abrir = (e) => {
    if (!e.isTrusted) return;
    if (e.type === 'pointermove') {
      /* o navegador manda um movimento falso quando a página carrega: só vale se o mouse mudar de lugar */
      const p = e.clientX + ',' + e.clientY;
      if (pos === null || pos === p) return void (pos = p);
    }
    SINAIS.forEach((n) => removeEventListener(n, abrir, true));
    document.querySelectorAll('[data-gf-link]').forEach((a) => {
      a.href = ler(a.dataset.gfLink);
      a.removeAttribute('data-gf-link');
    });
    document.querySelectorAll('[data-gf-texto]').forEach((t) => {
      t.textContent = ler(t.dataset.gfTexto);
      t.removeAttribute('data-gf-texto');
    });
    document.dispatchEvent(new CustomEvent('contatos', { detail: ler }));
  };
  SINAIS.forEach((n) => addEventListener(n, abrir, { capture: true, passive: true }));
})();
