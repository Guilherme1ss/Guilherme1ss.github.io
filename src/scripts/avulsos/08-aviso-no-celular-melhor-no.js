/* aviso no celular: melhor no computador, some quando a pessoa fecha */
{
  const n = document.querySelector('.mobnote');
  if (n) {
    let k = 0;
    try {
      k = localStorage.getItem('gf-mobnote');
    } catch (e) {}
    if (!k) n.hidden = false;
    n.querySelector('.mnx').addEventListener('click', () => {
      n.hidden = true;
      try {
        localStorage.setItem('gf-mobnote', '1');
      } catch (e) {}
    });
  }
}
