/* fundo: rede neural com pulsos de dados, números que chegam e minigráficos ao vivo (números aleatórios, fictícios) */
{
  const cv = $('#bgfx'),
    cx = cv && cv.getContext && cv.getContext('2d');
  if (cx) {
    let W = 0,
      H = 0,
      TL = 0,
      dpr = 1,
      L = [],
      E = [],
      out = [],
      P = [],
      FX = [],
      WG = [],
      TX = [],
      C = {},
      on = true,
      raf = 0,
      last = 0,
      spawn = 0,
      mx = -1e4,
      my = -1e4,
      t0 = performance.now();
    const R = rng(9090);
    const colors = () => {
      C = { s: css('--series'), a: css('--accent'), r: css('--rule'), k: css('--soft') };
    };
    const build = () => {
      const nl = W < 700 ? 4 : W < 1200 ? 6 : 7,
        ny = W < 700 ? 5 : 7;
      L = [];
      E = [];
      for (let l = 0; l < nl; l++) {
        const n = Math.max(3, ny - (l % 2) - (l === 0 || l === nl - 1 ? 1 : 0)),
          col = [];
        for (let j = 0; j < n; j++)
          col.push({
            x: W * (0.04 + (0.92 * l) / (nl - 1)) + (R() - 0.5) * W * 0.03,
            y: H * (0.1 + (0.8 * (j + 0.5)) / n) + (R() - 0.5) * H * 0.06,
            ph: R() * 6.28,
            f: 0,
            l,
          });
        L.push(col);
      }
      const all = L.flat();
      all.forEach((n, i) => (n.i = i));
      out = all.map(() => []);
      for (let l = 0; l < L.length - 1; l++)
        L[l].forEach((a) => {
          const nx = L[l + 1]
            .slice()
            .sort((p, q) => Math.abs(p.y - a.y) - Math.abs(q.y - a.y))
            .slice(0, W < 700 ? 2 : 3);
          nx.forEach((b) => {
            out[a.i].push(E.length);
            E.push({ a, b });
          });
        });
      TL = Math.max(0, (W - 1200) / 2) + Math.max(W * 0.04, 16);
      L.flat().forEach((n) => {
        const d = Math.max(TL - n.x, n.x - (W - TL));
        n.vis = d >= 0 ? 1 : Math.max(0.12, 1 + d / 90);
      });
      const walk = (n, v) => {
        const a = [];
        for (let i = 0; i < n; i++) {
          v = Math.max(0.12, Math.min(0.95, v + (R() - 0.48) * 0.16));
          a.push(v);
        }
        return a;
      };
      const sp = (x, y, w, h, lab) => ({
        k: 's',
        x,
        y,
        w,
        h,
        d: walk(34, 0.5),
        off: 0,
        sp: 0.0011 + R() * 0.0006,
        lab,
        val: 20 + R() * 40,
        blink: 0,
      });
      const br = (x, y, w, h) => ({
        k: 'b',
        x,
        y,
        w,
        h,
        v: Array.from({ length: 7 }, () => 0.2 + R() * 0.7),
        tg: Array.from({ length: 7 }, () => 0.2 + R() * 0.7),
        tm: 0,
      });
      TX = [];
      const gw = Math.min(170, TL - 26);
      WG =
        gw < 56
          ? []
          : [
              sp(12, H * 0.2, gw, 44, 'vendas'),
              br(12, H * 0.62, Math.min(gw, 130), 52),
              sp(W - 12 - gw, H * 0.36, gw, 44, 'estoque'),
              br(W - 12 - Math.min(gw, 130), H * 0.78, Math.min(gw, 130), 48),
            ];
    };
    const fmtN = () => {
      const r = R();
      return r < 0.3
        ? '+' + Math.round(2 + R() * 40)
        : r < 0.55
          ? Math.round(55 + R() * 44) + '%'
          : r < 0.8
            ? 'R$ ' + (1 + R() * 48).toFixed(1).replace('.', ',') + ' mil'
            : Math.round(100 + R() * 1900).toLocaleString('pt-BR');
    };
    const LABS = {
      vendas: ['vendas', 'sales'],
      estoque: ['estoque', 'stock'],
      c137: ['dimensão C-137', 'dimension C-137', 1],
      pit: ['pit stops', 'pit stops'],
      bpm: ['BPM', 'BPM'],
      voos: ['voos no radar', 'flights on radar'],
    };
    /* referências: de vez em quando um minigráfico do fundo troca o rótulo por um dos gostos dele */
    setInterval(() => {
      WG.forEach((g) => {
        if (g.k !== 's') return;
        const base = g.base || (g.base = g.lab);
        g.lab = Math.random() < 0.35 ? ['c137', 'pit', 'bpm', 'voos'][Math.floor(Math.random() * 4)] : base;
      });
    }, 9000);
    const drawWG = (t) => {
      cx.font = '500 10px Inter,sans-serif';
      cx.textBaseline = 'alphabetic';
      WG.forEach((g) => {
        cx.globalAlpha = 0.3;
        cx.strokeStyle = C.r;
        cx.lineWidth = 1;
        cx.beginPath();
        cx.moveTo(g.x, g.y + g.h + 0.5);
        cx.lineTo(g.x + g.w, g.y + g.h + 0.5);
        cx.stroke();
        if (g.k === 's') {
          const n = g.d.length,
            dx = g.w / (n - 2),
            pts = g.d
              .map((v, i) => [g.x + (i - g.off) * dx, g.y + g.h * (1 - v)])
              .filter((p) => p[0] >= g.x - 0.5 && p[0] <= g.x + g.w + 0.5);
          cx.globalAlpha = 0.1;
          cx.fillStyle = C.s;
          cx.beginPath();
          cx.moveTo(pts[0][0], g.y + g.h);
          pts.forEach((p) => cx.lineTo(p[0], p[1]));
          cx.lineTo(pts[pts.length - 1][0], g.y + g.h);
          cx.fill();
          cx.globalAlpha = 0.45;
          cx.strokeStyle = C.s;
          cx.lineWidth = 1.5;
          cx.beginPath();
          pts.forEach((p, i) => (i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1])));
          cx.stroke();
          const lp = pts[pts.length - 1];
          cx.globalAlpha = 0.75;
          cx.fillStyle = g.blink > 0 ? C.a : C.s;
          cx.beginPath();
          cx.arc(lp[0], lp[1], 2.4 + g.blink * 2.5, 0, 6.283);
          cx.fill();
          cx.globalAlpha = 0.4;
          cx.fillStyle = C.k;
          {
            const en = document.documentElement.lang === 'en';
            const lb = LABS[g.lab] || LABS.vendas;
            cx.fillText(
              (en ? lb[1] : lb[0]) +
                (lb[2] ? '' : ' ' + Math.round(g.val).toLocaleString(en ? 'en-US' : 'pt-BR')) +
                (en ? ' · fictional' : lb[2] ? ' · fictícia' : ' · fictício'),
              g.x,
              g.y - 6
            );
          }
        } else {
          const n = g.v.length,
            bw = g.w / n;
          cx.fillStyle = C.s;
          g.v.forEach((v, i) => {
            cx.globalAlpha = i === n - 1 ? 0.38 : 0.2;
            cx.fillRect(g.x + i * bw + 1.5, g.y + g.h * (1 - v), bw - 3, g.h * v);
          });
        }
      });
      TX.forEach((x) => {
        cx.globalAlpha = Math.min(1, x.life * 2) * 0.5 * x.vis;
        cx.fillStyle = x.hot ? C.a : C.k;
        cx.fillText(x.s, x.x + 8, x.y - 8 - (1 - x.life) * 14);
      });
      cx.globalAlpha = 1;
    };
    const stepWG = (dt) => {
      WG.forEach((g) => {
        if (g.k === 's') {
          g.off += g.sp * dt;
          g.blink = Math.max(0, g.blink - dt * 0.003);
          while (g.off >= 1) {
            g.off -= 1;
            g.d.shift();
            const l = g.d[g.d.length - 1];
            g.d.push(Math.max(0.12, Math.min(0.95, l + (R() - 0.47) * 0.18)));
          }
          g.val += (g.d[g.d.length - 1] * 60 - g.val) * 0.02;
        } else {
          g.tm -= dt;
          if (g.tm <= 0) {
            g.tg = g.tg.map((v) => Math.max(0.1, Math.min(1, v + (R() - 0.45) * 0.5)));
            g.tm = 900 + R() * 900;
          }
          g.v = g.v.map((v, i) => v + (g.tg[i] - v) * Math.min(1, dt * 0.004));
        }
      });
      TX = TX.filter((x) => (x.life -= dt * 0.00045) > 0);
    };
    const recv = (n, hot) => {
      const [x, y] = pos(n, performance.now());
      if ((x + 72 < TL || (x > W - TL + 6 && x + 72 < W)) && y > 70 && TX.length < 7 && R() < 0.3) {
        TX.push({ x, y, s: fmtN(), life: 1, vis: 1, hot });
      }
      if (n.l === L.length - 1 && WG.length) {
        const g = WG[Math.floor(R() * WG.length)];
        if (g.k === 's') {
          g.blink = 1;
          g.d[g.d.length - 1] = Math.min(0.95, g.d[g.d.length - 1] + 0.08);
        } else {
          const i = g.v.length - 1;
          g.tg[i] = Math.min(1, g.tg[i] + 0.25);
        }
      }
    };
    const pos = (n, t) => [n.x + Math.sin(t * 0.0004 + n.ph) * 6, n.y + Math.cos(t * 0.00033 + n.ph) * 6];
    const size = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      W = innerWidth;
      H = innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      cx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
      P = [];
      draw(performance.now());
    };
    const fire = (e) => P.push({ e, k: 0, v: 0.00055 + R() * 0.00035, hot: R() < 0.18 });
    const draw = (t) => {
      cx.clearRect(0, 0, W, H);
      if (!on) return;
      cx.lineWidth = 1;
      E.forEach((e) => {
        const [ax, ay] = pos(e.a, t),
          [bx, by] = pos(e.b, t);
        const near = Math.max(0, 1 - Math.hypot((ax + bx) / 2 - mx, (ay + by) / 2 - my) / 220);
        cx.strokeStyle = near > 0 ? C.s : C.r;
        cx.globalAlpha = (0.34 + near * 0.4) * Math.min(e.a.vis, e.b.vis);
        cx.beginPath();
        cx.moveTo(ax, ay);
        cx.lineTo(bx, by);
        cx.stroke();
      });
      L.flat().forEach((n) => {
        const [x, y] = pos(n, t),
          near = Math.max(0, 1 - Math.hypot(x - mx, y - my) / 180);
        n.f *= 0.94;
        cx.globalAlpha = (0.16 + n.f * 0.5 + near * 0.25) * n.vis;
        cx.fillStyle = C.s;
        cx.beginPath();
        cx.arc(x, y, 3.2 + n.f * 2.5, 0, 6.283);
        cx.fill();
        if (n.f > 0.05) {
          cx.globalAlpha = n.f * 0.22 * n.vis;
          cx.beginPath();
          cx.arc(x, y, 6 + n.f * 10, 0, 6.283);
          cx.fill();
        }
      });
      P.forEach((p) => {
        const [ax, ay] = pos(p.e.a, t),
          [bx, by] = pos(p.e.b, t),
          k = p.k,
          x = ax + (bx - ax) * k,
          y = ay + (by - ay) * k,
          tk = Math.max(0, k - 0.12),
          tx = ax + (bx - ax) * tk,
          ty = ay + (by - ay) * tk;
        const v = Math.min(p.e.a.vis, p.e.b.vis) * Math.sin(Math.PI * Math.min(1, k * 1.15 + 0.05));
        const g = cx.createLinearGradient(tx, ty, x, y);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, p.hot ? C.a : C.s);
        cx.strokeStyle = g;
        cx.lineWidth = 2;
        cx.globalAlpha = 0.55 * v;
        cx.beginPath();
        cx.moveTo(tx, ty);
        cx.lineTo(x, y);
        cx.stroke();
        cx.fillStyle = p.hot ? C.a : C.s;
        cx.globalAlpha = 0.7 * v;
        cx.beginPath();
        cx.arc(x, y, 2.2, 0, 6.283);
        cx.fill();
      });
      drawWG(t);
      cx.globalAlpha = 1;
    };
    const step = (t) => {
      raf = 0;
      if (!on || document.hidden) return;
      const dt = Math.min(64, t - last);
      if (dt < 30) {
        raf = requestAnimationFrame(step);
        return;
      }
      last = t;
      stepWG(dt);
      spawn -= dt;
      if (spawn <= 0 && P.length < (W < 700 ? 12 : 32)) {
        const a = L[0][Math.floor(R() * L[0].length)];
        a.f = 1;
        out[a.i].forEach((ei) => {
          if (R() < 0.6) fire(E[ei]);
        });
        spawn = 220 + R() * 360;
      }
      P = P.filter((p) => {
        p.k += p.v * dt;
        if (p.k < 1) return true;
        const b = p.e.b;
        b.f = 1;
        recv(b, p.hot);
        out[b.i].forEach((ei) => {
          if (R() < (p.hot ? 0.75 : 0.5)) fire(E[ei]);
        });
        return false;
      });
      draw(t);
      raf = requestAnimationFrame(step);
    };
    const go = () => {
      if (still || raf || !on) return;
      last = performance.now();
      raf = requestAnimationFrame(step);
    };
    addEventListener('resize', () => {
      clearTimeout(size.t);
      size.t = setTimeout(size, 120);
    });
    addEventListener(
      'pointermove',
      (e) => {
        if (e.pointerType === 'mouse') {
          mx = e.clientX;
          my = e.clientY;
        }
      },
      { passive: true }
    );
    addEventListener('pointerleave', () => {
      mx = my = -1e4;
    });
    addEventListener(
      'pointerdown',
      (e) => {
        if (still || !on || e.pointerType !== 'mouse') return;
        let best = null,
          bd = 1e9;
        L.flat().forEach((n) => {
          const d = Math.hypot(n.x - e.clientX, n.y - e.clientY);
          if (d < bd) {
            bd = d;
            best = n;
          }
        });
        if (best && bd < 120) {
          best.f = 1;
          out[best.i].forEach((ei) => fire(E[ei]));
        }
      },
      { passive: true }
    );
    document.addEventListener('visibilitychange', go);
    document.addEventListener('route', (e) => {
      on = !e.detail.startsWith('painel/');
      cv.style.opacity = on ? (e.detail === 'sobre' ? '.3' : '') : '0';
      if (on) {
        if (still) draw(0);
        else go();
      }
    });
    matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
      colors();
      draw(performance.now());
    });
    document.addEventListener('tema', () => {
      colors();
      draw(performance.now());
    });
    colors();
    size();
    if (!still) {
      for (let i = 0; i < 4; i++) {
        const a = L[0][i % L[0].length];
        out[a.i].forEach((ei) => {
          const p = { e: E[ei], k: R() * 0.8, v: 0.0007, hot: false };
          P.push(p);
        });
      }
      go();
    }
  }
}

