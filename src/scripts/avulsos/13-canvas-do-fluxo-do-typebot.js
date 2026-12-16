/* chatbot: canvas do fluxo no visual do Typebot, com arrastar, zoom e modo foco */
{
  const box = document.getElementById('tbc');
  if (box) {
    const vp = box.querySelector('.tbc-vp'),
      w = box.querySelector('.tbc-w'),
      ed = box.querySelector('.tbc-ed'),
      groups = [...w.querySelectorAll('.tbg')],
      NS = 'http://www.w3.org/2000/svg',
      GAPX = 120,
      GAPY = 40,
      PAD = 40;
    const ICONS = {
      ev: '<path d="M4 2v12M4 3h8l-2 3 2 3H4"/>',
      txt: '<path d="M2.5 3.5h11v7h-6l-3 2.5v-2.5h-2z"/>',
      in: '<path d="M2 4.5h12v7H2zM5 6.5v3"/>',
      num: '<path d="M6 2.5 4.5 13.5M11.5 2.5 10 13.5M2.5 6h11M2 10.5h11"/>',
      date: '<path d="M2.5 3.5h11v10h-11zM2.5 6.5h11M5.5 2v3M10.5 2v3"/>',
      btn: '<path d="M2.5 4.5h11v3h-11zM2.5 9.5h11v3h-11z"/>',
      set: '<path d="M5 3C3 3 3.5 6 2.5 8 3.5 10 3 13 5 13M11 3c2 0 1.5 3 2.5 5-1 2-.5 5-2.5 5"/>',
      if: '<path d="M8 2v4M8 6 3.5 10v4M8 6l4.5 4v4"/>',
      jump: '<path d="M3 12V8a4 4 0 0 1 8 0v4M8.5 9.5 11 12l2.5-2.5"/>',
      wait: '<circle cx="8" cy="8" r="5.5"/><path d="M8 5v3l2 1.5"/>',
      code: '<path d="M5.5 4 2 8l3.5 4M10.5 4 14 8l-3.5 4"/>',
      http: '<path d="M2 8h12M8 2c2.2 2 2.2 10 0 12M8 2c-2.2 2-2.2 10 0 12"/><circle cx="8" cy="8" r="6"/>',
    };
    w.querySelectorAll('.tbk').forEach((b) => {
      const k = (b.className.match(/k-(\w+)/) || [])[1];
      const i = document.createElement('span');
      i.className = 'tbk-ic';
      i.setAttribute('aria-hidden', 'true');
      i.innerHTML =
        '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' +
        (ICONS[k] || '') +
        '</svg>';
      b.prepend(i);
    });

    let W = 0,
      H = 0,
      s = 1,
      x = 0,
      y = 0,
      fitted = true;
    const apply = () => {
      w.style.transform = `translate(${x}px,${y}px) scale(${s})`;
      vp.style.backgroundSize = `${20 * s}px ${20 * s}px`;
      vp.style.backgroundPosition = `${x}px ${y}px`;
    };
    const rel = (el) => {
      let l = 0,
        t = 0;
      while (el && el !== w) {
        l += el.offsetLeft;
        t += el.offsetTop;
        el = el.offsetParent;
      }
      return { l, t };
    };

    /* colunas lado a lado; em cada coluna, os grupos empilhados e centrados na altura */
    const layout = () => {
      const cols = [];
      groups.forEach((g) => {
        const c = +g.dataset.c || 0;
        (cols[c] = cols[c] || []).push(g);
      });
      const hs = cols.map((gs) => gs.reduce((a, g) => a + g.offsetHeight, 0) + GAPY * (gs.length - 1));
      H = Math.max(...hs);
      let cx = 0;
      cols.forEach((gs, i) => {
        let cy = (H - hs[i]) / 2;
        const cw = Math.max(...gs.map((g) => g.offsetWidth));
        gs.forEach((g) => {
          g.style.left = cx + (cw - g.offsetWidth) / 2 + 'px';
          g.style.top = cy + 'px';
          cy += g.offsetHeight + GAPY;
        });
        cx += cw + GAPX;
      });
      W = cx - GAPX;
      w.style.width = W + 'px';
      w.style.height = H + 'px';
      edges();
    };

    const edges = () => {
      ed.setAttribute('width', W);
      ed.setAttribute('height', H);
      let out =
        '<defs><marker id="tbc-ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="ah" d="M0 0 10 5 0 10z"/></marker></defs>';
      w.querySelectorAll('[data-ir]').forEach((src) => {
        const g = document.getElementById(src.dataset.ir);
        if (!g) return;
        const own = src.closest('.tbg'),
          a = rel(src),
          o = rel(own),
          b = rel(g);
        const x1 = o.l + own.offsetWidth - 1,
          y1 = a.t + src.offsetHeight / 2,
          x2 = b.l - 2,
          y2 = b.t + 22;
        const back = x2 < x1 + 20,
          d = Math.max(60, Math.abs(x2 - x1) / 2);
        let p;
        if (back) {
          const top = Math.min(y1, y2, b.t, o.t) - 36;
          p = `M${x1} ${y1} C${x1 + 70} ${y1} ${x1 + 70} ${top} ${x1} ${top} L${x2} ${top} C${x2 - 70} ${top} ${x2 - 70} ${y2} ${x2} ${y2}`;
        } else {
          p = `M${x1} ${y1} C${x1 + d} ${y1} ${x2 - d} ${y2} ${x2} ${y2}`;
        }
        out += `<path class="e${src.dataset.loop ? ' lp' : ''}" d="${p}" marker-end="url(#tbc-ah)"/><circle cx="${x1}" cy="${y1}" r="4"/>`;
      });
      ed.innerHTML = out;
    };

    const fit = () => {
      const vw = vp.clientWidth,
        vh = vp.clientHeight;
      if (!vw || !W) return;
      s = Math.min((vw - PAD * 2) / W, (vh - PAD * 2) / H, 1);
      x = (vw - W * s) / 2;
      y = (vh - H * s) / 2;
      fitted = true;
      apply();
    };
    const zoom = (f, cx = vp.clientWidth / 2, cy = vp.clientHeight / 2) => {
      const n = Math.min(2.5, Math.max(0.15, s * f));
      x = cx - ((cx - x) * n) / s;
      y = cy - ((cy - y) * n) / s;
      s = n;
      fitted = false;
      apply();
    };

    let busy = 0;
    const redo = () => {
      if (busy) return;
      busy = requestAnimationFrame(() => {
        busy = 0;
        layout();
        if (fitted) fit();
      });
    };
    const ro = new ResizeObserver(redo);
    groups.forEach((g) => ro.observe(g));
    ro.observe(vp);
    document.addEventListener('idioma', redo);
    redo();

    /* arrastar e pinça */
    const pts = new Map();
    let last = null;
    vp.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' && !box.classList.contains('on')) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      vp.setPointerCapture(e.pointerId);
      vp.classList.add('drag');
      last = null;
    });
    vp.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId);
      if (!p) return;
      if (pts.size === 1) {
        x += e.clientX - p.x;
        y += e.clientY - p.y;
        fitted = false;
        apply();
      } else if (pts.size === 2) {
        const [m, n] = [...pts.values()];
        const r = vp.getBoundingClientRect();
        const dist = Math.hypot(m.x - n.x, m.y - n.y);
        if (last) zoom(dist / last, (m.x + n.x) / 2 - r.left, (m.y + n.y) / 2 - r.top);
        last = dist;
      }
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    });
    const up = (e) => {
      pts.delete(e.pointerId);
      last = null;
      if (!pts.size) vp.classList.remove('drag');
    };
    vp.addEventListener('pointerup', up);
    vp.addEventListener('pointercancel', up);
    vp.addEventListener(
      'wheel',
      (e) => {
        if (!box.classList.contains('on') && !e.ctrlKey && !e.metaKey) return;
        e.preventDefault();
        const r = vp.getBoundingClientRect();
        zoom(Math.exp(-e.deltaY * 0.0015), e.clientX - r.left, e.clientY - r.top);
      },
      { passive: false }
    );

    /* modo foco */
    const fb = box.querySelector('[data-a="foco"]');
    const foco = (on) => {
      box.classList.toggle('on', on);
      document.documentElement.classList.toggle('tbc-preso', on);
      fb.setAttribute('aria-pressed', on ? 'true' : 'false');
      requestAnimationFrame(() => {
        fit();
        (on ? vp : fb).focus({ preventScroll: true });
      });
    };
    box.querySelector('.tbc-act').addEventListener('click', (e) => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      const k = a.dataset.a;
      if (k === 'in') zoom(1.25);
      else if (k === 'out') zoom(0.8);
      else if (k === 'fit') fit();
      else foco(!box.classList.contains('on'));
    });
    vp.addEventListener('dblclick', () => {
      if (!box.classList.contains('on')) foco(true);
    });
    box.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && box.classList.contains('on')) {
        e.preventDefault();
        foco(false);
        return;
      }
      if (e.target !== vp) return;
      const m = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] }[e.key];
      if (m) {
        e.preventDefault();
        x += m[0];
        y += m[1];
        fitted = false;
        apply();
      } else if (e.key === '+' || e.key === '=') zoom(1.25);
      else if (e.key === '-') zoom(0.8);
      else if (e.key === '0') fit();
    });
  }
}
