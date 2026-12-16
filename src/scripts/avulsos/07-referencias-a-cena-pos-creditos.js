/* referências: a cena pós-créditos só aparece na página de contato */
{
  const sync = () => {
    const r = location.hash.replace(/^#\/?/, '').split(/[?#]/)[0];
    document.documentElement.classList.toggle('pcon', r === 'contato');
    const pc = document.querySelector('.postcred');
    if (pc && r !== 'contato') pc.classList.remove('play');
  };
  addEventListener('hashchange', sync);
  sync();
}
