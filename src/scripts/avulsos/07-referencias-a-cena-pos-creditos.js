/* referências: a cena pós-créditos só aparece na página de projetos */
{
  const sync = () => {
    const r = location.hash.replace(/^#\/?/, '').split(/[?#]/)[0];
    document.documentElement.classList.toggle('pcon', r === 'projetos');
    const pc = document.querySelector('.postcred');
    if (pc && r !== 'projetos') pc.classList.remove('play');
  };
  addEventListener('hashchange', sync);
  sync();
}
