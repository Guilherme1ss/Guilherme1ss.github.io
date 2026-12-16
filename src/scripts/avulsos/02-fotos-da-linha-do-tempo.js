/* v32: fotos da linha do tempo, em foco (v36: cada galeria anda só nas suas fotos) */
{
  const pbs = [...document.querySelectorAll('.tlpb')];
  if (pbs.length) {
    const pl = document.createElement('div');
    pl.className = 'pdflb phlb';
    pl.setAttribute('role', 'dialog');
    pl.setAttribute('aria-modal', 'true');
    pl.setAttribute('aria-label', 'Fotos da linha do tempo');
    pl.innerHTML =
      '<div class="lbbar"><div class="lbinfo"><b class="pht"></b><span class="phc" aria-live="polite"></span></div><button type="button" class="lbx">Fechar</button></div><div class="phstage"><img alt=""><button type="button" class="lbnav prev" aria-label="Foto anterior">&#8249;</button><button type="button" class="lbnav next" aria-label="Próxima foto">&#8250;</button></div>';
    document.body.appendChild(pl);
    const im = pl.querySelector('img'),
      pt = pl.querySelector('.pht'),
      pc = pl.querySelector('.phc'),
      pp = pl.querySelector('.prev'),
      pn = pl.querySelector('.next'),
      px = pl.querySelector('.lbx');
    let phI = 0,
      phFrom = null,
      phX = null,
      cur = pbs;
    const phShow = (i) => {
      phI = Math.max(0, Math.min(cur.length - 1, i));
      const b = cur[phI];
      im.src = b.dataset.hi;
      im.alt = b.dataset.alt;
      pt.textContent = b.dataset.alt;
      pc.textContent = `Foto ${phI + 1} de ${cur.length}`;
      pp.disabled = phI === 0;
      pn.disabled = phI === cur.length - 1;
    };
    const phOpen = (i, b) => {
      phFrom = b;
      const g = b.closest('.tlph');
      cur = g ? [...g.querySelectorAll('.tlpb')] : pbs;
      phShow(cur.indexOf(b));
      pl.classList.add('on');
      document.body.style.overflow = 'hidden';
      px.focus();
    };
    const phClose = () => {
      pl.classList.remove('on');
      document.body.style.overflow = '';
      im.removeAttribute('src');
      if (phFrom) phFrom.focus();
    };
    pbs.forEach((b, i) => b.addEventListener('click', () => phOpen(i, b)));
    px.addEventListener('click', phClose);
    pp.addEventListener('click', () => phShow(phI - 1));
    pn.addEventListener('click', () => phShow(phI + 1));
    pl.querySelector('.phstage').addEventListener('click', (e) => {
      if (e.target.classList.contains('phstage')) phClose();
    });
    pl.addEventListener(
      'touchstart',
      (e) => {
        phX = e.touches[0].clientX;
      },
      { passive: true }
    );
    pl.addEventListener('touchend', (e) => {
      if (phX == null) return;
      const d = e.changedTouches[0].clientX - phX;
      phX = null;
      if (Math.abs(d) > 50) phShow(phI + (d < 0 ? 1 : -1));
    });
    pl.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        phClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        phShow(phI + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        phShow(phI - 1);
      } else if (e.key === 'Tab') {
        const f = [...pl.querySelectorAll('button')].filter((x) => !x.disabled && x.offsetParent);
        if (!f.length) return;
        const a = f[0],
          z = f[f.length - 1];
        if (e.shiftKey && document.activeElement === a) {
          e.preventDefault();
          z.focus();
        } else if (!e.shiftKey && document.activeElement === z) {
          e.preventDefault();
          a.focus();
        }
      }
    });
  }
}

(() => {
  const s = document.querySelector('.nfsvg');
  if (s && s.pauseAnimations && matchMedia('(prefers-reduced-motion: reduce)').matches) s.pauseAnimations();
})();
