/* carrossel de outros projetos: passa sozinho, pausa no mouse, no foco e no toque */
{
  const q = (s, r = document) => r.querySelector(s);
  const t = q('#oca-t');
  if (t) {
    const box = q('#oca'),
      dots = q('#oca-dots'),
      pp = q('#oca-pp');
    const calm = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = calm.matches,
      hold = false,
      vis = true,
      tm = 0;
    const cards = () => [...t.children];
    const step = () => {
      const c = cards();
      return c.length > 1 ? c[1].offsetLeft - c[0].offsetLeft : t.clientWidth;
    };
    const per = () => Math.max(1, Math.round(t.clientWidth / step()));
    const pages = () => Math.max(1, Math.ceil(cards().length / per()));
    const last = () => Math.max(0, cards().length - per());
    const cur = () => {
      const k = Math.round(t.scrollLeft / step());
      return k >= last() ? pages() - 1 : Math.floor(k / per());
    };
    function go(i, smooth = true) {
      const n = pages();
      i = ((i % n) + n) % n;
      t.scrollTo({
        left: Math.min(i * per(), last()) * step(),
        behavior: smooth && !calm.matches ? 'smooth' : 'auto',
      });
    }
    function drawDots() {
      const n = pages(),
        c = Math.min(cur(), n - 1);
      if (dots.children.length !== n)
        dots.innerHTML = Array.from(
          { length: n },
          (_, i) => `<button type="button" aria-label="Posição ${i + 1} de ${n}"></button>`
        ).join('');
      [...dots.children].forEach((d, i) => d.setAttribute('aria-current', i === c ? 'true' : 'false'));
    }
    function setPP() {
      pp.setAttribute('aria-pressed', paused);
      pp.setAttribute('aria-label', paused ? 'Fazer o carrossel passar sozinho' : 'Pausar o carrossel');
      box.classList.toggle('paused', paused);
    }
    function tick() {
      clearTimeout(tm);
      tm = setTimeout(() => {
        if (!paused && !hold && vis && !document.hidden) go(cur() + 1);
        tick();
      }, 5000);
    }
    q('#oca-pv').onclick = () => go(cur() - 1);
    q('#oca-nx').onclick = () => go(cur() + 1);
    dots.onclick = (e) => {
      const b = e.target.closest('button');
      if (b) go([...dots.children].indexOf(b));
    };
    pp.onclick = () => {
      paused = !paused;
      setPP();
      tick();
    };
    box.addEventListener('mouseenter', () => (hold = true));
    box.addEventListener('mouseleave', () => (hold = false));
    box.addEventListener('focusin', () => (hold = true));
    box.addEventListener('focusout', (e) => {
      if (!box.contains(e.relatedTarget)) hold = false;
    });
    t.addEventListener(
      'touchstart',
      () => {
        hold = true;
      },
      { passive: true }
    );
    t.addEventListener(
      'touchend',
      () => {
        setTimeout(() => (hold = false), 6000);
      },
      { passive: true }
    );
    t.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        go(cur() + 1);
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go(cur() - 1);
      }
    });
    let rs = 0;
    t.addEventListener(
      'scroll',
      () => {
        cancelAnimationFrame(rs);
        rs = requestAnimationFrame(drawDots);
      },
      { passive: true }
    );
    addEventListener('resize', drawDots);
    if ('IntersectionObserver' in window)
      new IntersectionObserver((es) => {
        vis = es[0].isIntersecting;
      }).observe(t);
    calm.addEventListener &&
      calm.addEventListener('change', () => {
        if (calm.matches) {
          paused = true;
          setPP();
        }
      });
    setPP();
    drawDots();
    tick();
  }
}
