/* abertura antiga (pontos), desligada */
if ($('#u-box')) {
  const box = $('#u-box'),
    cv = $('#u-can'),
    cx = cv.getContext && cv.getContext('2d'),
    tip = $('#u-tip'),
    cap = $('#u-cap');
  const R = rng(20261214),
    N = 480;
  const FAMS = [
    'Hatch compacto',
    'SUV compacto',
    'Sedã compacto',
    'Picape compacta',
    'SUV médio',
    'Hatch premium',
    'Sedã médio',
    'Crossover',
    'Picape média',
    'Minivan',
  ];
  const CLSN = [
    ['Saudável', '--ok'],
    ['Regular', '--reg'],
    ['Atenção', '--att'],
    ['Risco', '--risk'],
    ['Crítico', '--crit'],
  ];
  const CARS = Array.from({ length: N }, (_, i) => {
    const reg = Math.floor(R() * 5),
      u = R();
    let age = Math.round(-Math.log(1 - u * 0.985) * (30 + reg * 4));
    age = Math.max(1, Math.min(age, 180));
    const c = R(),
      k = c < 0.34 ? 0 : c < 0.62 ? 1 : c < 0.82 ? 2 : c < 0.94 ? 3 : 4;
    return {
      i,
      reg,
      age,
      k,
      fam: FAMS[Math.floor(R() * FAMS.length)],
      x: 0,
      y: 0,
      fx: 0,
      fy: 0,
      tx: 0,
      ty: 0,
      d: 0,
    };
  });
  const band = (a) => (a <= 30 ? 0 : a <= 60 ? 1 : a <= 90 ? 2 : 3);
  const BANDS = ['até 30 dias', '31 a 60', '61 a 90', 'mais de 90'];
  let mode = 0,
    W = 0,
    H = 0,
    r = 3,
    t0 = 0,
    anim = false,
    cols = [],
    mx = -999,
    my = -999,
    hover = null,
    auto = true,
    timer = null,
    visible = true,
    onHome = true;
  const colorOf = (c, m) =>
    m === 3
      ? css(CLSN[c.k][1])
      : m === 1
        ? c.age > 60
          ? css('--accent')
          : css('--series')
        : m === 2
          ? c.age > 60
            ? css('--accent')
            : css('--series2')
          : c.age > 60
            ? css('--accent')
            : css('--series');
  const layout = (m) => {
    const pad = 14,
      gap = r * 2.55;
    if (m === 0) {
      const per = Math.max(10, Math.floor((W - pad * 2) / gap)),
        rows = Math.ceil(N / per),
        ox = (W - (per - 1) * gap) / 2,
        oy = (H - 24 - (rows - 1) * gap) / 2;
      [...CARS]
        .sort((a, b) => a.age - b.age)
        .forEach((c, j) => {
          c.tx = ox + (j % per) * gap;
          c.ty = oy + Math.floor(j / per) * gap;
        });
      cols = [];
      return;
    }
    const key = m === 1 ? (c) => band(c.age) : m === 2 ? (c) => c.reg : (c) => c.k,
      n = m === 1 ? 4 : 5,
      names =
        m === 1
          ? BANDS
          : m === 2
            ? ['Regional A', 'Regional B', 'Regional C', 'Regional D', 'Regional E']
            : CLSN.map((c) => c[0]);
    const cw = (W - pad * 2) / n,
      per = Math.max(3, Math.floor((cw - 10) / gap)),
      base = H - 44;
    cols = [];
    for (let k = 0; k < n; k++) {
      const g = CARS.filter((c) => key(c) === k).sort((a, b) => (a.age > 60) - (b.age > 60) || a.age - b.age);
      const x0 = pad + k * cw + (cw - (per - 1) * gap) / 2;
      g.forEach((c, j) => {
        c.tx = x0 + (j % per) * gap;
        c.ty = base - Math.floor(j / per) * gap;
      });
      const top = base - Math.ceil(g.length / per) * gap;
      cols.push({
        x: pad + k * cw + cw / 2,
        name: names[k],
        n: g.length,
        p60: g.filter((c) => c.age > 60).length,
        top,
      });
    }
  };
  const caption = (m) => {
    const p60 = CARS.filter((c) => c.age > 60).length;
    if (m === 0)
      return `<b>${N} carros em estoque</b>, um ponto para cada, do mais novo ao mais antigo. Em vermelho, os ${p60} que passaram de 60 dias. Passe o mouse para ver um carro.`;
    if (m === 1)
      return `<b>${fmt((p60 / N) * 100, 1)}% do estoque</b> passou de 60 dias, e ${cols[3].n} carros estão há mais de 90.`;
    if (m === 2) {
      const w = [...cols].sort((a, b) => b.p60 / b.n - a.p60 / a.n)[0];
      return `A <b>${w.name}</b> tem a maior fatia parada: ${fmt((w.p60 / w.n) * 100, 1)}% dos seus ${w.n} carros passaram de 60 dias.`;
    }
    const s = cols[0].n + cols[1].n;
    return `<b>${fmt((s / N) * 100)}% dos carros</b> estão em famílias saudáveis ou regulares no índice. ${cols[3].n + cols[4].n} estão em famílias em risco ou críticas.`;
  };
  const size = () => {
    if (!cx) return;
    W = box.clientWidth;
    H = Math.round(Math.min(460, Math.max(300, W * 0.62)));
    const dpr = devicePixelRatio || 1;
    cv.width = W * dpr;
    cv.height = H * dpr;
    cv.style.height = H + 'px';
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    r = Math.max(2.2, Math.min(4.4, Math.sqrt((W * (H - 60)) / N) / 3.1));
    layout(mode);
    CARS.forEach((c) => {
      if (!c.x && !c.y) {
        c.x = c.tx;
        c.y = c.ty;
      } else if (!anim) {
        c.x = c.tx;
        c.y = c.ty;
      }
    });
    draw();
  };
  const draw = () => {
    if (!cx || !W) return;
    cx.clearRect(0, 0, W, H);
    const soft = css('--soft'),
      ink = css('--ink'),
      rule = css('--rule');
    cx.font = '500 12px Inter,sans-serif';
    cx.textAlign = 'center';
    if (cols.length && !anim) {
      cols.forEach((c) => {
        cx.fillStyle = ink;
        cx.fillText(c.name, c.x, H - 24);
        cx.fillStyle = soft;
        cx.fillText(`${c.n} carros`, c.x, H - 9);
        cx.fillStyle = soft;
        cx.fillText(mode === 3 ? '' : `${fmt((c.p60 / c.n) * 100)}% > 60 dias`, c.x, c.top - 6);
      });
      cx.strokeStyle = rule;
      cx.beginPath();
      cx.moveTo(10, H - 38);
      cx.lineTo(W - 10, H - 38);
      cx.stroke();
    }
    CARS.forEach((c) => {
      let x = c.x,
        y = c.y;
      const dx = x - mx,
        dy = y - my,
        d2 = dx * dx + dy * dy;
      if (d2 < 2500 && !still) {
        const d = Math.sqrt(d2) || 1,
          f = ((50 - d) / 50) * 9;
        x += (dx / d) * f;
        y += (dy / d) * f;
      }
      cx.fillStyle = colorOf(c, mode);
      cx.beginPath();
      cx.arc(x, y, c === hover ? r * 1.8 : r, 0, 6.2832);
      cx.fill();
      if (c === hover) {
        cx.strokeStyle = ink;
        cx.lineWidth = 1.5;
        cx.stroke();
      }
    });
  };
  const setMode = (m, user) => {
    if (user) {
      auto = false;
      clearInterval(timer);
    }
    mode = m;
    $$('#u-seg button').forEach((b) => b.setAttribute('aria-pressed', +b.dataset.m === m));
    CARS.forEach((c) => {
      c.fx = c.x;
      c.fy = c.y;
    });
    layout(m);
    cap.innerHTML = caption(m);
    if (still || !cx) {
      CARS.forEach((c) => {
        c.x = c.tx;
        c.y = c.ty;
      });
      anim = false;
      draw();
      return;
    }
    CARS.forEach((c) => (c.d = (m === 0 ? c.i / N : c.tx / W) * 0.35 + R() * 0.08));
    anim = true;
    t0 = performance.now();
    requestAnimationFrame(step);
  };
  const step = (t) => {
    const T = 1100;
    let done = true;
    CARS.forEach((c) => {
      let k = ((t - t0) / T - c.d) / 0.6;
      k = Math.max(0, Math.min(1, k));
      if (k < 1) done = false;
      const e = ease(k);
      c.x = c.fx + (c.tx - c.fx) * e;
      c.y = c.fy + (c.ty - c.fy) * e;
    });
    anim = !done;
    draw();
    if (!done) requestAnimationFrame(step);
  };
  $('#u-seg').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) setMode(+b.dataset.m, true);
  });
  HERO = { CARS, box, cv, col: (c) => colorOf(c, mode), r: () => r };
  const near = (x, y) => {
    let best = null,
      bd = (r * 3) ** 2;
    CARS.forEach((c) => {
      const d = (c.x - x) ** 2 + (c.y - y) ** 2;
      if (d < bd) {
        bd = d;
        best = c;
      }
    });
    return best;
  };
  box.addEventListener('pointermove', (e) => {
    const b = box.getBoundingClientRect();
    mx = e.clientX - b.left;
    my = e.clientY - b.top;
    hover = near(mx, my);
    if (hover) {
      tip.style.display = 'block';
      tip.style.left = hover.x + 'px';
      tip.style.top = hover.y + 'px';
      tip.textContent = `${hover.fam}, regional ${'ABCDE'[hover.reg]}: ${hover.age} dias, família ${CLSN[hover.k][0].toLowerCase()}`;
    } else tip.style.display = 'none';
    if (!anim) draw();
  });
  box.addEventListener('pointerleave', () => {
    mx = my = -999;
    hover = null;
    tip.style.display = 'none';
    if (!anim) draw();
  });
  const cycle = () => {
    if (auto && visible && onHome && !document.hidden && !anim) setMode((mode + 1) % 4, false);
  };
  if (!still) timer = setInterval(cycle, 5200);
  if ('IntersectionObserver' in window)
    new IntersectionObserver((es) => es.forEach((e) => (visible = e.isIntersecting))).observe(box);
  document.addEventListener('route', (e) => {
    onHome = e.detail === '';
  });
  onSize(box, size);
  cap.innerHTML = caption(0);
  size();
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', draw);
  document.addEventListener('tema', draw);
}

/* cartões: ver mais */

/* código */
$$('.viewer').forEach((v) => {
  $('.copy', v).addEventListener('click', async (e) => {
    const p = $$('.cpane', v).find((x) => !x.hidden),
      b = e.currentTarget,
      txt = $$('.ln', p)
        .map((l) => l.textContent)
        .join('\n');
    try {
      await navigator.clipboard.writeText(txt);
      b.textContent = 'Copiado';
    } catch (_) {
      const s = getSelection(),
        rg = document.createRange();
      rg.selectNodeContents($('code', p));
      s.removeAllRanges();
      s.addRange(rg);
      b.textContent = 'Selecionado, use Ctrl+C';
    }
    setTimeout(() => (b.textContent = 'Copiar'), 1800);
  });
  $$('.more', v).forEach((b) => {
    const lab = b.textContent;
    b.addEventListener('click', () => {
      const p = b.closest('.cpane'),
        o = !p.classList.contains('open');
      p.classList.toggle('open', o);
      b.setAttribute('aria-expanded', o);
      b.textContent = o ? 'Recolher o arquivo' : lab;
      if (!o) p.scrollIntoView({ block: 'nearest' });
    });
  });
});
