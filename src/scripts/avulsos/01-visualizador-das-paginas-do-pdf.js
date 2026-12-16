/* v21: visualizador das páginas do PDF; v26: zoom na página em foco e anexos dos e-mails */
{
  const strips = document.querySelectorAll('.pdfv');
  if (strips.length) {
    const lb = document.createElement('div');
    lb.className = 'pdflb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.innerHTML =
      '<div class="lbbar"><div class="lbinfo"><b class="lbt"></b><span class="lbc" aria-live="polite"></span></div><div class="lbzm" role="group" aria-label="Zoom"><button type="button" class="zo" aria-label="Diminuir o zoom">&#8722;</button><button type="button" class="zr" aria-label="Voltar ao tamanho da tela">100%</button><button type="button" class="zi" aria-label="Aumentar o zoom">+</button></div><a class="lbdl">Baixar PDF</a><button type="button" class="lbx">Fechar</button></div><div class="lbtrack"></div><button type="button" class="lbnav prev" aria-label="Página anterior">&#8249;</button><button type="button" class="lbnav next" aria-label="Próxima página">&#8250;</button><p class="lbhint">Roda do mouse, pinça ou duplo clique para ampliar. Arraste para mover.</p>';
    document.body.appendChild(lb);
    const tr = lb.querySelector('.lbtrack'),
      t = lb.querySelector('.lbt'),
      c = lb.querySelector('.lbc'),
      dl = lb.querySelector('.lbdl'),
      pv = lb.querySelector('.prev'),
      nx = lb.querySelector('.next'),
      zr = lb.querySelector('.zr'),
      zo = lb.querySelector('.zo'),
      zi = lb.querySelector('.zi');
    let n = 0,
      cur = 0,
      from = null;
    const Z = { s: 1, x: 0, y: 0 },
      ZMAX = 5;
    const img = () => tr.children[cur]?.querySelector('img');
    const lim = () => {
      const im = img();
      if (!im) return [0, 0];
      const sl = im.parentNode;
      return [
        Math.max(0, (im.offsetWidth * Z.s - sl.clientWidth) / 2),
        Math.max(0, (im.offsetHeight * Z.s - sl.clientHeight) / 2),
      ];
    };
    const apply = () => {
      const im = img();
      if (!im) return;
      const [lx, ly] = lim();
      Z.x = Math.max(-lx, Math.min(lx, Z.x));
      Z.y = Math.max(-ly, Math.min(ly, Z.y));
      im.style.transform = Z.s === 1 ? '' : `translate(${Z.x}px,${Z.y}px) scale(${Z.s})`;
      lb.classList.toggle('zoomed', Z.s > 1.001);
      zr.textContent = Math.round(Z.s * 100) + '%';
      zo.disabled = Z.s <= 1;
      zi.disabled = Z.s >= ZMAX;
    };
    const reset = () => {
      tr.querySelectorAll('img').forEach((im) => (im.style.transform = ''));
      Z.s = 1;
      Z.x = 0;
      Z.y = 0;
      apply();
    };
    /* amplia mantendo parado o ponto (cx,cy) da tela */
    const zoomAt = (s2, cx, cy) => {
      const im = img();
      if (!im) return;
      s2 = Math.max(1, Math.min(ZMAX, s2));
      const sl = im.parentNode.getBoundingClientRect(),
        ox = sl.left + sl.width / 2,
        oy = sl.top + sl.height / 2;
      if (cx == null) {
        cx = ox;
        cy = oy;
      }
      const qx = cx - ox,
        qy = cy - oy;
      Z.x = qx - ((qx - Z.x) * s2) / Z.s;
      Z.y = qy - ((qy - Z.y) * s2) / Z.s;
      Z.s = s2;
      if (s2 === 1) {
        Z.x = 0;
        Z.y = 0;
      }
      apply();
    };
    const upd = (i) => {
      cur = Math.max(0, Math.min(n - 1, i));
      c.textContent = 'Página ' + (cur + 1) + ' de ' + n;
      pv.disabled = cur === 0;
      nx.disabled = cur === n - 1;
    };
    const go = (i, sm) => {
      i = Math.max(0, Math.min(n - 1, i));
      if (i !== cur || Z.s !== 1) reset();
      tr.scrollTo({ left: i * tr.clientWidth, behavior: sm ? 'smooth' : 'auto' });
      upd(i);
    };
    const close = () => {
      lb.classList.remove('on');
      reset();
      tr.innerHTML = '';
      document.body.style.overflow = '';
      if (from) from.focus();
    };
    const open = (s, i, b, tt) => {
      from = b;
      const bts = [...s.querySelectorAll('.pgbtn')];
      n = bts.length;
      cur = 0;
      tr.innerHTML = bts
        .map((bt) => {
          const im = bt.querySelector('img');
          return (
            '<div class="lbslide"><img draggable="false" alt="' + im.alt.replace(/"/g, '&quot;') + '"></div>'
          );
        })
        .join('');
      tr.querySelectorAll('img').forEach((im, k) => {
        im.src = bts[k].dataset.hi || bts[k].querySelector('img').src;
      });
      t.textContent = tt || s.dataset.lab || 'Relatório';
      lb.setAttribute('aria-label', (tt || s.dataset.lab || 'Relatório') + ', páginas do PDF');
      if (s.dataset.pdf) {
        dl.href = s.dataset.pdf;
        dl.setAttribute('download', s.dataset.fn || '');
        dl.hidden = false;
      } else dl.hidden = true;
      lb.classList.add('on');
      document.body.style.overflow = 'hidden';
      requestAnimationFrame(() => {
        reset();
        go(i, false);
        lb.querySelector('.lbx').focus();
      });
    };
    strips.forEach((s) =>
      s.querySelectorAll('.pgbtn').forEach((b, i) => b.addEventListener('click', () => open(s, i, b)))
    );
    window.__pdfOpen = (lab, i, b, tt) => {
      const s = [...strips].find((x) => x.dataset.lab === lab);
      if (s) open(s, i || 0, b, tt);
    };
    let tm;
    tr.addEventListener(
      'scroll',
      () => {
        if (Z.s > 1) return;
        clearTimeout(tm);
        tm = setTimeout(() => {
          if (tr.clientWidth) {
            const k = Math.round(tr.scrollLeft / tr.clientWidth);
            if (k !== cur) reset();
            upd(k);
          }
        }, 60);
      },
      { passive: true }
    );
    addEventListener('resize', () => {
      if (lb.classList.contains('on')) {
        go(cur, false);
      }
    });
    pv.addEventListener('click', () => go(cur - 1, true));
    nx.addEventListener('click', () => go(cur + 1, true));
    zi.addEventListener('click', () => zoomAt(Z.s * 1.5));
    zo.addEventListener('click', () => zoomAt(Z.s / 1.5));
    zr.addEventListener('click', () => zoomAt(1));
    lb.querySelector('.lbx').addEventListener('click', close);
    /* roda: amplia na página; com zoom, a roda sem Ctrl move a página ampliada */
    tr.addEventListener(
      'wheel',
      (e) => {
        if (!e.target.closest('.lbslide')) return;
        if (Z.s > 1 && !e.ctrlKey) {
          e.preventDefault();
          Z.x -= e.deltaX;
          Z.y -= e.deltaY;
          apply();
          return;
        }
        if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
        e.preventDefault();
        zoomAt(Z.s * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0022)), e.clientX, e.clientY);
      },
      { passive: false }
    );
    tr.addEventListener('dblclick', (e) => {
      if (!e.target.closest('.lbtrack')) return;
      e.preventDefault();
      zoomAt(Z.s > 1.05 ? 1 : 2.5, e.clientX, e.clientY);
    });
    /* arrastar com zoom e pinça no celular */
    const P = new Map();
    let pinch = null,
      moved = false;
    tr.addEventListener('pointerdown', (e) => {
      if (!e.target.closest('.lbslide')) return;
      P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = false;
      if (P.size === 2) {
        const [a, b] = [...P.values()];
        pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, s: Z.s };
      }
      if (Z.s > 1 || P.size === 2) {
        try {
          tr.setPointerCapture(e.pointerId);
        } catch (_) {}
      }
    });
    tr.addEventListener('pointermove', (e) => {
      if (!P.has(e.pointerId)) return;
      const o = P.get(e.pointerId),
        dx = e.clientX - o.x,
        dy = e.clientY - o.y;
      P.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (P.size === 2 && pinch) {
        const [a, b] = [...P.values()];
        zoomAt((pinch.s * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.d, (a.x + b.x) / 2, (a.y + b.y) / 2);
        moved = true;
        return;
      }
      if (Z.s > 1 && P.size === 1) {
        Z.x += dx;
        Z.y += dy;
        if (Math.abs(dx) + Math.abs(dy) > 1) moved = true;
        apply();
      }
    });
    const up = (e) => {
      P.delete(e.pointerId);
      if (P.size < 2) pinch = null;
    };
    tr.addEventListener('pointerup', up);
    tr.addEventListener('pointercancel', up);
    tr.addEventListener('click', (e) => {
      if (moved) {
        moved = false;
        return;
      }
      if (e.target.classList.contains('lbslide') && Z.s === 1) close();
    });
    document.addEventListener('keydown', (e) => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (Z.s > 1) zoomAt(1);
        else close();
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        zoomAt(Z.s * 1.5);
      } else if (e.key === '-') {
        e.preventDefault();
        zoomAt(Z.s / 1.5);
      } else if (e.key === '0') {
        e.preventDefault();
        zoomAt(1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (Z.s > 1) {
          Z.x -= 60;
          apply();
        } else go(cur + 1, true);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (Z.s > 1) {
          Z.x += 60;
          apply();
        } else go(cur - 1, true);
      } else if (e.key === 'ArrowDown' && Z.s > 1) {
        e.preventDefault();
        Z.y -= 60;
        apply();
      } else if (e.key === 'ArrowUp' && Z.s > 1) {
        e.preventDefault();
        Z.y += 60;
        apply();
      } else if (e.key === 'Tab') {
        const f = [...lb.querySelectorAll('a[href],button')].filter(
          (x) => !x.hidden && !x.disabled && x.offsetParent
        );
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
