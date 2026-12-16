/* tema claro ou escuro, escolhido pelo visitante */
{
  const b = document.getElementById('thm'),
    root = document.documentElement,
    mq = matchMedia('(prefers-color-scheme: dark)');
  const SUN =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M4.6 4.6l1.6 1.6M17.8 17.8l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.6 19.4l1.6-1.6M17.8 6.2l1.6-1.6"/></svg>';
  const MOON =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.6A8.2 8.2 0 0 1 9.4 4a8.2 8.2 0 1 0 10.6 10.6z"/></svg>';
  const dark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : mq.matches);
  const show = () => {
    const d = dark();
    b.innerHTML = d ? SUN : MOON;
    b.setAttribute('aria-label', d ? 'Mudar para o modo claro' : 'Mudar para o modo escuro');
    b.title = d ? 'Modo claro' : 'Modo escuro';
  };
  if (b) {
    show();
    mq.addEventListener?.('change', show);
    b.addEventListener('click', () => {
      const t = dark() ? 'light' : 'dark';
      root.dataset.theme = t;
      try {
        localStorage.setItem('gf-tema', t);
      } catch (e) {}
      show();
      document.dispatchEvent(new Event('tema'));
    });
  }
}
