/* referências: cena pós-créditos, toca quando aparece e recomeça se a pessoa voltar */
{
  const pc = document.querySelector('.postcred');
  if (pc && 'IntersectionObserver' in window) {
    const ds = () => {
      const d = pc.previousElementSibling;
      return d && d.classList.contains('descent') && d.dataset.m === '3';
    };
    new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (ds()) continue;
          if (e.isIntersecting) {
            if (!pc.classList.contains('play')) {
              void pc.offsetWidth;
              pc.classList.add('play');
            }
          } else if (!e.intersectionRatio) pc.classList.remove('play');
        }
      },
      { threshold: [0, 0.6] }
    ).observe(pc);
    const rb = pc.querySelector('.pcrep');
    rb &&
      rb.addEventListener('click', () => {
        pc.classList.remove('play');
        void pc.offsetWidth;
        pc.classList.add('play');
      });
  }
}
