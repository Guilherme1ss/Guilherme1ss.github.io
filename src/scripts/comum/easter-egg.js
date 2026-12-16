/* easter egg: código no teclado ou 5 toques no nome abre o "Voo de bônus" */
(() => {
  const SEQ = [
    'ArrowUp',
    'ArrowUp',
    'ArrowDown',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ArrowLeft',
    'ArrowRight',
    'b',
    'a',
  ];
  let pos = 0;
  addEventListener('keydown', (e) => {
    if (document.getElementById('egg')) return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    pos = k === SEQ[pos] ? pos + 1 : k === SEQ[0] ? 1 : 0;
    if (pos === SEQ.length) {
      pos = 0;
      open();
    }
  });
  let taps = 0,
    tt = 0;
  const brand = document.querySelector('.brand');
  brand &&
    brand.addEventListener('click', (e) => {
      taps++;
      clearTimeout(tt);
      tt = setTimeout(() => (taps = 0), 1500);
      if (taps >= 5) {
        e.preventDefault();
        taps = 0;
        open();
      }
    });
  window.__egg = () => open();
  const T = {
    pt: {
      t: 'Voo de bônus',
      h: 'Segure ↑ e ↓ (ou toque em cima e embaixo) para desviar das barras do dashboard.',
      go: 'Decolar',
      again: 'Voar de novo',
      bye: 'Sair',
      d: 'Distância',
      best: 'Recorde',
      crash: 'Turbulência!',
      km: 'km',
      esc: 'Esc para sair',
    },
    en: {
      t: 'Bonus flight',
      h: 'Hold ↑ and ↓ (or tap top and bottom) to dodge the dashboard bars.',
      go: 'Take off',
      again: 'Fly again',
      bye: 'Exit',
      d: 'Distance',
      best: 'Best',
      crash: 'Turbulence!',
      km: 'km',
      esc: 'Esc to exit',
    },
  };
  function open() {
    const L = T[document.documentElement.lang === 'en' ? 'en' : 'pt'];
    const cs = getComputedStyle(document.documentElement),
      C = (v) => cs.getPropertyValue(v).trim();
    const ink = C('--ink') || '#14181C',
      acc = C('--accent') || '#E3120B',
      soft = C('--soft') || '#4A5560',
      bg = C('--bg') || '#fff',
      rule = C('--rule') || '#DFE3E6';
    const bars = ['#2E6F8E', '#7FA7BB', '#C8371E', '#D4A21A', '#2F9E6B'];
    const w = document.createElement('div');
    w.id = 'egg';
    w.setAttribute('role', 'dialog');
    w.setAttribute('aria-modal', 'true');
    w.setAttribute('aria-label', L.t);
    w.innerHTML = `<style>#egg{position:fixed;inset:0;z-index:9999;background:color-mix(in srgb,${bg} 70%,transparent);backdrop-filter:blur(6px);display:grid;place-items:center;padding:16px}
#egg .eb{background:${bg};border:1px solid ${rule};border-radius:14px;box-shadow:0 20px 60px rgba(0,0,0,.25);width:min(760px,100%);padding:20px;box-sizing:border-box;font-family:var(--display,system-ui)}
#egg .eh{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}#egg h2{margin:0;font-size:22px;color:${ink}}
#egg .es{font:500 13px/1.4 "IBM Plex Mono",ui-monospace,monospace;color:${soft};text-transform:uppercase}
#egg p{margin:6px 0 12px;color:${soft};font-size:14px}#egg canvas{display:block;width:100%;height:auto;border-radius:10px;border:1px solid ${rule};touch-action:none;cursor:pointer}
#egg .ef{display:flex;gap:10px;margin-top:12px;flex-wrap:wrap}#egg button{min-height:40px;padding:0 16px;border-radius:6px;font:600 15px var(--display,system-ui);cursor:pointer;border:1.5px solid ${ink}}
#egg .ego{background:${ink};color:${bg}}#egg .ex{background:none;color:${ink}}</style>
<div class="eb"><div class="eh"><h2>✈ ${L.t}</h2><span class="es" id="egg-s">${L.d}: 0 ${L.km}</span></div><p>${L.h} ${L.esc}.</p><canvas id="egg-c" width="720" height="300"></canvas>
<div class="ef"><button type="button" class="ego" id="egg-go">${L.go}</button><button type="button" class="ex" id="egg-x">${L.bye}</button></div></div>`;
    document.body.appendChild(w);
    const prev = document.activeElement,
      cv = w.querySelector('#egg-c'),
      cx = cv.getContext('2d'),
      sc = w.querySelector('#egg-s'),
      go = w.querySelector('#egg-go');
    const W = cv.width,
      H = cv.height;
    let best = 0;
    try {
      best = +localStorage.getItem('gf-egg') || 0;
    } catch (e) {}
    let st,
      raf = 0,
      up = false,
      dn = false,
      run = false;
    const reset = () => {
      st = { y: H / 2, v: 0, x: 0, cols: [], t: 0, spd: 3.2, over: false };
    };
    const addCol = () => {
      const gap = Math.max(92, 140 - st.x / 600),
        top = 24 + Math.random() * (H - 48 - gap);
      st.cols.push({ x: W + 20, w: 34, top, gap, c: bars[st.cols.length % bars.length] });
    };
    const plane = (x, y, a) => {
      cx.save();
      cx.translate(x, y);
      cx.rotate(a);
      cx.fillStyle = ink;
      cx.beginPath();
      cx.moveTo(18, 0);
      cx.lineTo(-6, -3);
      cx.lineTo(-12, -14);
      cx.lineTo(-17, -14);
      cx.lineTo(-12, -3);
      cx.lineTo(-20, -3);
      cx.lineTo(-24, -8);
      cx.lineTo(-27, -8);
      cx.lineTo(-24, 0);
      cx.lineTo(-27, 8);
      cx.lineTo(-24, 8);
      cx.lineTo(-20, 3);
      cx.lineTo(-12, 3);
      cx.lineTo(-17, 14);
      cx.lineTo(-12, 14);
      cx.lineTo(-6, 3);
      cx.closePath();
      cx.fill();
      cx.restore();
    };
    const draw = () => {
      cx.fillStyle = bg;
      cx.fillRect(0, 0, W, H);
      cx.strokeStyle = rule;
      cx.lineWidth = 1;
      for (let g = 1; g < 5; g++) {
        cx.beginPath();
        cx.moveTo(0, (g * H) / 5);
        cx.lineTo(W, (g * H) / 5);
        cx.stroke();
      }
      st.cols.forEach((c) => {
        cx.fillStyle = c.c;
        cx.fillRect(c.x, 0, c.w, c.top);
        cx.fillRect(c.x, c.top + c.gap, c.w, H - c.top - c.gap);
      });
      plane(90, st.y, Math.max(-0.35, Math.min(0.35, st.v / 10)));
      if (st.over) {
        cx.fillStyle = acc;
        cx.font = '700 28px system-ui';
        cx.textAlign = 'center';
        cx.fillText(L.crash, W / 2, H / 2 - 6);
        cx.fillStyle = soft;
        cx.font = '500 15px system-ui';
        cx.fillText(
          `${L.d}: ${Math.floor(st.x / 10)} ${L.km} · ${L.best}: ${best} ${L.km}`,
          W / 2,
          H / 2 + 22
        );
        cx.textAlign = 'start';
      }
    };
    const step = () => {
      st.t++;
      st.v += (up ? -0.55 : 0) + (dn ? 0.55 : 0);
      st.v *= 0.9;
      st.y += st.v;
      st.x += st.spd;
      st.spd = Math.min(7, 3.2 + st.x / 4000);
      if (st.t % Math.round(150 / st.spd) === 0) addCol();
      st.cols.forEach((c) => (c.x -= st.spd));
      st.cols = st.cols.filter((c) => c.x > -60);
      const hit =
        st.y < 10 ||
        st.y > H - 10 ||
        st.cols.some(
          (c) => 90 + 16 > c.x && 90 - 22 < c.x + c.w && (st.y - 9 < c.top || st.y + 9 > c.top + c.gap)
        );
      sc.textContent = `${L.d}: ${Math.floor(st.x / 10)} ${L.km}`;
      if (hit) {
        st.over = true;
        run = false;
        best = Math.max(best, Math.floor(st.x / 10));
        try {
          localStorage.setItem('gf-egg', best);
        } catch (e) {}
        go.textContent = L.again;
        go.hidden = false;
        draw();
        go.focus();
        return;
      }
      draw();
      raf = requestAnimationFrame(step);
    };
    const start = () => {
      cancelAnimationFrame(raf);
      reset();
      addCol();
      run = true;
      go.hidden = true;
      cv.focus && cv.focus();
      raf = requestAnimationFrame(step);
    };
    const close = () => {
      cancelAnimationFrame(raf);
      removeEventListener('keydown', kd, true);
      removeEventListener('keyup', ku, true);
      w.remove();
      prev && prev.focus && prev.focus();
    };
    const kd = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
        return;
      }
      if (e.key === 'ArrowUp') {
        up = true;
        e.preventDefault();
      }
      if (e.key === 'ArrowDown') {
        dn = true;
        e.preventDefault();
      }
      if (!run && (e.key === ' ' || e.key === 'Enter') && e.target === document.body) {
        e.preventDefault();
        start();
      }
    };
    const ku = (e) => {
      if (e.key === 'ArrowUp') up = false;
      if (e.key === 'ArrowDown') dn = false;
    };
    addEventListener('keydown', kd, true);
    addEventListener('keyup', ku, true);
    const pt = (e) => {
      const r = cv.getBoundingClientRect(),
        y = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
      up = y < r.height / 2;
      dn = !up;
      if (!run && !st.over) start();
    };
    cv.addEventListener('pointerdown', (e) => {
      pt(e);
    });
    addEventListener('pointerup', () => {
      up = dn = false;
    });
    cv.addEventListener('pointerleave', () => {
      up = dn = false;
    });
    go.onclick = start;
    w.querySelector('#egg-x').onclick = close;
    w.addEventListener('click', (e) => {
      if (e.target === w) close();
    });
    reset();
    draw();
    go.focus();
  }
})();