/* todos os projetos: filtro por área e ferramenta */
{
  const pf = $('#pf');
  if (pf) {
    const list = $('#pf-list'),
      groups = $$('.group', list),
      lis = $$('.rows li', list),
      cnt = $('#pf-n'),
      empty = $('#pf-e');
    let G = '',
      T = '';
    const apply = () => {
      const before = new Map(lis.filter((l) => !l.hidden).map((l) => [l, l.getBoundingClientRect()]));
      let n = 0;
      groups.forEach((g) => {
        let any = false;
        $$('.rows li', g).forEach((l) => {
          const ok = (!G || g.dataset.g === G) && (!T || l.dataset.t.split(' ').includes(T));
          l.hidden = !ok;
          if (ok) {
            any = true;
            n++;
          }
        });
        g.hidden = !any;
      });
      cnt.textContent = n === 1 ? '1 projeto' : `${n} projetos`;
      empty.hidden = n > 0;
      if (still || !Element.prototype.animate) return;
      lis
        .filter((l) => !l.hidden)
        .forEach((l, i) => {
          const a = before.get(l),
            b = l.getBoundingClientRect();
          if (a) {
            const dy = a.top - b.top;
            if (Math.abs(dy) > 1)
              l.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], {
                duration: 450,
                easing: 'cubic-bezier(.2,.7,.2,1)',
              });
          } else
            l.animate(
              [
                { opacity: 0, transform: 'translateY(10px)' },
                { opacity: 1, transform: 'none' },
              ],
              { duration: 380, delay: Math.min(i, 8) * 35, easing: 'ease-out', fill: 'backwards' }
            );
        });
    };
    const set = (btns, b) => btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    pf.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if ('g' in b.dataset) {
        G = b.dataset.g;
        set($$('[data-g]', pf), b);
      } else {
        T = b.dataset.t;
        set($$('[data-t]', pf), b);
      }
      apply();
    });
    $('#pf-x').addEventListener('click', () => {
      G = T = '';
      set($$('[data-g]', pf), $('[data-g=""]', pf));
      set($$('[data-t]', pf), $('[data-t=""]', pf));
      apply();
    });
  }
}
