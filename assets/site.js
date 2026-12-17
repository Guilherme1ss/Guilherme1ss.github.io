{
const $ = (s, r = document) => r.querySelector(s),
  $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fmt = (v, d = 0) =>
  Number(v).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const onSize = (el, fn) => {
  let w = 0;
  new ResizeObserver(() => {
    if (el.clientWidth && el.clientWidth !== w) {
      w = el.clientWidth;
      fn();
    }
  }).observe(el);
};
const IDX = [41.3, 43.0, 40.6, 44.1, 45.8, 44.2, 47.5, 46.9, 49.3, 48.1, 51.6, 52.4],
  W0 = 39;
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
let HERO = null;
const rng = (s) => () => {
  s |= 0;
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

/* Página pronta: carregou por inteiro (evento load), as fontes estão prontas e as imagens do
   topo do Início já foram decodificadas. As animações do Início só começam depois disso
   (pedido do Guilherme, 17/12/2026). Se fontes ou imagens travarem, segue 3 s depois do load. */
let PRONTO = false;
const pronto = (
  document.readyState === 'complete'
    ? Promise.resolve()
    : new Promise((ok) => addEventListener('load', ok, { once: true }))
)
  .then(() =>
    Promise.race([
      Promise.all([
        document.fonts ? document.fonts.ready : 0,
        ...$$('.home .hero img').map((i) => (i.decode ? i.decode().catch(() => 0) : 0)),
      ]),
      new Promise((ok) => setTimeout(ok, 3000)),
    ])
  )
  .then(() => {
    PRONTO = true;
  });

/* rotas */
const SECS = {
  casos: 'projetos',
  principios: 'sobre',
  outros: 'projetos',
  caso: 'p/aging',
  destaques: 'projetos',
  quem: 'sobre',
};
const routes = $$('[data-route]');
const TITLE = 'Guilherme Ferreira, portfólio';
const nav = (first) => {
  let h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  let sec = null;
  if (h in SECS) {
    sec = h;
    h = SECS[sec];
  }
  let el = routes.find((r) => r.dataset.route === h);
  if (!el) {
    if (h) {
      el = routes.find((r) => r.dataset.route === '404');
      h = '404';
    } else {
      el = routes.find((r) => r.dataset.route === '');
      h = '';
    }
  }
  routes.forEach((r) => (r.hidden = r !== el));
  const cur = /^p\/|^financas$/.test(h) ? 'projetos' : h;
  $$('.bar nav a').forEach((a) => {
    const t = a.getAttribute('href').slice(2);
    a.toggleAttribute('aria-current', t === cur);
    if (a.hasAttribute('aria-current')) a.setAttribute('aria-current', 'page');
  });
  const h1 = el.querySelector('h1');
  document.title = h ? `${h1.textContent}, ${TITLE}` : TITLE;
  document.dispatchEvent(new CustomEvent('route', { detail: h }));
  if (sec) {
    const t = document.getElementById(sec);
    if (t) {
      requestAnimationFrame(() => t.scrollIntoView({ behavior: still || first ? 'auto' : 'smooth' }));
      return;
    }
  }
  if (first) return;
  scrollTo(0, 0);
  h1.focus({ preventScroll: true });
};
addEventListener('hashchange', () => nav(false));
nav(true);
$$('a[href^="http"],a[href^="mailto:"]').forEach((a) => {
  a.target = '_blank';
  a.rel = 'noopener';
});
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href^="#/"]');
  if (a && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && a.getAttribute('href') === location.hash) {
    e.preventDefault();
    nav(false);
  }
});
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
/* sobre mim: mapa de habilidades */
{
  const GD = JSON.parse($('#g-data').textContent),
    svg = $('#g-svg'),
    gbox = $('#g-box'),
    panel = $('#g-panel');
  const GCOL = { dados: '--g-dados', neg: '--g-neg', auto: '--g-auto', int: '--g-int' };
  const NS = 'http://www.w3.org/2000/svg',
    VW = 680,
    X1 = 258,
    X2 = 430;
  const SK = GD.sk.filter((s) => s[4].length),
    nodes = [],
    idx = {},
    heads = [];
  let y = 34;
  GD.g.forEach(([g, nm]) => {
    const ss = SK.filter((s) => s[2] === g);
    if (!ss.length) return;
    heads.push({ g, nm, y: y - 4 });
    y += 19;
    ss.forEach(([id, label, gg, big, pj]) => {
      const n = { id, label, g: gg, big, pj, type: 's', x: X1, y, r: big ? 7 : 5 };
      idx[id] = n;
      nodes.push(n);
      y += 22;
    });
    y += 10;
  });
  const VH = y;
  const PJ = Object.keys(GD.pj).filter((p) => SK.some((s) => s[4].includes(p)));
  const bary = (p) => {
    const ss = SK.filter((s) => s[4].includes(p));
    return ss.reduce((a, s) => a + idx[s[0]].y, 0) / ss.length;
  };
  PJ.sort((a, b) => bary(a) - bary(b)).forEach((p, i) => {
    const n = {
      id: 'p:' + p,
      pid: p,
      label: GD.pj[p],
      type: 'p',
      x: X2,
      y: 40 + (i * (VH - 70)) / Math.max(1, PJ.length - 1),
      r: 6,
    };
    idx[n.id] = n;
    nodes.push(n);
  });
  const edges = [];
  SK.forEach((s) =>
    s[4].forEach((p) => {
      if (idx['p:' + p]) edges.push([idx[s[0]], idx['p:' + p], 1]);
    })
  );
  let eEls = [],
    nEls = [],
    hov = null,
    touched = false,
    picked = null;
  const build = () => {
    svg.setAttribute('viewBox', `0 0 ${VW} ${VH}`);
    svg.innerHTML = '';
    heads.forEach((h) => {
      const t = document.createElementNS(NS, 'text');
      t.setAttribute('x', X1 + 8);
      t.setAttribute('y', h.y);
      t.setAttribute('text-anchor', 'end');
      t.setAttribute('class', 'gh');
      t.dataset.g = h.g;
      t.textContent = h.nm;
      svg.appendChild(t);
    });
    const ge = document.createElementNS(NS, 'g');
    edges.forEach(([a, b]) => {
      const l = document.createElementNS(NS, 'path');
      l.setAttribute('class', 'e');
      l.setAttribute('pathLength', '1');
      const m = (a.x + b.x) / 2;
      l.setAttribute('d', `M${a.x + a.r + 2},${a.y} C${m},${a.y} ${m},${b.y} ${b.x - 8},${b.y}`);
      l.style.animationDelay = ((a.y / VH) * 0.6).toFixed(2) + 's';
      ge.appendChild(l);
      eEls.push(l);
    });
    svg.appendChild(ge);
    nodes.forEach((n) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'nd' + (n.big ? ' big' : '') + (n.type === 'p' ? ' pj' : ''));
      g.setAttribute('tabindex', '0');
      g.setAttribute('role', 'button');
      g.setAttribute('transform', `translate(${n.x},${n.y})`);
      g.setAttribute(
        'aria-label',
        n.type === 'p'
          ? `Projeto ${n.label}`
          : `${n.label}, usado em ${n.pj.length} projeto${n.pj.length > 1 ? 's' : ''}`
      );
      if (n.type === 'p') {
        g.innerHTML = `<rect x="-7" y="-7" width="14" height="14" rx="3"/><text x="14" y="4">${n.label}</text>`;
      } else {
        g.innerHTML = `<circle r="${n.r}"/><circle class="ring" r="${n.r + 5}"/><text x="${-n.r - 8}" y="4" text-anchor="end">${n.label}</text>`;
      }
      const act = () => {
        touched = true;
        n.type === 'p' ? (location.hash = n.pid === 'financas' ? '#/financas' : '#/p/' + n.pid) : pick(n.id);
      };
      g.addEventListener('click', act);
      g.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          act();
        }
      });
      g.addEventListener('pointerenter', () => {
        touched = true;
        hov = n;
        preview(n);
      });
      g.addEventListener('pointerleave', () => {
        hov = null;
        restore();
      });
      svg.appendChild(g);
      nEls.push(g);
    });
    $('#g-leg').innerHTML =
      GD.g.map(([g, nm]) => `<span><i style="background:var(${GCOL[g]})"></i>${nm}</span>`).join('') +
      '<span><i style="border-radius:2px;border:1.5px solid var(--ink)"></i>Projeto</span>';
    $$('.gl').forEach((d) => (d.querySelector('h3 i').style.background = `var(${GCOL[d.dataset.g]})`));
    $$('.gl button').forEach((b) => {
      const s = GD.sk.find((x) => x[0] === b.dataset.s);
      b.style.color = `var(${GCOL[s[2]]})`;
    });
  };
  const neigh = (n) =>
    edges.filter((e) => e[0] === n || e[1] === n).map((e) => (e[0] === n ? e[1].id : e[0].id));
  const preview = (n) => light([n.id], neigh(n));
  let tlSk = null;
  const restore = () => {
    if (picked && idx[picked]) preview(idx[picked]);
    else if (tlSk) light(tlSk, []);
    else light(null);
  };
  const drawGraph = () => {
    nodes.forEach((n, i) => {
      if (n.type === 's') {
        const c = css(GCOL[n.g]);
        const cs = nEls[i].querySelectorAll('circle');
        cs[0].setAttribute('fill', c);
        cs[1].setAttribute('stroke', c);
      }
    });
    $$('.gh', svg).forEach((t) => (t.style.fill = css(GCOL[t.dataset.g])));
  };
  const run = () => {
    gbox.classList.remove('in');
    void gbox.offsetWidth;
    gbox.classList.add('in');
  };
  const light = (ids, near) => {
    gbox.classList.toggle('dim', !!ids);
    const L = new Set(ids || []),
      Nn = new Set(near || []);
    nodes.forEach((n, i) => {
      nEls[i].classList.toggle('lit', L.has(n.id));
      nEls[i].classList.toggle('near', Nn.has(n.id));
    });
    edges.forEach((e, i) =>
      eEls[i].classList.toggle(
        'on',
        (L.has(e[0].id) && (Nn.has(e[1].id) || L.has(e[1].id))) ||
          (L.has(e[1].id) && (Nn.has(e[0].id) || L.has(e[0].id)))
      )
    );
    $$('.gl button').forEach((b) => {
      b.classList.toggle('lit', L.has(b.dataset.s));
    });
  };
  const pick = (id) => {
    touched = true;
    if (picked === id) {
      picked = null;
      light(null);
      panel.innerHTML = '<p class="dl">Escolha uma habilidade para ver onde ela foi usada.</p>';
      $$('.gl button').forEach((b) => b.setAttribute('aria-pressed', 'false'));
      return;
    }
    picked = id;
    const n =
      idx[id] ||
      (() => {
        const s = GD.sk.find((x) => x[0] === id);
        return { id, label: s[1], g: s[2], pj: s[4] };
      })();
    const nb = idx[id] ? neigh(n) : [];
    light([id], nb);
    $$('.gl button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.s === id));
    const pj = n.pj.map((p) => `<li>${GD.pj[p]}</li>`).join('');
    const rel = GD.ln
      .filter((l) => l.includes(id))
      .map((l) => {
        const o = l[0] === id ? l[1] : l[0];
        return GD.sk.find((x) => x[0] === o)[1];
      });
    panel.innerHTML = `<p><b>${n.label}</b>${n.pj.length ? `: usado em ${n.pj.length} projeto${n.pj.length > 1 ? 's' : ''}.` : n.g === 'int' ? ': um interesse fora do trabalho.' : '.'}${rel.length ? ` Ligado a ${rel.join(', ')}.` : ''}</p>${pj ? `<ul>${pj}</ul>` : ''}`;
  };
  $('#g-list').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (b) pick(b.dataset.s);
  });
  build();
  drawGraph();
  /* o mapa se acende sozinho até a pessoa mexer */
  const BIG = nodes.filter((n) => n.type === 's');
  let ai = 0,
    gvis = false,
    onAbout = false;
  if ('IntersectionObserver' in window)
    new IntersectionObserver((es) => es.forEach((e) => (gvis = e.isIntersecting))).observe(gbox);
  if (!still)
    setInterval(() => {
      if (touched || picked || hov || tlSk || !gvis || !onAbout || document.hidden) return;
      preview(BIG[ai++ % BIG.length]);
    }, 2600);
  /* linha do tempo acende o mapa */
  const items = $$('.stage-i');
  if ('IntersectionObserver' in window) {
    const seen = new Map();
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => seen.set(e.target, e.isIntersecting ? e.intersectionRatio : 0));
        if (picked) return;
        let best = null,
          bv = 0;
        seen.forEach((v, el) => {
          if (v > bv) {
            bv = v;
            best = el;
          }
        });
        items.forEach((i) => i.classList.toggle('on', i === best));
        const sk = best ? best.dataset.sk.split(' ').filter(Boolean) : [];
        tlSk = sk.length ? sk : null;
        if (!hov) light(tlSk, []);
      },
      { threshold: [0, 0.25, 0.5, 0.75, 1], rootMargin: '-30% 0px -30% 0px' }
    );
    items.forEach((i) => io.observe(i));
  }
  items.forEach((i) =>
    i.addEventListener('click', () => {
      const sk = i.dataset.sk.split(' ').filter(Boolean);
      picked = null;
      items.forEach((o) => o.classList.toggle('on', o === i));
      light(sk.length ? sk : null, []);
    })
  );
  document.addEventListener('route', (e) => {
    onAbout = e.detail === 'sobre';
    if (onAbout && !still) run();
  });
}

/* controle financeiro: compra parcelada */
{
  const FS = [
    ['Valor da compra', 50, 3000, 1000, 'R$ '],
    ['Parcelas', 1, 12, 3, ''],
    ['Dia da compra', 1, 28, 20, ''],
    ['Fechamento do cartão', 1, 28, 15, ''],
    ['Vencimento', 1, 28, 25, ''],
    ['Parte da outra pessoa', 0, 100, 30, '%'],
  ];
  const fs = $('#fin-s');
  if (fs) {
    fs.innerHTML = FS.map(
      (f, i) =>
        `<label for="fs${i}"><span>${f[0]}<output id="fo${i}"></output></span><input id="fs${i}" type="range" min="${f[1]}" max="${f[2]}" step="${i === 0 ? 10 : 1}" value="${f[3]}"></label>`
    ).join('');
    const dividirIgual = (t, n) => {
      const b = Math.trunc(t / n);
      let r = t - b * n;
      return Array.from({ length: n }, () => {
        if (r) {
          r--;
          return b + 1;
        }
        return b;
      });
    };
    const ratear = (v, p) => {
      const s = p.reduce((a, b) => a + b, 0);
      if (!s) return p.map(() => 0);
      const base = p.map((x) => Math.floor((v * x) / s));
      let sob = v - base.reduce((a, b) => a + b, 0);
      const rs = p.map((x, i) => ({ i, r: (v * x) % s })).sort((a, b) => b.r - a.r || a.i - b.i);
      for (let k = 0; sob > 0; k++, sob--) base[rs[k % rs.length].i]++;
      return base;
    };
    const brl = (c) => 'R$ ' + fmt(c / 100, 2);
    const ym = (y, m) => [y + Math.floor(m / 12), ((m % 12) + 12) % 12];
    const dia = (y, m, d) => new Date(y, m, Math.min(d, new Date(y, m + 1, 0).getDate()));
    const calcF = () => {
      const v = FS.map((f, i) => {
        const x = +$('#fs' + i).value;
        $('#fo' + i).textContent = i === 0 ? brl(x * 100) : x + f[4];
        return x;
      });
      const [val, n, dc, fe, ve, pct] = v,
        tot = val * 100,
        Y = 2026,
        M = 11;
      let [fy, fm] = dc < fe ? [Y, M] : ym(Y, M + 1);
      const parc = dividirIgual(tot, n),
        outra = Math.round((tot * pct) / 100),
        alvo = ratear(tot, [tot - outra, outra]),
        falta = alvo.slice();
      const rows = parc.map((p, k) => {
        const [y, m] = ym(fy, fm + k);
        const fech = dia(y, m, fe);
        let venc = dia(y, m, ve);
        if (venc <= fech) {
          const [y2, m2] = ym(y, m + 1);
          venc = dia(y2, m2, ve);
        }
        const fat = ratear(p, falta);
        falta[0] -= fat[0];
        falta[1] -= fat[1];
        return [k + 1, venc.toLocaleDateString('pt-BR'), p, fat[0], fat[1]];
      });
      $('#fin-t tbody').innerHTML =
        rows
          .map(
            (r) =>
              `<tr><td>${r[0]} de ${n}</td><td>${r[1]}</td><td class="n">${brl(r[2])}</td><td class="n">${brl(r[3])}</td><td class="n">${brl(r[4])}</td></tr>`
          )
          .join('') +
        `<tr><td><b>Total</b></td><td></td><td class="n"><b>${brl(tot)}</b></td><td class="n"><b>${brl(alvo[0])}</b></td><td class="n"><b>${brl(alvo[1])}</b></td></tr>`;
      $('#fin-r').textContent =
        `Compra no dia ${dc} de dezembro: ${dc < fe ? 'entra na fatura que fecha neste mês' : 'passou do fechamento e vai para a fatura seguinte'}. A soma das parcelas e das partes bate no centavo.`;
    };
    fs.addEventListener('input', calcF);
    calcF();
  }
}

/* telas do Power BI */
const fit = (b) => {
  const p = b.querySelector('.pbi');
  if (p && b.clientWidth) p.style.transform = `scale(${b.clientWidth / +b.dataset.w})`;
};
const boxes = $$('.frame');
const ro = new ResizeObserver((es) => es.forEach((e) => fit(e.target)));
boxes.forEach((b) => {
  fit(b);
  ro.observe(b);
});
const z = document.createElement('div');
z.className = 'zoom';
z.setAttribute('role', 'dialog');
z.setAttribute('aria-modal', 'true');
z.setAttribute('aria-label', 'Tela em tamanho real');
document.body.appendChild(z);
let last = null;
const close = () => {
  z.classList.remove('on');
  z.innerHTML = '';
  document.body.style.overflow = '';
  if (last) last.focus();
};
const open = (b) => {
  last = b;
  const p = b.querySelector('.pbi').cloneNode(true);
  p.style.transform = '';
  z.innerHTML = '<button class="x" type="button">Fechar</button>';
  z.appendChild(p);
  z.classList.add('on');
  document.body.style.overflow = 'hidden';
  z.querySelector('.x').focus();
};
boxes.forEach((b) => {
  b.addEventListener('click', () => open(b));
  b.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open(b);
    }
  });
});
z.addEventListener('click', (e) => {
  if (e.target === z || e.target.classList.contains('x')) close();
});
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && z.classList.contains('on')) close();
});

/* abas */
$$('.tabs').forEach((tl) => {
  const tabs = $$('[role=tab]', tl);
  const sel = (t) => {
    tabs.forEach((o) => {
      const on = o === t;
      o.setAttribute('aria-selected', on);
      o.tabIndex = on ? 0 : -1;
      document.getElementById(o.getAttribute('aria-controls')).hidden = !on;
    });
    document.dispatchEvent(new Event('tabchange'));
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => sel(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) {
        e.preventDefault();
        const n = tabs[(i + d + tabs.length) % tabs.length];
        sel(n);
        n.focus();
      }
    });
  });
});

/* calculadora do índice (traduz a si mesma: PT e EN) */
const PIL = [
  ['Liquidez', 35, 48, '#2E6F8E', 'Liquidity'],
  ['Capital', 30, 39, '#7FA7BB', 'Capital'],
  ['Mercado', 20, 62, '#C8371E', 'Market'],
  ['Rentabilidade', 15, 33, '#D4A21A', 'Profitability'],
];
const CLS = [
  [75, 'Saudável', '--ok', 'Healthy'],
  [65, 'Regular', '--reg', 'Fair'],
  [50, 'Atenção', '--att', 'Watch'],
  [30, 'Risco', '--risk', 'At risk'],
  [-1, 'Crítico', '--crit', 'Critical'],
];
const cls = (v) => CLS.find((c) => v >= c[0]);
const cs = $('#calc-s');
const cEN = () => document.documentElement.lang === 'en';
const cN = (v, d) =>
  Number(v).toLocaleString(cEN() ? 'en-US' : 'pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const cP = (p) => (cEN() ? p[4] : p[0]),
  cC = (c) => (cEN() ? c[3] : c[1]);
const cBuild = () => {
  const en = cEN(),
    old = PIL.map((p, i) => {
      const e = $('#cp' + i);
      return e ? e.value : p[2];
    });
  $('#calc-t').textContent = en
    ? 'Move the score of each pillar and watch the score and the band change.'
    : 'Mova a nota de cada pilar e veja a nota e a faixa mudarem.';
  cs.innerHTML = PIL.map(
    (p, i) =>
      `<label for="cp${i}"><span>${cP(p)}, ${en ? 'weight' : 'peso'} ${p[1]}%<output id="co${i}">${old[i]}</output></span><input id="cp${i}" type="range" min="0" max="100" value="${old[i]}"></label>`
  ).join('');
  $('#calc-k').innerHTML = PIL.map((p) => `<span><i style="background:${p[3]}"></i>${cP(p)}</span>`).join('');
  $('#calc-f').innerHTML =
    [...CLS]
      .reverse()
      .map((c) => `<div style="border-color:var(${c[2]})">${cC(c)}</div>`)
      .join('') + '<span class="mk" id="calc-m"></span>';
};
const calc = () => {
  let t = 0;
  const parts = PIL.map((p, i) => {
    const v = +$('#cp' + i).value;
    $('#co' + i).textContent = v;
    t += (v * p[1]) / 100;
    return (v * p[1]) / 100;
  });
  $('#calc-v').textContent = cN(t, 1);
  const c = cls(t);
  const ce = $('#calc-c');
  ce.textContent = cC(c);
  ce.style.color = `var(${c[2]})`;
  $('#calc-b').innerHTML = parts
    .map(
      (v, i) =>
        `<i style="width:${v}%;background:${PIL[i][3]}" title="${cP(PIL[i])}: ${cN(v, 1)} ${cEN() ? 'points' : 'pontos'}"></i>`
    )
    .join('');
  $('#calc-m').style.left = `calc(${t}% - 1px)`;
};
cBuild();
document.addEventListener('idioma', () => {
  cBuild();
  calc();
});
cs.addEventListener('input', calc);
calc();
/* projeção de Monte Carlo */
const mf = $('#mc-f'),
  H = 8,
  N = 2000;
let paths = [];
const diffs = IDX.slice(1).map((v, i) => v - IDX[i]),
  mean = diffs.reduce((a, b) => a + b) / diffs.length;
const pct = (a, p) => {
  const s = [...a].sort((x, y) => x - y),
    k = (s.length - 1) * p,
    f = Math.floor(k);
  return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (k - f);
};
const simulate = () => {
  const vol = +$('#mc-vol').value;
  $('#mc-vo').textContent = fmt(vol, 1);
  paths = [];
  for (let j = 0; j < N; j++) {
    let v = IDX[IDX.length - 1];
    const p = [];
    for (let h = 0; h < H; h++) {
      const d = diffs[Math.floor(Math.random() * diffs.length)];
      v += mean * 0.5 + (d - mean) * vol;
      p.push(v);
    }
    paths.push(p);
  }
  drawMC();
};
const drawMC = () => {
  if (!paths.length || !mf.clientWidth) return;
  const W = mf.clientWidth,
    Hh = mf.clientHeight,
    m = { l: 30, r: 16, t: 12, b: 26 };
  const Q = [0.1, 0.25, 0.5, 0.75, 0.9].map((q) =>
    Array.from({ length: H }, (_, h) =>
      pct(
        paths.map((p) => p[h]),
        q
      )
    )
  );
  const all = [...IDX, ...Q[0], ...Q[4]],
    lo = Math.floor(Math.min(...all) / 5) * 5,
    hi = Math.ceil(Math.max(...all, 66) / 5) * 5,
    n = IDX.length + H;
  const x = (i) => m.l + (i * (W - m.l - m.r)) / (n - 1),
    y = (v) => Hh - m.b - ((v - lo) / (hi - lo)) * (Hh - m.t - m.b),
    L = IDX.length - 1;
  const ser = css('--series'),
    ink = css('--ink'),
    rule = css('--rule'),
    ok = css('--ok');
  let g = '';
  for (let v = lo; v <= hi; v += 5)
    g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${rule}"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(65)}" y2="${y(65)}" stroke="${ok}" stroke-dasharray="4 4"/><text x="${m.l + 4}" y="${y(65) - 6}" style="fill:${ok}">Regular, 65</text>`;
  g += `<line x1="${x(L)}" x2="${x(L)}" y1="${m.t}" y2="${Hh - m.b}" stroke="${rule}"/><text x="${x(L) + 6}" y="${m.t + 10}">hoje</text>`;
  for (let i = 0; i < n; i++)
    if (W > 560 || i % 4 === L % 4)
      g += `<text x="${x(i)}" y="${Hh - 6}" text-anchor="middle">S${W0 + i}</text>`;
  const band = (a, b, o) => {
    const top = [[L, IDX[L]], ...a.map((v, h) => [L + 1 + h, v])],
      bot = [[L, IDX[L]], ...b.map((v, h) => [L + 1 + h, v])];
    return `<path d="M${top.map((p) => x(p[0]) + ',' + y(p[1])).join('L')}L${bot
      .reverse()
      .map((p) => x(p[0]) + ',' + y(p[1]))
      .join('L')}Z" fill="${ser}" opacity="${o}"/>`;
  };
  g += band(Q[4], Q[0], 0.2) + band(Q[3], Q[1], 0.35);
  g += `<polyline points="${IDX.map((v, i) => x(i) + ',' + y(v)).join(' ')}" fill="none" stroke="${ser}" stroke-width="2.5"/>`;
  g += `<polyline points="${[[L, IDX[L]], ...Q[2].map((v, h) => [L + 1 + h, v])].map((p) => x(p[0]) + ',' + y(p[1])).join(' ')}" fill="none" stroke="${ink}" stroke-width="2" stroke-dasharray="5 4"/>`;
  mf.innerHTML = `<svg role="img" aria-label="Projeção com faixas de 50% e 80% das trajetórias">${g}</svg>`;
  const above = paths.filter((p) => p[H - 1] >= 65).length / N;
  $('#mc-t').textContent =
    `Em 8 semanas, metade das ${fmt(N)} trajetórias fica acima de ${fmt(Q[2][H - 1], 1)}, e 80% ficam entre ${fmt(Q[0][H - 1], 1)} e ${fmt(Q[4][H - 1], 1)}. Chance de chegar a Regular: ${fmt(above * 100)}%. Histórico e projeção com números fictícios.`;
};
$('#mc-go').addEventListener('click', simulate);
$('#mc-vol').addEventListener('input', simulate);
onSize(mf, drawMC);
simulate();
/* v27: execução da esteira de entrada num cliente de e-mail: os rascunhos aparecem sozinhos, com PDF e Excel anexados */
{
  const MS = JSON.parse($('#ms-data').textContent),
    wm = $('#ms-wm'),
    L = $('#ms-l'),
    V = $('#ms-v'),
    pipe = $('#ms-p'),
    res = $('#ms-r'),
    go = $('#ms-go'),
    skip = $('#ms-skip');
  const STEP = [
    ['Consulta', 'BigQuery, posição de 11/12'],
    ['Validação', 'histórico, totais e custos'],
    ['Documentos', 'PDF e Excel, geral e 4 regionais'],
    ['Rascunhos', 'um e-mail por destinatário'],
  ];
  const FAIL = {
    1: [
      1,
      'Dados do dia incompletos: falta a posição de 10/12 no histórico. A rotina para antes de montar os documentos e nenhum rascunho é criado.',
    ],
    2: [
      2,
      'Documento reprovado: um texto do relatório citou um número que não está nos dados. Nenhum rascunho é criado até a correção.',
    ],
  };
  const FROM = 'Guilherme Ferreira <guilherme@exemplo.com.br>';
  const esc = (s) =>
    String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  let drafts = [],
    folder = 'dr',
    sel = -1,
    busy = false,
    fast = false,
    hour = 9;
  const wait = (ms) => new Promise((r) => setTimeout(r, still || fast ? 0 : ms));
  const resetPipe = () => {
    pipe.innerHTML = STEP.map((s) => `<li><b>${s[0]}</b><span>${s[1]}</span></li>`).join('');
  };
  const strip = (m) => [...document.querySelectorAll('.pdfv')].find((x) => x.dataset.lab === m.lab);
  const pages = (m) => {
    const s = strip(m);
    return s
      ? [...s.querySelectorAll('.pgbtn')].map(
          (b) => b.querySelector('img').getAttribute('src') || b.dataset.hi
        )
      : [];
  };
  const greet = (m) => `${hour < 12 ? 'Bom dia' : 'Boa tarde'}, ${m.greet},`;
  const tm = (i) => {
    const t = hour * 60 + 1 + i;
    return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0');
  };
  const attHTML = (m) =>
    `<div class="wmatts"><button type="button" class="wmatt" data-a="pdf"><span class="wmic pdf" aria-hidden="true">PDF</span><span><b>${esc(m.pdf.n)}</b><small>${m.pdf.p} páginas · abrir</small></span></button><button type="button" class="wmatt" data-a="xls"><span class="wmic xls" aria-hidden="true">XLS</span><span><b>${esc(m.xls.n)}</b><small>${m.xls.t} abas · abrir</small></span></button></div>`;
  const bodyHTML = (m) =>
    `<p>${greet(m)}</p><p>Segue relatório da esteira de entrada da semana.</p>${m.pars.map((p) => `<p>${p}</p>`).join('')}<p><b>Para olhar primeiro:</b></p><ul>${m.acao.map((x) => `<li>${x}</li>`).join('')}</ul><p>O PDF e o Excel com o detalhe carro a carro vão anexados.</p><div class="wmpgs">${pages(
      m
    )
      .map(
        (src, k) => `<img loading="lazy" src="${src}" alt="Página ${k + 1} do relatório, no corpo do e-mail">`
      )
      .join(
        ''
      )}</div><p>${esc(m.fecho)}</p><p class="wmsig"><b>Guilherme Ferreira</b><br>Planejamento Comercial</p>`;
  const head = (m, i) =>
    `<div class="wmhd"><span class="wmtag">Rascunho</span><h3>${esc(m.subj)}</h3><dl><div><dt>De</dt><dd>${esc(FROM)}</dd></div><div><dt>Para</dt><dd>${m.to.map(esc).join(', ')}</dd></div><div><dt>Cc</dt><dd>${m.cc.map(esc).join(', ')}</dd></div><div><dt>Salvo</dt><dd>hoje, ${tm(i)}</dd></div></dl>${attHTML(m)}</div>`;
  const back = '<button type="button" class="wmback">&#8249; Rascunhos</button>';
  const renderList = () => {
    const n = drafts.length;
    $('#ms-n').textContent = n;
    $$('.wmf', wm).forEach((b) => b.setAttribute('aria-pressed', b.dataset.f === folder));
    $('#ms-ft').textContent = { in: 'Entrada', dr: 'Rascunhos', se: 'Enviados' }[folder];
    const items = folder === 'dr' ? drafts : [];
    $('#ms-fc').textContent = folder === 'dr' && n ? n + (n > 1 ? ' mensagens' : ' mensagem') : '';
    L.innerHTML = items
      .map((i) => {
        const m = MS[i];
        const pv = m.pars[0].replace(/<[^>]+>/g, '');
        return `<li><button type="button" class="wmit${i === sel ? ' on' : ''}" data-i="${i}"><span class="wmto"><em>Rascunho</em> ${esc(m.to.join(', '))}</span><span class="wmtime">${tm(i)}</span><b>${esc(m.subj)}</b><span class="wmpv">${esc(pv)}</span><span class="wmclip" aria-label="2 anexos">2 anexos</span></button></li>`;
      })
      .join('');
    const e = $('#ms-e');
    e.hidden = items.length > 0;
    e.textContent =
      folder === 'dr'
        ? 'Nenhum rascunho ainda. Clique em Simular a execução.'
        : folder === 'in'
          ? 'Nada aqui nesta simulação.'
          : 'Nada é enviado sozinho: eu confiro cada rascunho antes de enviar.';
  };
  const show = (i) => {
    sel = i;
    const m = MS[i];
    V.innerHTML =
      back +
      `<article class="wmmsg" aria-label="${esc(m.subj)}">${head(m, i)}<div class="wmbody">${bodyHTML(m)}</div></article>`;
    wm.dataset.view = 'read';
    renderList();
    V.scrollTop = 0;
  };
  L.addEventListener('click', (e) => {
    const b = e.target.closest('.wmit');
    if (b && !busy) show(+b.dataset.i);
  });
  V.addEventListener('click', (e) => {
    if (e.target.closest('.wmback')) {
      wm.dataset.view = 'list';
      return;
    }
    const a = e.target.closest('.wmatt');
    if (!a || sel < 0 || busy) return;
    const m = MS[sel];
    if (a.dataset.a === 'pdf') {
      window.__pdfOpen && window.__pdfOpen(m.lab, 0, a, m.pdf.n);
    } else xls(m, a);
  });
  $$('.wmf', wm).forEach((b) =>
    b.addEventListener('click', () => {
      if (busy) return;
      folder = b.dataset.f;
      wm.dataset.view = 'list';
      if (folder !== 'dr') {
        V.innerHTML = '<p class="wmempty">Selecione uma mensagem para ler.</p>';
        sel = -1;
      }
      renderList();
    })
  );
  /* prévia da planilha: as abas principais, só para ver; sem colunas internas */
  const xv = document.createElement('div');
  xv.className = 'xlv';
  xv.setAttribute('role', 'dialog');
  xv.setAttribute('aria-modal', 'true');
  document.body.appendChild(xv);
  let xfrom = null;
  const xclose = () => {
    xv.classList.remove('on');
    document.body.style.overflow = '';
    xfrom && xfrom.focus();
  };
  const xls = (m, from) => {
    xfrom = from;
    const S = m.xls.s;
    let k = 0;
    const draw = () => {
      const s = S[k];
      xv.querySelector('.xltabs').innerHTML = S.map(
        (x, j) =>
          `<button type="button" role="tab" aria-selected="${j === k}" data-k="${j}">${esc(x.n)}</button>`
      ).join('');
      xv.querySelector('.xlgrid').innerHTML =
        `<table><thead><tr><th class="xr"></th>${s.h.map((h, j) => `<th${s.num.includes(j) ? ' class="xn"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${s.r.map((r, ri) => `<tr><td class="xr">${ri + 2}</td>${r.map((c, j) => `<td${s.num.includes(j) ? ' class="xn"' : ''}>${esc(c ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table>${s.more ? `<p class="dl">E mais ${s.more} linhas na planilha.</p>` : ''}`;
    };
    xv.setAttribute('aria-label', 'Prévia de ' + m.xls.n);
    xv.innerHTML = `<div class="xlbox"><div class="xlbar"><span class="wmic xls" aria-hidden="true">XLS</span><b>${esc(m.xls.n)}</b><span class="dl">Prévia com dados inventados · ${S.length} de ${m.xls.t} abas</span><button type="button" class="lbx xlx">Fechar</button></div><div class="xltabs" role="tablist"></div><div class="xlgrid"></div></div>`;
    draw();
    xv.querySelector('.xltabs').addEventListener('click', (e) => {
      const b = e.target.closest('[data-k]');
      if (b) {
        k = +b.dataset.k;
        draw();
      }
    });
    xv.querySelector('.xlx').addEventListener('click', xclose);
    xv.classList.add('on');
    document.body.style.overflow = 'hidden';
    xv.querySelector('.xlx').focus();
  };
  xv.addEventListener('click', (e) => {
    if (e.target === xv) xclose();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && xv.classList.contains('on')) xclose();
  });
  window.__xlsOpen = (x, from) => xls({ xls: x }, from);
  /* digitação dos campos */
  const type = async (el, txt) => {
    if (still || fast) {
      el.textContent = txt;
      return;
    }
    el.classList.add('typing');
    for (let k = 1; k <= txt.length; k += 2) {
      el.textContent = txt.slice(0, k);
      await wait(14);
    }
    el.textContent = txt;
    el.classList.remove('typing');
  };
  const compose = async (i) => {
    const m = MS[i];
    V.innerHTML = `<article class="wmmsg wmcomp" aria-label="Montando o rascunho ${i + 1} de ${MS.length}"><div class="wmhd"><span class="wmtag live">Montando o rascunho ${i + 1} de ${MS.length}</span><dl><div><dt>De</dt><dd>${esc(FROM)}</dd></div><div><dt>Para</dt><dd class="f-to"></dd></div><div><dt>Cc</dt><dd class="f-cc"></dd></div><div><dt>Assunto</dt><dd class="f-su"></dd></div></dl><div class="f-at"></div></div><div class="wmbody f-bd"></div><p class="wmsave" hidden></p></article>`;
    wm.dataset.view = 'read';
    const q = (s) => V.querySelector(s);
    await type(q('.f-to'), m.to.join(', '));
    await type(q('.f-cc'), m.cc.join(', '));
    await type(q('.f-su'), m.subj);
    const bd = q('.f-bd'),
      tmp = document.createElement('div');
    tmp.innerHTML = bodyHTML(m);
    for (const el of [...tmp.children]) {
      el.classList.add('wmfade');
      bd.appendChild(el);
      await wait(el.classList.contains('wmpgs') ? 260 : 170);
    }
    q('.f-at').innerHTML = attHTML(m);
    q('.f-at').classList.add('wmfade');
    await wait(320);
    const sv = q('.wmsave');
    sv.hidden = false;
    sv.textContent = 'Salvo em Rascunhos, ' + tm(i);
    await wait(380);
    drafts.unshift(i);
    sel = i;
    renderList();
    await wait(220);
  };
  go.addEventListener('click', async () => {
    if (busy) return;
    busy = true;
    fast = false;
    go.disabled = true;
    skip.hidden = still;
    hour = +$('#ms-h').value;
    drafts = [];
    sel = -1;
    folder = 'dr';
    renderList();
    V.innerHTML = '<p class="wmempty">A rotina está rodando…</p>';
    wm.dataset.view = 'list';
    resetPipe();
    res.innerHTML = '&nbsp;';
    const sc = +$('#ms-s').value,
      f = FAIL[sc],
      li = $$('li', pipe);
    for (let k = 0; k < li.length; k++) {
      li[k].className = 'run';
      if (k === 3) {
        for (let i = 0; i < MS.length; i++) await compose(i);
      } else await wait(600);
      if (f && k === f[0]) {
        li[k].className = 'err';
        li.slice(k + 1).forEach((l) => (l.className = 'skip'));
        break;
      }
      li[k].className = 'ok';
    }
    if (f) {
      res.textContent = f[1];
      V.innerHTML = '<p class="wmempty">Nenhum rascunho criado nesta execução.</p>';
      wm.dataset.view = 'list';
    } else {
      res.textContent = `Pronto: ${MS.length} rascunhos em Rascunhos, cada um com o PDF e o Excel anexados. Nada foi enviado: eu confiro cada um e envio.`;
      show(0);
      wm.dataset.view = matchMedia('(max-width:760px)').matches ? 'list' : 'read';
    }
    busy = false;
    go.disabled = false;
    skip.hidden = true;
    go.textContent = 'Simular de novo';
  });
  skip.addEventListener('click', () => {
    fast = true;
  });
  $('#ms-h').addEventListener('change', () => {
    if (busy) return;
    hour = +$('#ms-h').value;
    if (sel >= 0 && folder === 'dr' && drafts.includes(sel)) show(sel);
  });
  resetPipe();
  renderList();
}

/* v29: prévias das planilhas dos quatro relatórios do estoque */
document.addEventListener('click', (e) => {
  const b = e.target.closest('.rxb');
  if (!b || !window.__xlsOpen) return;
  const d = JSON.parse(document.getElementById('rx-data').textContent);
  window.__xlsOpen(d[+b.dataset.k], b);
});

/* mesa de avaliação */
const FAM = [
  ['Hatch compacto 1.0', 63, 11, 44, 9],
  ['SUV compacto', 67, 9, 52, 13],
  ['Sedã compacto', 58, 6, 71, 8],
  ['Picape compacta', 61, 4, 49, 5],
  ['SUV médio', 59, 3, 95, 6],
  ['Hatch premium', 56, 2, 130, 4],
  ['Sedã médio', 49, 5, 83, 7],
  ['Crossover', 54, 7, 62, 8],
  ['Picape média', 45, 2, 140, 5],
  ['Minivan', 31, 1, 210, 3],
  ['SUV grande', 28, 1, 180, 2],
  ['Utilitário leve', 26, 2, 165, 4],
  ['Hatch esportivo', 38, 2, 110, 3],
  ['Sedã grande', 33, 0, 240, 2],
];
const SIG = {
    p: ['Priorizar', '--ok'],
    o: ['Observar', '--series'],
    s: ['Segurar', '--crit'],
    x: ['Neutro', '--soft'],
  },
  ORD = 'posx';
const MS = [
  ['Nota mínima', 40, 80, 55, ''],
  ['Vendas mínimas em 90 dias', 0, 15, 4, ''],
  ['Cobertura máxima', 20, 120, 60, ' dias'],
];
const ms = $('#mesa-s');
ms.innerHTML = MS.map(
  (s, i) =>
    `<label for="ms${i}"><span>${s[0]}<output id="mo${i}">${s[3]}${s[4]}</output></span><input id="ms${i}" type="range" min="${s[1]}" max="${s[2]}" value="${s[3]}"></label>`
).join('');
let sortK = -1,
  sortD = 1;
const sig = (f, a, b, c) =>
  f[1] >= a && f[2] >= b && f[3] <= c ? 'p' : f[1] >= a && f[3] > c ? 'o' : f[1] < 40 && f[4] > 0 ? 's' : 'x';
const mesa = () => {
  const v = MS.map((s, i) => {
    const x = +$('#ms' + i).value;
    $('#mo' + i).textContent = x + s[4];
    return x;
  });
  let rows = FAM.map((f) => [...f, sig(f, ...v)]);
  rows.sort(
    sortK < 0
      ? (a, b) => ORD.indexOf(a[5]) - ORD.indexOf(b[5]) || b[1] - a[1]
      : (a, b) =>
          (typeof a[sortK] === 'string' ? a[sortK].localeCompare(b[sortK]) : a[sortK] - b[sortK]) * sortD
  );
  $('#mesa-c').innerHTML = Object.entries(SIG)
    .map(
      ([k, s]) =>
        `<div style="border-color:var(${s[1]})"><b>${rows.filter((r) => r[5] === k).length}</b><span>${s[0]}</span></div>`
    )
    .join('');
  $('#mesa-t tbody').innerHTML = rows
    .map(
      (r) =>
        `<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td class="n">${r[3]} dias</td><td class="n">${r[4]}</td><td><span class="chip ${r[5]}">${SIG[r[5]][0]}</span></td></tr>`
    )
    .join('');
  $$('#mesa-t th button').forEach((b) => {
    if (+b.dataset.k === sortK) b.dataset.sort = sortD > 0 ? '↑' : '↓';
    else delete b.dataset.sort;
    b.closest('th').setAttribute(
      'aria-sort',
      +b.dataset.k === sortK ? (sortD > 0 ? 'ascending' : 'descending') : 'none'
    );
  });
};
ms.addEventListener('input', mesa);
$$('#mesa-t th button').forEach((b) =>
  b.addEventListener('click', () => {
    const k = +b.dataset.k;
    if (sortK === k) sortD = -sortD;
    else {
      sortK = k;
      sortD = k === 0 ? 1 : -1;
    }
    mesa();
  })
);
mesa();

/* resumo semanal: o HTML real gerado com dados fictícios */
let RESHTML = null;
const resHtml = () =>
  RESHTML || (RESHTML = $('#res-src').textContent.replace(/<!SCRIPTEND!/g, '</' + 'script'));
const resLoad = (f) => {
  if (f && !f.dataset.on) {
    f.dataset.on = '1';
    f.srcdoc = resHtml();
  }
};
document.addEventListener('route', (e) => {
  if (e.detail === 'p/rel_gestao') resLoad($('#res-if'));
});
if (location.hash.replace(/^#\/?/, '') === 'p/rel_gestao') resLoad($('#res-if'));
/* v28: o resumo semanal em foco, com zoom, rolagem, baixar e fechar */
{
  const fo = $('#res-fo');
  if (fo) {
    const lb = document.createElement('div');
    lb.className = 'pdflb rflb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'resumo_semanal.html em foco');
    lb.innerHTML =
      '<div class="lbbar"><div class="lbinfo"><b>resumo_semanal.html</b><span>Role para ver tudo. Dados fictícios.</span></div><div class="lbzm" role="group" aria-label="Zoom"><button type="button" class="zo" aria-label="Diminuir o zoom">&#8722;</button><button type="button" class="zr" aria-label="Voltar ao tamanho original">100%</button><button type="button" class="zi" aria-label="Aumentar o zoom">+</button></div><a class="lbdl" href="relatorios/resumo_semanal.html" download="resumo_semanal.html">Baixar</a><button type="button" class="lbx">Fechar</button></div><div class="rfbody"><iframe title="Resumo semanal em foco, com dados fictícios"></iframe></div>';
    document.body.appendChild(lb);
    const fr = lb.querySelector('iframe'),
      zr = lb.querySelector('.zr'),
      zo = lb.querySelector('.zo'),
      zi = lb.querySelector('.zi'),
      ST = [0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
    let k = 4;
    const zset = (i) => {
      k = Math.max(0, Math.min(ST.length - 1, i));
      zr.textContent = Math.round(ST[k] * 100) + '%';
      zo.disabled = k === 0;
      zi.disabled = k === ST.length - 1;
      try {
        fr.contentDocument.documentElement.style.zoom = ST[k];
      } catch (e) {}
    };
    fr.addEventListener('load', () => {
      zset(k);
      try {
        fr.contentDocument.addEventListener('keydown', key);
      } catch (e) {}
    });
    const close = () => {
      lb.classList.remove('on');
      document.body.style.overflow = '';
      fr.removeAttribute('srcdoc');
      fo.focus();
    };
    const key = (e) => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if ((e.key === '+' || e.key === '=') && !e.target.closest?.('input,select,textarea')) {
        e.preventDefault();
        zset(k + 1);
      } else if (e.key === '-' && !e.target.closest?.('input,select,textarea')) {
        e.preventDefault();
        zset(k - 1);
      }
    };
    fo.addEventListener('click', () => {
      k = 4;
      fr.srcdoc = resHtml();
      lb.classList.add('on');
      document.body.style.overflow = 'hidden';
      zset(k);
      requestAnimationFrame(() => lb.querySelector('.lbx').focus());
    });
    lb.querySelector('.lbx').addEventListener('click', close);
    zi.addEventListener('click', () => zset(k + 1));
    zo.addEventListener('click', () => zset(k - 1));
    zr.addEventListener('click', () => zset(4));
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.classList.contains('rfbody')) close();
    });
    document.addEventListener('keydown', key);
    lb.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = [...lb.querySelectorAll('button:not([disabled]),a,iframe')];
      const a = f[0],
        z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    });
  }
}

/* app de cadastros */
const LOG = [
  ['Campanha 1 de 4: evento criado'],
  ['Time montado com 5 vendedores'],
  ['1 vendedor já cadastrado, pulado', 'w'],
  ['64 leads importados'],
  ['Campanha 2 de 4: evento, time de 7 e 38 leads'],
  ['Campanha 3 de 4: evento, time de 6 e 51 leads'],
  ['3 leads sem e-mail, pulados', 'w'],
  ['Campanha 4 de 4: evento, time de 4 e 29 leads'],
];
let appBusy = false;
$('#app-go') &&
  $('#app-go').addEventListener('click', async () => {
    if (appBusy) return;
    appBusy = true;
    const b = $('#app-go'),
      lg = $('#app-log'),
      pb = $('#app-pb'),
      st = $('#app-st');
    b.disabled = true;
    lg.innerHTML = '';
    pb.style.width = '0';
    st.textContent = 'Importando…';
    for (let k = 0; k < LOG.length; k++) {
      await new Promise((r) => setTimeout(r, still ? 0 : 420));
      const li = document.createElement('li');
      li.textContent = LOG[k][0];
      if (LOG[k][1]) li.className = 'w';
      lg.appendChild(li);
      pb.style.width = ((k + 1) / LOG.length) * 100 + '%';
    }
    st.textContent =
      'Pronto: 4 campanhas, 22 vendedores e 182 leads (números fictícios), sem nenhum clique à mão.';
    b.disabled = false;
    b.textContent = 'Rodar de novo';
    appBusy = false;
  });
/* caso do começo ao fim */
const PR = [
  ['Praça A', 62, 21],
  ['Praça B', 48, 13],
  ['Praça C', 55, 9],
  ['Praça D', 41, 15],
  ['Praça E', 37, 6],
].map((r) => [...r, (r[2] / r[1]) * 100]);
const tot = PR.reduce((a, r) => a + r[1], 0);
let lim = 25;
const hb = () =>
  `<label class="inl" for="cs-l">Limite <output id="cs-o">${lim}%</output></label> <input id="cs-l" type="range" min="10" max="45" value="${lim}" style="width:180px"><div class="hb" style="margin-top:14px">${[
    ...PR,
  ]
    .sort((a, b) => b[3] - a[3])
    .map(
      (r) =>
        `<div><span>${r[0]}</span><i data-v="${r[3]}" style="width:${(r[3] / 45) * 100}%"></i><span class="n">${fmt(r[3], 1)}%</span></div>`
    )
    .join('')}</div><p class="dl" style="margin-top:12px" id="cs-h"></p>`;
const upLim = () => {
  $('#cs-o').textContent = lim + '%';
  $$('.hb i').forEach((i) => i.classList.toggle('hot', +i.dataset.v > lim));
  $('#cs-h').textContent = `${PR.filter((r) => r[3] > lim).length} de 5 praças acima do limite de ${lim}%.`;
};
const CS = [
  [
    'A pergunta vira uma consulta no BigQuery sobre a posição de ontem do estoque: quantos carros cada praça tem e quantos passaram de 60 dias.',
    () => $('#cs-sql').innerHTML,
  ],
  [
    'Antes de qualquer gráfico, o resultado é conferido com a fonte. Se algum teste falha, o relatório não sai.',
    () =>
      `<ul class="checks">${[
        ['Posição é de ontem', '13/12'],
        ['Total de carros bate com o dashboard', `${fmt(tot)} = ${fmt(tot)}`],
        ['Todas as praças têm dado', '5 de 5'],
        ['Nenhum carro contado duas vezes', '0 duplicados'],
      ]
        .map((c) => `<li><b>✓</b><span>${c[0]}</span><span>${c[1]}</span></li>`)
        .join('')}</ul>`,
  ],
  [
    'O resultado vira uma tabela que qualquer gestor lê, ordenada de quem está pior para quem está melhor.',
    () =>
      `<div class="scroll"><table class="tbl"><thead><tr><th>Praça</th><th class="n">Carros</th><th class="n">Há mais de 60 dias</th><th class="n">%</th></tr></thead><tbody>${[
        ...PR,
      ]
        .sort((a, b) => b[3] - a[3])
        .map(
          (r) =>
            `<tr><td>${r[0]}</td><td class="n">${r[1]}</td><td class="n">${r[2]}</td><td class="n">${fmt(r[3], 1)}%</td></tr>`
        )
        .join(
          ''
        )}<tr><td><b>Total</b></td><td class="n"><b>${fmt(tot)}</b></td><td class="n"><b>${PR.reduce((a, r) => a + r[2], 0)}</b></td><td class="n"><b>${fmt((PR.reduce((a, r) => a + r[2], 0) / tot) * 100, 1)}%</b></td></tr></tbody></table></div>`,
  ],
  ['O gráfico destaca só o que passa do limite. Mova o limite e veja quais praças entram no alerta.', hb],
  [
    'Na segunda de manhã, cada gestor recebe só a parte dele, com o número que importa na primeira linha. Clique nos anexos para abrir.',
    () => {
      const d = PR[3],
        acima = d[3] > lim,
        dif = Math.abs(d[3] - lim),
        rank = [...PR].sort((a, b) => b[3] - a[3]).findIndex((r) => r === d) + 1,
        nAc = PR.filter((r) => r[3] > lim).length,
        pt = dif >= 2 ? 'pontos' : 'ponto';
      const linha = acima
        ? `Na Praça D, <b>${d[2]} dos ${d[1]} carros (${fmt(d[3], 1)}%) estão há mais de 60 dias</b>, ${fmt(dif, 1)} ${pt} acima do limite de ${lim}%.`
        : `Na Praça D, ${d[2]} dos ${d[1]} carros (${fmt(d[3], 1)}%) estão há mais de 60 dias, ${fmt(dif, 1)} ${pt} abaixo do limite de ${lim}%.`;
      const pos = nAc
        ? acima
          ? nAc === 1
            ? ', e é a única acima do limite'
            : `, e uma das ${nAc} acima do limite`
          : ''
        : '';
      return `<div class="cmail"><div class="cmbar"><span>Enviados</span><span>seg., 14/12, 07:00</span></div><div class="cmin"><div class="wmhd"><span class="wmtag">Enviado</span><h3>Estoque e Giro - Marina - 14/12/2026</h3><dl><div><dt>De</dt><dd>Guilherme Ferreira &lt;guilherme@exemplo.com.br&gt;</dd></div><div><dt>Para</dt><dd>marina.costa@exemplo.com.br</dd></div><div><dt>Cc</dt><dd>diretoria.pracad@exemplo.com.br, planejamento@exemplo.com.br</dd></div></dl><div class="wmatts"><button type="button" class="wmatt" data-ca="pdf"><span class="wmic pdf" aria-hidden="true">PDF</span><span><b>Estoque e Giro - Marina - 14-12-2026.pdf</b><small>2 páginas · abrir</small></span></button><button type="button" class="wmatt" data-ca="xls"><span class="wmic xls" aria-hidden="true">XLS</span><span><b>Estoque e Giro - Marina - 14-12-2026.xlsx</b><small>2 abas · abrir</small></span></button></div></div><div class="wmbody"><p>Bom dia, Marina,</p><p>Segue o relatório de estoque e giro da Praça D, com a posição de domingo, 13/12.</p><p>${linha}</p><p><b>Para olhar primeiro:</b></p><ul><li>A Loja 14 concentra 9 desses ${d[2]} carros.</li><li>A Praça D é a ${rank}ª de 5 praças em carros acima de 60 dias${pos}.</li><li>A lista por placa, com os dias de cada carro, está no Excel anexo.</li></ul><p>Qualquer dúvida, estou à disposição.</p><p class="wmsig"><b>Guilherme Ferreira</b><br>Planejamento Comercial</p></div><p class="cmfict">E-mail, nomes, endereços e números inventados.</p></div></div>`;
    },
  ],
];
/* a planilha do e-mail do caso: as praças da etapa 3 e os 15 carros da Praça D, inventados */
const CXL = (() => {
  const lj = [
    'Loja 14',
    'Loja 14',
    'Loja 11',
    'Loja 14',
    'Loja 17',
    'Loja 14',
    'Loja 11',
    'Loja 14',
    'Loja 14',
    'Loja 11',
    'Loja 14',
    'Loja 17',
    'Loja 14',
    'Loja 11',
    'Loja 14',
  ];
  const md = [
    'Hatch compacto 1.0',
    'SUV compacto 1.3',
    'Sedã médio 2.0',
    'Picape média 2.8',
    'Hatch médio 1.6',
    'SUV médio 2.0',
    'Sedã compacto 1.6',
    'Hatch compacto 1.0',
    'SUV compacto 1.0',
    'Picape compacta 1.4',
    'Hatch médio 1.4',
    'Sedã médio 1.8',
    'SUV compacto 1.6',
    'Hatch compacto 1.2',
    'Minivan 1.8',
  ];
  const dias = [148, 131, 124, 117, 109, 102, 96, 91, 87, 82, 78, 73, 69, 66, 62];
  const pl = [
    'QXA-3F21',
    'RTB-8C47',
    'PZK-1D05',
    'SFE-6A92',
    'QRM-4B38',
    'TBN-7E14',
    'RKV-2C69',
    'SDA-9F33',
    'QWE-5A71',
    'PLR-8D26',
    'TMC-3B57',
    'RZA-6E40',
    'QNB-1F88',
    'SKD-4C12',
    'PTV-7A63',
  ];
  return {
    n: 'Estoque e Giro - Marina - 14-12-2026.xlsx',
    t: 2,
    s: [
      {
        n: 'Por praça',
        h: ['Praça', 'Carros', 'Há mais de 60 dias', '%'],
        num: [1, 2, 3],
        r: [...PR]
          .sort((a, b) => b[3] - a[3])
          .map((r) => [r[0], String(r[1]), String(r[2]), fmt(r[3], 1) + '%']),
        more: 0,
      },
      {
        n: 'Lista por placa · Praça D',
        h: ['Placa', 'Modelo', 'Loja', 'Dias no estoque'],
        num: [3],
        r: dias.map((x, k) => [pl[k], md[k], lj[k], String(x)]),
        more: 0,
      },
    ],
  };
})();
const st = $$('.steps button'),
  cn = $('#cs-n'),
  cb = $('#cs-b'),
  caso = $('#caso');
let cur = 0;
cb.addEventListener('click', (e) => {
  const a = e.target.closest('[data-ca]');
  if (!a) return;
  stopAuto();
  if (a.dataset.ca === 'pdf') window.__pdfOpen && window.__pdfOpen('Estoque e giro', 0, a, 'Estoque e Giro');
  else window.__xlsOpen && window.__xlsOpen(CXL, a);
});
const go = (i) => {
  cur = Math.max(0, Math.min(CS.length - 1, i));
  st.forEach((t, j) => {
    t.setAttribute('aria-selected', j === cur);
    t.tabIndex = j === cur ? 0 : -1;
  });
  cn.textContent = CS[cur][0];
  cb.innerHTML = CS[cur][1]();
  $('#cs-p').disabled = cur === 0;
  $('#cs-x').disabled = cur === CS.length - 1;
  const l = $('#cs-l');
  if (l) {
    upLim();
    l.addEventListener('input', () => {
      lim = +l.value;
      upLim();
      stopAuto();
    });
  }
};
/* as abas passam sozinhas a cada 5 segundos até alguém clicar numa aba, em Voltar ou em Avançar */
const csA = { on: !still, acc: 0, last: 0, vis: false, raf: 0 };
const csBar = () =>
  st.forEach((t, j) => t.style.setProperty('--p', csA.on && j === cur ? Math.min(1, csA.acc / 5000) : 0));
function stopAuto() {
  if (!csA.on) return;
  csA.on = false;
  caso.classList.remove('auto');
  cancelAnimationFrame(csA.raf);
  csBar();
}
const csFrame = (t) => {
  if (!csA.on) return;
  if (csA.last && csA.vis && !document.hidden) csA.acc += Math.min(t - csA.last, 100);
  csA.last = t;
  if (csA.acc >= 5000) {
    csA.acc = 0;
    go((cur + 1) % CS.length);
  }
  csBar();
  csA.raf = requestAnimationFrame(csFrame);
};
if (csA.on) {
  caso.classList.add('auto');
  csA.raf = requestAnimationFrame(csFrame);
  if ('IntersectionObserver' in window)
    new IntersectionObserver((es) => es.forEach((e) => (csA.vis = e.isIntersecting)), {
      threshold: 0.35,
    }).observe(caso);
  else csA.vis = true;
}
st.forEach((t, i) => {
  t.addEventListener('click', () => {
    stopAuto();
    go(i);
  });
  t.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (d) {
      e.preventDefault();
      stopAuto();
      go(cur + d);
      st[cur].focus();
    }
  });
});
$('#cs-p').addEventListener('click', () => {
  stopAuto();
  go(cur - 1);
});
$('#cs-x').addEventListener('click', () => {
  stopAuto();
  go(cur + 1);
});
go(0);
/* carrossel dos destaques */
{
  const car = $('#car');
  if (car) {
    const tr = $('#car-tr'),
      all = $$('.card', tr),
      real = all.filter((c) => !c.dataset.clone),
      n = real.length,
      dots = $('#car-d'),
      pl = $('#car-pl');
    let i = 0,
      vis = 3,
      step = 0,
      timer = null,
      paused = false,
      hover = false,
      focus = false,
      inView = true,
      home = true,
      busy = false;
    dots.innerHTML = real
      .map(
        (c, k) =>
          `<button type="button" aria-label="${c.querySelector('h3').textContent}" data-k="${k}"></button>`
      )
      .join('');
    const measure = () => {
      const w = car.clientWidth;
      vis = w >= 960 ? 3 : w >= 620 ? 2 : 1;
      car.style.setProperty('--vis', vis);
      step = all[0].getBoundingClientRect().width + parseFloat(getComputedStyle(tr).columnGap || 16);
      place(false);
    };
    const place = (anim) => {
      tr.style.transition = anim && !still ? '' : 'none';
      tr.style.transform = `translateX(${-i * step}px)`;
      all.forEach((c, k) => {
        const on = k >= i && k < i + vis;
        if (!c.dataset.clone) {
          c.toggleAttribute('inert', !on);
          c.setAttribute('aria-hidden', String(!on));
        }
      });
      $$('button', dots).forEach((d, k) => d.setAttribute('aria-current', String(k === i % n)));
      if (!anim) void tr.offsetWidth;
      tr.style.transition = '';
    };
    const open = () => real.some((c) => !$('.more-box', c).hidden);
    const go = (k, anim = true) => {
      if (busy) return;
      if (k < 0) {
        i = n;
        place(false);
        k = n - 1;
      }
      i = k;
      busy = anim && !still;
      place(anim);
      if (!busy && i >= n) {
        i = 0;
        place(false);
      }
      if (busy)
        setTimeout(() => {
          if (busy) {
            busy = false;
            if (i >= n) {
              i -= n;
              place(false);
            }
          }
        }, 800);
    };
    tr.addEventListener('transitionend', (e) => {
      if (e.target !== tr) return;
      busy = false;
      if (i >= n) {
        i = i - n;
        place(false);
      }
    });
    const tick = () => {
      if (paused || hover || focus || !inView || !home || document.hidden || open()) return;
      go(i + 1);
    };
    const startT = () => {
      clearInterval(timer);
      if (!still && !paused) timer = setInterval(tick, 5000);
    };
    $('#car-x').addEventListener('click', () => {
      go(i + 1);
      startT();
    });
    $('#car-p').addEventListener('click', () => {
      go(i - 1);
      startT();
    });
    dots.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) {
        go(+b.dataset.k);
        startT();
      }
    });
    pl.addEventListener('click', () => {
      paused = !paused;
      pl.setAttribute('aria-pressed', String(paused));
      pl.textContent = paused ? 'Continuar' : 'Pausar';
      startT();
    });
    if (still) {
      paused = true;
      pl.hidden = true;
    }
    car.addEventListener('pointerenter', () => (hover = true));
    car.addEventListener('pointerleave', () => (hover = false));
    car.addEventListener('focusin', () => (focus = true));
    car.addEventListener('focusout', (e) => {
      if (!car.contains(e.relatedTarget)) focus = false;
    });
    let sx = null;
    tr.addEventListener(
      'touchstart',
      (e) => {
        sx = e.touches[0].clientX;
      },
      { passive: true }
    );
    tr.addEventListener('touchend', (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) {
        go(i + (dx < 0 ? 1 : -1));
        startT();
      }
    });
    if ('IntersectionObserver' in window)
      new IntersectionObserver((es) => es.forEach((e) => (inView = e.isIntersecting))).observe(car);
    document.addEventListener('route', (e) => {
      home = e.detail === '';
    });
    real.forEach((c) => {
      const b = $('.card-act .ghost', c),
        m = $('.more-box', c);
      b.addEventListener('click', () => {
        const o = m.hidden;
        m.hidden = !o;
        b.setAttribute('aria-expanded', String(o));
        b.textContent = o ? 'Ver menos' : 'Ver mais';
        c.classList.toggle('open', o);
      });
    });
    onSize(car, measure);
    measure();
    startT();
  }
}

/* dashboards ao vivo */
{
  let SPEC = null,
    cur = null,
    curHost = null,
    io = null,
    hostVis = false;
  const spec = () => SPEC || (SPEC = JSON.parse($('#pb-spec').textContent));
  const visibleHost = (route) => {
    const el = routes.find((r) => r.dataset.route === route);
    if (!el) return null;
    return $$('.pbhost', el).find((h) => !h.closest('[hidden]')) || null;
  };
  const unmount = () => {
    if (cur) {
      cur.destroy();
      cur = null;
    }
    if (curHost) {
      curHost.innerHTML = '<p class="pbload">Carregando o dashboard…</p>';
      curHost = null;
    }
    if (io) {
      io.disconnect();
      io = null;
    }
  };
  const mount = (h) => {
    if (!h || h === curHost) return;
    unmount();
    curHost = h;
    h.innerHTML = '';
    const touch = () => {
      h.dataset.touched = '1';
    };
    ['pointerdown', 'keydown', 'wheel'].forEach((ev) => h.addEventListener(ev, touch, { passive: true }));
    try {
      cur = PBIX.Report(h, h.dataset.rep, spec()[h.dataset.rep], {
        tour: !still,
        minScale: h.classList.contains('full') ? 0.5 : 0.42,
      });
    } catch (e) {
      h.innerHTML = '<p class="pbload">Não deu para abrir o dashboard neste navegador.</p>';
      cur = null;
      return;
    }
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((es) =>
        es.forEach((e) => {
          hostVis = e.isIntersecting;
          if (!cur) return;
          if (!hostVis) cur.stopTour();
          else if (!h.dataset.touched && !still && !cur.state.tour) cur.startTour();
        })
      );
      io.observe(h);
    }
  };
  let route = '';
  const sync = () => {
    const h = visibleHost(route);
    if (h)
      setTimeout(() => {
        if (visibleHost(route) === h) mount(h);
      }, 60);
    else unmount();
  };
  document.addEventListener('route', (e) => {
    route = e.detail;
    document.documentElement.classList.toggle('on-painel', route.startsWith('painel/'));
    sync();
  });
  document.addEventListener('tabchange', sync);
  route = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  if (routes.some((r) => r.dataset.route === route)) sync();
}
/* robô do Vitória (v28: post de microblog numa timeline) */
{
  const go = $('#bot-go');
  if (go) {
    const tl = $('#bot-t'),
      esc = (s) =>
        String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    let last = null,
      runs = 0,
      clock = new Date(2026, 9, 5, 9, 0),
      posts = [];
    let st = { pos: 15, jg: 26, v: 8, e: 7, d: 11, sg: -9, reb: 18.4, sul: 21.7, lib: 0.6 };
    const pts = (s) => s.v * 3 + s.e,
      ren = (s) => ((pts(s) / (s.jg * 3)) * 100).toFixed(2) + '%',
      p2 = (v) => v.toFixed(2) + '%';
    const dd = (n) => String(n).padStart(2, '0'),
      dia = (t) => `${dd(t.getDate())}/${dd(t.getMonth() + 1)}/${String(t.getFullYear()).slice(2)}`;
    const texto = (s, t) =>
      [
        'VITORIA 🔴⚫',
        `📅 ${dia(t)}`,
        `\n📊 Serie A\nPosicao: ${s.pos}º\nPnts: ${pts(s)}\nJogos: ${s.jg}/38\n🎯 V: ${s.v} | E: ${s.e} | D: ${s.d}\nSG: ${s.sg}\nRendimento: ${ren(s)}`,
        `⬇🛑 Risco de Rebaixamento\n(%): ${p2(s.reb)}`,
        `🏆 Classificação Sula\n(%): ${p2(s.sul)}`,
        `🏆 Classificação Libertadores\n(%): ${p2(s.lib)}`,
        '\nFonte: UFMG',
      ].join('\n');
    const rel = (t) => {
      const m = Math.round((clock - t) / 6e4);
      return m < 60 ? 'agora' : m < 1440 ? Math.floor(m / 60) + ' h' : Math.floor(m / 1440) + ' d';
    };
    const kfmt = (n) => (n < 1000 ? String(n) : fmt(n / 1000, 1) + ' mil');
    const IC = {
      r: '<path d="M4 5h16v11H10l-6 4z"/>',
      p: '<path d="M5 11V8h13M15 5l3 3-3 3M19 13v3H6M9 19l-3-3 3-3"/>',
      l: '<path d="M12 20s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.7 12 20 12 20z"/>',
      v: '<path d="M5 20v-7M10 20V6M15 20v-9M20 20v-4"/>',
    };
    const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
    const card = (
      p,
      i
    ) => `<article class="mbp${i === 0 && p.fresh ? ' mbnew' : ''}" data-i="${i}"><div class="mbav" aria-hidden="true">RV</div><div class="mbb">
<div class="mbh"><b>Robô do Vitória</b><span>@robo.vitoria</span><span aria-hidden="true">·</span><time title="${dia(p.t)} às ${dd(p.t.getHours())}h">${rel(p.t)}</time></div>
<p class="mbx">${esc(p.txt)}</p>
<div class="mba"><span title="Respostas">${svg('r')}<i data-k="r">${kfmt(p.c.r)}</i></span><span title="Reposts">${svg('p')}<i data-k="p">${kfmt(p.c.p)}</i></span><button type="button" class="mblk${p.liked ? ' on' : ''}" aria-pressed="${p.liked}" aria-label="Curtir">${svg('l')}<i data-k="l">${kfmt(p.c.l + (p.liked ? 1 : 0))}</i></button><span title="Visualizações">${svg('v')}<i data-k="v">${kfmt(p.c.v)}</i></span></div></div></article>`;
    const draw = () => {
      tl.innerHTML = posts.map(card).join('');
    };
    tl.addEventListener('click', (e) => {
      const b = e.target.closest('.mblk');
      if (!b) return;
      const p = posts[+b.closest('.mbp').dataset.i];
      p.liked = !p.liked;
      p.fresh = false;
      b.classList.toggle('on', p.liked);
      b.setAttribute('aria-pressed', String(p.liked));
      b.querySelector('i').textContent = kfmt(p.c.l + (p.liked ? 1 : 0));
    });
    const grow = (p) => {
      if (still) return;
      const t0 = performance.now(),
        dur = 1400,
        fim = { ...p.c };
      p.c = { r: 0, p: 0, l: 0, v: 0 };
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur),
          e = 1 - Math.pow(1 - k, 3);
        for (const n in fim) p.c[n] = Math.round(fim[n] * e);
        const a = tl.querySelector('.mbp[data-i="0"]');
        if (a && posts[0] === p)
          a.querySelectorAll('.mba i').forEach((x) => {
            const n = x.dataset.k;
            x.textContent = kfmt(p.c[n] + (n === 'l' && p.liked ? 1 : 0));
          });
        if (k < 1 && posts[0] === p) requestAnimationFrame(step);
        else p.c = fim;
      };
      requestAnimationFrame(step);
    };
    const log = (t, c) => {
      const li = document.createElement('li');
      li.textContent = t;
      if (c) li.className = c;
      $('#bot-log').prepend(li);
      while ($('#bot-log').children.length > 5) $('#bot-log').lastChild.remove();
    };
    const rodada = (s) => {
      const n = { ...s },
        r = Math.random();
      if (n.jg < 38) {
        n.jg++;
        if (r < 0.38) {
          n.v++;
          n.sg += 1 + Math.floor(Math.random() * 2);
        } else if (r < 0.68) n.e++;
        else {
          n.d++;
          n.sg -= 1 + Math.floor(Math.random() * 2);
        }
      }
      const w = r < 0.38 ? -1 : r < 0.68 ? 0 : 1;
      n.pos = Math.max(8, Math.min(19, n.pos + w * Math.round(Math.random() * 2)));
      n.reb = Math.min(95, Math.max(0.5, n.reb + w * (2 + Math.random() * 5) + (Math.random() - 0.5) * 2));
      n.sul = Math.min(90, Math.max(1, n.sul - w * (2 + Math.random() * 4) + (Math.random() - 0.5) * 2));
      n.lib = Math.max(0, n.lib - w * Math.random() * 0.6);
      return n;
    };
    go.addEventListener('click', async () => {
      go.disabled = true;
      runs++;
      if (runs > 1) clock = new Date(clock.getTime() + (clock.getHours() === 9 ? 13 : 11) * 36e5);
      const ch = $('#bot-ch').checked || !last,
        hora = `${dd(clock.getHours())}h de ${dia(clock).slice(0, 5)}`;
      log(`Execução ${runs} (${hora}): lendo a tabela e as probabilidades…`);
      await new Promise((r) => setTimeout(r, still ? 0 : 500));
      if (!ch) {
        log('Nada mudou desde o último post. Nada publicado.', 'w');
        if (posts.length) {
          posts.forEach((p) => (p.fresh = false));
          draw();
        }
      } else {
        st = last ? rodada(st) : st;
        last = st;
        posts.forEach((p) => {
          p.fresh = false;
          p.c.v += Math.round(p.c.v * 0.15);
        });
        const v = 1500 + Math.floor(Math.random() * 4000),
          p = {
            t: new Date(clock),
            txt: texto(st, clock),
            fresh: true,
            liked: false,
            c: {
              v,
              l: Math.round(v * (0.02 + Math.random() * 0.03)),
              p: Math.round(v * (0.003 + Math.random() * 0.004)),
              r: Math.round(v * (0.002 + Math.random() * 0.004)),
            },
          };
        posts.unshift(p);
        posts = posts.slice(0, 4);
        draw();
        grow(p);
        log('Mudou: post publicado no topo e guardado como último.');
      }
      $('#bot-ch').checked = false;
      go.disabled = false;
      go.textContent = 'Rodar de novo';
    });
  }
}
/* v29: app que busca as imagens das ofertas */
{
  const go = $('#ia-go');
  if (go) {
    const F = [
      [
        'promo_GERAL_CRM.xlsx',
        [
          ['ARROZ TIPO 1 5KG', 0],
          ['FEIJAO CARIOCA 1KG', 1],
          ['CAFE TORRADO 500G', 0],
          ['QUEIJO MUSSARELA KG', 2],
          ['DETERGENTE LIQUIDO 500ML', 0],
          ['BISCOITO RECHEADO 130G', 0],
        ],
      ],
      [
        'promo_PREMIUM_CRM.xlsx',
        [
          ['AZEITE EXTRA VIRGEM 500ML', 0],
          ['VINHO TINTO 750ML', 0],
          ['CHOCOLATE 70% 100G', 1],
          ['SALMAO FILE KG', 2],
        ],
      ],
      [
        'promo_GERAL_PREMIUM_CRM.xlsx',
        [
          ['LEITE INTEGRAL 1L', 0],
          ['PAPEL HIGIENICO 12UN', 0],
          ['REFRIGERANTE 2L', 0],
          ['SABAO EM PO 1,6KG', 1],
          ['IOGURTE MORANGO 170G', 0],
        ],
      ],
    ];
    const DIR = 'C:\\Ofertas\\semana_14\\';
    const slug = (s) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[^a-z0-9 ]/g, '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .join('-');
    const hue = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
    let rows = [],
      fi = 0,
      ri = 0,
      run = false,
      paused = false,
      stop = false,
      ok = 0,
      fail = [],
      timer = null;
    const tb = $('#ia-t'),
      lg = $('#ia-log'),
      pa = $('#ia-pa'),
      es = $('#ia-esc');
    const pad = (n) => String(n).padStart(2, '0');
    let clk = new Date(2025, 8, 9, 9, 41, 2);
    const log = (t) => {
      const d = document.createElement('div');
      d.textContent = `${pad(clk.getHours())}:${pad(clk.getMinutes())}:${pad(clk.getSeconds())} - ${t}`;
      lg.appendChild(d);
      lg.scrollTop = lg.scrollHeight;
    };
    const tick = (s) => {
      clk = new Date(clk.getTime() + s * 1000);
    };
    const fresh = () =>
      F.map(([n, r]) =>
        r.map(([p, k]) => ({
          p,
          k,
          u: k === 1 ? `https://img.exemplo.com.br/${slug(p)}.jpg` : '',
          st: k === 1 ? 'old' : '',
        }))
      );
    const cell = (r) =>
      r.st === 'fail'
        ? '<span class="iafail">Link de miniatura, ficou para conferir</span>'
        : r.u
          ? `<span class="iaurl"><i style="--h:${hue(r.p)}" aria-hidden="true">${r.p[0]}</i><span>${r.u}</span></span>`
          : r.st === 'now'
            ? '<span class="iabusy">buscando…</span>'
            : '<span class="iaempty">vazio</span>';
    const draw = () => {
      $('#ia-fn').textContent = F[fi][0];
      tb.innerHTML = rows[fi]
        .map(
          (r, i) =>
            `<tr class="${r.st === 'now' ? 'on' : ''}"><td class="n">${i + 1}</td><td>${r.p}</td><td>${cell(r)}</td></tr>`
        )
        .join('');
    };
    const prog = () => {
      const n = rows[fi].length,
        c = Math.min(ri, n);
      $('#ia-cur').textContent = `Arquivo atual: ${F[fi][0]} (${n} linhas, ${n - c} faltando)`;
      $('#ia-pg').textContent = `Progresso: ${(n ? (c / n) * 100 : 0).toFixed(1)}% (${c}/${n})`;
    };
    const files = () => {
      $('#ia-f').innerHTML = F.map(
        (f, i) => `<li class="${run && i === fi ? 'on' : ''}">${DIR}${f[0]}</li>`
      ).join('');
    };
    const end = (msg) => {
      run = false;
      clearTimeout(timer);
      go.disabled = false;
      pa.disabled = true;
      es.disabled = true;
      pa.textContent = 'Pausar';
      paused = false;
      rows.forEach((r) =>
        r.forEach((x) => {
          if (x.st === 'now') x.st = '';
        })
      );
      draw();
      files();
      $('#ia-r').innerHTML =
        msg +
        (fail.length ? ` Ficaram para conferir: ${fail.map((f) => '<b>' + f + '</b>').join(', ')}.` : '');
    };
    const step = () => {
      if (!run) return;
      if (paused) {
        timer = setTimeout(step, 150);
        return;
      }
      if (stop) {
        log('Processo interrompido pelo usuário.');
        end(`Parado no meio. ${ok} links preenchidos; ao rodar de novo, as linhas com link são puladas.`);
        return;
      }
      const R = rows[fi];
      if (ri >= R.length) {
        log(`Planilha atualizada e salva como '${DIR}com_imagens\\${F[fi][0]}'`);
        log(`Resumo do processo salvo em '${F[fi][0].replace('.xlsx', '')}_summary.txt'`);
        if (fi < F.length - 1) {
          fi++;
          ri = 0;
          files();
          draw();
          prog();
          tick(2);
          log(`Buscando imagens para: ${F[fi][0]}`);
          timer = setTimeout(step, still ? 0 : 500);
          return;
        }
        log('Busca de imagens concluída!');
        end(`Pronto: ${ok} links preenchidos nas 3 planilhas, e as que já tinham link foram puladas.`);
        return;
      }
      const r = R[ri];
      if (r.u) {
        tick(1);
        log(`Linha ${ri + 1} já tem URL. Pulando...`);
        ri++;
        prog();
        timer = setTimeout(step, still ? 0 : 220);
        return;
      }
      r.st = 'now';
      draw();
      tick(3);
      log(`Processando linha ${ri + 1}/${R.length} - Produto: ${r.p}`);
      ri++;
      prog();
      timer = setTimeout(
        () => {
          if (!run) return;
          const w = () => {
            if (paused) {
              timer = setTimeout(w, 150);
              return;
            }
            tick(5);
            if (r.k === 2) {
              r.st = 'fail';
              fail.push(r.p);
              log('Link inválido (miniatura do Google).');
            } else {
              r.u = `https://img.exemplo.com.br/${slug(r.p)}.jpg`;
              r.st = '';
              ok++;
              log(`Link capturado: ${r.u.slice(0, 30)}...`);
            }
            draw();
            timer = setTimeout(step, still ? 0 : 420);
          };
          w();
        },
        still ? 0 : 650
      );
    };
    const reset = () => {
      clearTimeout(timer);
      run = false;
      rows = fresh();
      fi = 0;
      ri = 0;
      ok = 0;
      fail = [];
      stop = false;
      paused = false;
      clk = new Date(2025, 8, 9, 9, 41, 2);
      lg.innerHTML = '';
      go.disabled = false;
      pa.disabled = true;
      es.disabled = true;
      pa.textContent = 'Pausar';
      $('#ia-r').textContent = '';
      $('#ia-cur').textContent = 'Arquivo atual: Nenhum (0 linhas, 0 faltando)';
      $('#ia-pg').textContent = 'Progresso: 0% (0/0)';
      files();
      draw();
    };
    go.addEventListener('click', () => {
      reset();
      run = true;
      go.disabled = true;
      pa.disabled = false;
      es.disabled = false;
      files();
      log('Iniciando busca de imagens...');
      log(`Buscando imagens para: ${F[0][0]}`);
      prog();
      timer = setTimeout(step, still ? 0 : 400);
    });
    const tog = () => {
      if (!run) return;
      paused = !paused;
      pa.textContent = paused ? 'Continuar' : 'Pausar';
      log(`Processamento ${paused ? 'pausado' : 'continuado'}`);
    };
    pa.addEventListener('click', tog);
    es.addEventListener('click', () => {
      if (run) {
        stop = true;
        paused = false;
      }
    });
    $('#ia-cl').addEventListener('click', () => {
      reset();
      log('Campos limpos');
    });
    $('#ia').addEventListener('keydown', (e) => {
      if (!run) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        stop = true;
        paused = false;
      } else if (e.key === ' ' && e.target.id !== 'ia-pa' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        tog();
      }
    });
    reset();
  }
}

/* agenda */
if ($('#ag-s')) {
  const sd = $('#ag-s');
  if (sd) {
    const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
      HRS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
    const busy = new Set();
    const r = rng(42);
    DAYS.forEach((_, d) =>
      HRS.forEach((h, k) => {
        if (r() < 0.34) busy.add(d + '|' + h);
      })
    );
    let day = 0,
      sel = null;
    $('#ag-d').innerHTML = DAYS.map(
      (d, k) => `<button type="button" aria-pressed="${k === 0}" data-d="${k}">${d}</button>`
    ).join('');
    const draw = () => {
      sd.innerHTML = HRS.map((h) => {
        const b = busy.has(day + '|' + h);
        return `<button type="button" class="slot${b ? ' busy' : ''}" aria-pressed="${sel === h}" data-h="${h}" aria-label="${h}${b ? ', ocupado' : ''}">${h}</button>`;
      }).join('');
    };
    $('#ag-d').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      day = +b.dataset.d;
      sel = null;
      $$('#ag-d button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      draw();
    });
    sd.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      sel = b.dataset.h;
      draw();
      $('#ag-r').textContent = busy.has(day + '|' + sel)
        ? 'Esse horário já está ocupado. Escolha outro.'
        : `${DAYS[day]}, ${sel}. Agora é só marcar.`;
    });
    $('#ag-go').addEventListener('click', () => {
      const nm = $('#ag-n').value.trim() || 'Cliente';
      if (!sel) {
        $('#ag-r').textContent = 'Escolha um horário primeiro.';
        return;
      }
      if (busy.has(day + '|' + sel)) {
        $('#ag-r').textContent = 'Esse horário já está ocupado. Escolha outro.';
        return;
      }
      busy.add(day + '|' + sel);
      $('#ag-r').textContent =
        `Horário marcado para ${nm}: ${DAYS[day]}, ${sel}. Se outra pessoa tentar o mesmo horário, ele aparece como ocupado.`;
      sel = null;
      draw();
    });
    draw();
  }
}

/* coluna para texto */
if ($('#col-i')) {
  const ci = $('#col-i');
  if (ci) {
    const upd = () => {
      let v = ci.value
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean);
      const tot = v.length;
      if ($('#col-m').checked) v = v.map((x) => x.toUpperCase());
      if ($('#col-u').checked) v = [...new Set(v)];
      const s = $('#col-s').value.replace('\\n', '\n'),
        a = $('#col-a').value,
        b = $('#col-b').value;
      $('#col-o').textContent = v.map((x) => a + x + b).join(s) || 'Nada para mostrar ainda.';
      $('#col-r').textContent = `${tot} valores lidos, ${v.length} no resultado.`;
    };
    ['input', 'change'].forEach((ev) => $('#col').addEventListener(ev, upd));
    upd();
  }
}

/* aparecer ao rolar */
{
  document.documentElement.classList.add('js');
  const els = $$('.rv');
  if (still || !('IntersectionObserver' in window)) els.forEach((e) => e.classList.add('in'));
  else {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px' }
    );
    els.forEach((e) => io.observe(e));
  }
}

/* números que contam ao aparecer */
{
  const els = $$('[data-to]');
  if (els.length && !still && 'IntersectionObserver' in window) {
    const dec = (el) => +(el.dataset.dec || 0);
    els.forEach((el) => {
      el.textContent = fmt(0, dec(el));
    });
    const run = (el) => {
      const to = +el.dataset.to,
        d = dec(el),
        T = 1500,
        t0 = performance.now();
      const f = (t) => {
        const k = Math.min(1, (t - t0) / T),
          e = 1 - Math.pow(1 - k, 4);
        el.textContent = fmt(to * e, d);
        if (k < 1) requestAnimationFrame(f);
        else el.textContent = fmt(to, d);
      };
      requestAnimationFrame(f);
    };
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            io.unobserve(e.target);
            run(e.target);
          }
        }),
      { threshold: 0.6 }
    );
    els.forEach((el) => io.observe(el));
  }
}

/* abertura: a janela com os dashboards de verdade */
{
  const seg = $('#hs-seg'),
    a = $('#hs-a'),
    t = $('#hs-t'),
    fr = $$('#hs-a .f'),
    bs = seg ? $$('#hs-seg button') : [];
  let i = 0,
    timer = null,
    vis = true;
  const show = (k, user) => {
    i = k;
    fr.forEach((f, j) => f.classList.toggle('on', j === k));
    bs.forEach((b, j) => b.setAttribute('aria-pressed', j === k));
    const b = bs[k];
    if (b) {
      t.textContent = b.dataset.t;
    }
    if (user) {
      clearInterval(timer);
      timer = null;
    }
  };
  if (seg) {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) show(+b.dataset.i, true);
    });
    if (!still) {
      timer = setInterval(() => {
        if (vis && !document.hidden) show((i + 1) % fr.length);
      }, 4500);
      if ('IntersectionObserver' in window)
        new IntersectionObserver((es) => es.forEach((e) => (vis = e.isIntersecting))).observe(a);
    }
  }
}

/* cartões: as telas do projeto passam sozinhas quando o cartão está à vista */
{
  $$('.thumb.multi').forEach((th) => {
    const fs = $$('.f', th),
      ds = $$('.dots i', th);
    let k = 0,
      tm = null;
    const set = (n) => {
      k = n;
      fs.forEach((f, j) => f.classList.toggle('on', j === k));
      ds.forEach((d, j) => d.classList.toggle('on', j === k));
    };
    set(0);
    if (still) return;
    const run = (v) => {
      if (v && !tm)
        tm = setInterval(() => {
          if (!document.hidden) set((k + 1) % fs.length);
        }, 2800);
      if (!v && tm) {
        clearInterval(tm);
        tm = null;
      }
    };
    const card = th.closest('.card');
    if ('IntersectionObserver' in window)
      new IntersectionObserver((es) => es.forEach((e) => run(e.intersectionRatio > 0.5)), {
        threshold: [0, 0.5, 1],
      }).observe(th);
    else run(true);
    if (card)
      card.addEventListener('pointerenter', () => {
        run(false);
        set((k + 1) % fs.length);
        run(true);
      });
  });
}
/* linha do tempo: a linha se desenha e cada etapa forma o seu ícone */
{
  const tl = $('#tl');
  if (tl) {
    const B = {
      cap: '....#.... ..#####.. ######### ..#####.. ..#...#.. ..#####.. ......#.. ......#.. .........',
      bottle: '....#.... ...###... ...#.#... ..#####.. .##...##. .#.....#. .#.###.#. .#.....#. .#######.',
      cart: '#........ ##....... .#######. .#.....#. .#.....#. .#######. .#....... .######.. ..#...#..',
      chat: '......... .#######. #.......# #.#.#.#.# #.......# .#######. ..#...... .#....... .........',
      bars: '......... .......#. .....#.#. .....#.#. ...#.#.#. ...#.#.#. .#.#.#.#. .#.#.#.#. #########',
      car: '......... ...####.. ..#....#. .#......# ######### #.#####.# ######### .##...##. .........',
      rocket: '....#.... ...###... ...#.#... ...###... ..#####.. .#.###.#. #..###..# ...#.#... ..#...#..',
      robot: '....#.... ....#.... .#######. .#.....#. .#.#.#.#. .#.....#. .#.###.#. .#######. ..#...#..',
      chip: '..#.#.#.. .#######. ##.....## .#.###.#. ##.#.#.## .#.###.#. ##.....## .#######. ..#.#.#..',
      truck: '......... ######... #....###. #....#..# #....#..# ######### .##...##. .##...##. .........',
      grad: '......... ....#.... ..#####.. ######### ..#####.# ..#####.# ...###..# ........# .......##',
    };
    const ICO = {
      'Robótica no colégio': 'robot',
      'Ciência e Tecnologia': 'bottle',
      'Engenharia da Computação': 'chip',
      'Jovem Aprendiz': 'truck',
      'Assistente de CRM': 'cart',
      'MBA em Business Intelligence': 'grad',
      'Analista de CRM Pleno': 'chat',
      'Analista de Planejamento Comercial': 'bars',
    };
    const NS = 40;
    $$('.stage-i', tl).forEach((li, k) => {
      const rows = B[ICO[(li.querySelector('h3') || {}).textContent] || 'bars'].split(' '),
        pts = [];
      rows.forEach((r, y) =>
        [...r].forEach((ch, x) => {
          if (ch === '#') pts.push([6 + x * 6, 6 + y * 6]);
        })
      );
      const R = rng(500 + k);
      const svg = `<svg class="tlic" viewBox="0 0 60 60" aria-hidden="true">${pts
        .map(([x, y], i) => {
          const a = R() * 6.283,
            dd = 40 + R() * 40;
          return `<circle r="2.3" style="--x0:${(30 + Math.cos(a) * dd).toFixed(1)}px;--y0:${(30 + Math.sin(a) * dd).toFixed(1)}px;--x1:${x}px;--y1:${y}px;--d:${(i * 0.012).toFixed(3)}s"/>`;
        })
        .join('')}</svg>`;
      li.insertAdjacentHTML('afterbegin', svg);
      if (still) li.classList.add('seen');
      if (!still) {
        const mo = new MutationObserver(() => {
          if (li.classList.contains('on') && !li.classList.contains('seen')) {
            mo.disconnect();
            li.classList.add('seen');
          }
        });
        mo.observe(li, { attributes: true, attributeFilter: ['class'] });
      }
    });
    let on = false,
      q = false;
    const upd = () => {
      q = false;
      if (!on) return;
      const r = tl.getBoundingClientRect(),
        H = innerHeight;
      const p = Math.max(0, Math.min(1, (H * 0.62 - r.top) / Math.max(1, r.height)));
      tl.style.setProperty('--tlp', p.toFixed(3));
    };
    addEventListener(
      'scroll',
      () => {
        if (!q) {
          q = true;
          requestAnimationFrame(upd);
        }
      },
      { passive: true }
    );
    addEventListener('resize', upd);
    document.addEventListener('route', (e) => {
      on = e.detail === 'sobre';
      if (on) requestAnimationFrame(upd);
    });
    if (still) tl.style.setProperty('--tlp', 1);
  }
}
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
/* encarte: planilha de ofertas para o arquivo do CRM */
{
  const box = $('#enc');
  if (box) {
    const H = [
      'Perfil de loja',
      'Tipo ação',
      'Comprador',
      'Código',
      'EAN',
      'Descrição do item',
      'Preço de:',
      'Preço por:',
    ];
    const RAW = [
      ['OFERTAS DA SEMANA', '', '', '', '', '', '', ''],
      ['Vigência: quinta a quarta', '', '', '', '', '', '', ''],
      ['', '', '', '', '', '', '', ''],
      H,
      [
        'GERAL',
        'Encarte + CRM',
        'Comprador A',
        '1021',
        '7890000000017',
        'CAFE PO TRAD VACUO 250G CX',
        '18,90',
        '14,99',
      ],
      ['', '', 'Comprador A', '1022', '7890000000024', 'CAFE PO EXTRAFORTE VACUO 250G', '', ''],
      ['', '', 'Comprador B', '2210', '2210', 'PAO SABORES DIVERSOS KG', '16,90', '12,90'],
      ['', 'Encarte', 'Comprador B', '3301', '7891111000011', 'DETERGENTE LIQUIDO 500ML', '3,49', '2,79'],
      [
        'PREMIUM',
        'Encarte + CRM',
        'Comprador C',
        '4410',
        '7892222000018',
        'AZEITE EXTRA VIRGEM 500ML',
        '42,90',
        '34,90',
      ],
      ['', '', 'Comprador C', '4411', '', 'QUEIJO BRIE PECA KG', '', ''],
      [
        'GERAL/PREMIUM',
        'Encarte + CRM',
        'Comprador A',
        '5520',
        '7893333000015',
        'CERVEJA LATA 350ML CX',
        '4,29',
        '3,19',
      ],
      ['', '', 'Comprador D', '5521', '7893333000022', 'CERVEJA PURO MALTE LATA 350ML', '', '3,59'],
      ['', '', 'Comprador D', '6601', '2601', 'CARNE BOVINA PATINHO KG', '49,90', '39,90'],
    ];
    const LOJ = { 'GERAL': 22, 'PREMIUM': 4, 'GERAL/PREMIUM': 26 };
    const FIX = [
      [/\bCAFE\b/g, 'CAFÉ'],
      [/\bPO\b/g, 'PÓ'],
      [/\bPAO\b/g, 'PÃO'],
      [/\bTRAD\b/g, 'TRADICIONAL'],
      [/\bPECA\b/g, 'PEÇA'],
      [/\bLIQUIDO\b/g, 'LÍQUIDO'],
      [/\bVACUO\b/g, 'VÁCUO'],
    ];
    const esc = (s) =>
      String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const inEl = $('#enc-in'),
      out = $('#enc-out'),
      log = $('#enc-log'),
      tabs = $('#enc-tab'),
      oEl = $('#enc-o'),
      go = $('#enc-go');
    const drawIn = (hl) => {
      inEl.innerHTML =
        '<table><thead><tr><th></th>' +
        'ABCDEFGH'
          .split('')
          .map((c) => `<th>${c}</th>`)
          .join('') +
        '</tr></thead><tbody>' +
        RAW.map(
          (r, i) =>
            `<tr class="${hl && i === 3 ? 'hd' : ''}${hl && i === 7 ? ' skip' : ''}"><th>${i + 1}</th>${r.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`
        ).join('') +
        '</tbody></table>';
    };
    drawIn(false);
    const run = () => {
      const fixNames = $('#enc-nm').checked;
      const rows = RAW.slice(4).map((r) => ({
        perfil: r[0],
        acao: r[1],
        cod: r[3],
        ean: r[4],
        nome: r[5],
        de: r[6],
        por: r[7],
        copied: [],
      }));
      let copies = 0;
      for (let i = 1; i < rows.length; i++) {
        const a = rows[i],
          b = rows[i - 1];
        ['de', 'por'].forEach((k) => {
          if (!a[k] && b[k] && a.ean && a.ean.slice(0, 7) === b.ean.slice(0, 7)) {
            a[k] = b[k];
            a.copied.push(k);
            copies++;
          }
        });
      }
      let lp = '',
        la = '';
      rows.forEach((r) => {
        r.perfil = r.perfil || lp;
        lp = r.perfil;
        r.acao = r.acao || la;
        la = r.acao;
      });
      const crm = rows.filter((r) => /crm/i.test(r.acao)),
        skipped = rows.length - crm.length;
      const files = {};
      let red = 0,
        yel = 0;
      crm.forEach((r) => {
        let n = r.nome.replace(/\s+CX$/, '').trim();
        if (fixNames)
          FIX.forEach(([a, b]) => {
            n = n.replace(a, b);
          });
        const interno = r.ean && r.ean.length < 10;
        const o = {
          nome: n,
          ean: r.ean,
          tipo: interno ? 'Interno' : 'EAN',
          un: interno ? 'Quilograma' : 'Unidade',
          de: r.de,
          por: r.por,
          lojas: LOJ[r.perfil] + ' lojas',
          copied: r.copied,
        };
        red += !o.ean + !o.de + !o.por;
        yel += (o.tipo === 'Interno') + (o.un === 'Quilograma');
        (files[r.perfil] = files[r.perfil] || []).push(o);
      });
      const names = Object.keys(files);
      const steps = [
        ['Cabeçalho encontrado na linha 4, com as 4 colunas obrigatórias.'],
        [`${copies} preços completados pela linha de cima, do mesmo grupo de código.`],
        [`${skipped} linha ignorada: a ação não é de CRM.`, 'w'],
        [`${names.length} arquivos gerados, um por perfil de loja.`],
        [`Para conferir: ${red} células em vermelho e ${yel} em amarelo.`, 'w'],
      ];
      const show = (p) => {
        tabs
          .querySelectorAll('button')
          .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.p === p)));
        const f = files[p],
          C = [
            ['Nome do produto', 'nome'],
            ['Códigos dos produtos', 'ean'],
            ['Tipo do código', 'tipo'],
            ['Unidade', 'un'],
            ['Preço', 'de'],
            ['Preço promocional', 'por'],
            ['Lojas', 'lojas'],
          ];
        oEl.innerHTML = `<p class="fn">promo_${p.replace('/', '_')}_CRM.xlsx</p><table><thead><tr>${C.map((c) => `<th>${c[0]}</th>`).join('')}</tr></thead><tbody>${f
          .map(
            (o) =>
              `<tr>${C.map(([, k]) => {
                const v = o[k];
                let cl = '';
                if ((k === 'ean' || k === 'de' || k === 'por') && !v) cl = 'r';
                else if ((k === 'tipo' && v === 'Interno') || (k === 'un' && v === 'Quilograma')) cl = 'y';
                else if (o.copied.includes(k)) cl = 'c';
                return `<td class="${cl}"${cl === 'c' ? ' title="Copiado da linha de cima"' : ''}>${esc(v || '')}</td>`;
              }).join('')}</tr>`
          )
          .join('')}</tbody></table>`;
      };
      tabs.innerHTML = names
        .map(
          (p) =>
            `<button type="button" aria-pressed="false" data-p="${p}">${p === 'GERAL/PREMIUM' ? 'Geral e Premium' : p[0] + p.slice(1).toLowerCase()} (${files[p].length})</button>`
        )
        .join('');
      tabs.onclick = (e) => {
        const b = e.target.closest('button');
        if (b) show(b.dataset.p);
      };
      log.innerHTML = '';
      out.hidden = true;
      go.disabled = true;
      drawIn(true);
      const T = still ? 0 : 420;
      steps.forEach(([t, c], i) =>
        setTimeout(
          () => {
            log.insertAdjacentHTML('beforeend', `<li${c ? ' class="w"' : ''}>${t}</li>`);
            if (i === steps.length - 1) {
              out.hidden = false;
              show(names[0]);
              go.disabled = false;
              go.textContent = 'Processar de novo';
            }
          },
          T * (i + 1)
        )
      );
    };
    go.addEventListener('click', run);
    $('#enc-nm').addEventListener('change', () => {
      if (!out.hidden) run();
    });
  }
}
/* encarte: o dashboard do resultado (réplica do relatório em Power BI, com marca, lojas e valores inventados;
   todos os números são fictícios e bem diferentes dos reais) */
{
  const ed = $('#ed');
  if (ed) {
    const W0 = 1280,
      H0 = 720;
    const R = rng(2611),
      DAYS = [
        'segunda-feira',
        'terça-feira',
        'quarta-feira',
        'quinta-feira',
        'sexta-feira',
        'sábado',
        'domingo',
      ],
      HRS = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];
    const WK = [
      ['07/01/2026', '13/01/2026'],
      ['14/01/2026', '20/01/2026'],
      ['21/01/2026', '27/01/2026'],
      ['28/01/2026', '03/02/2026'],
    ];
    const SN = [
      'Centro',
      'Jardim',
      'Lagoa',
      'Porto',
      'Vale Verde',
      'Parque',
      'Colina',
      'Praia Mar',
      'Estação',
    ];
    const NS = SN.length,
      PREM = [1, 4];
    const STORES = SN.map((n, i) => ({
      n,
      p: PREM.includes(i) ? 'Premium' : 'Geral',
      sz: (PREM.includes(i) ? 1.1 : 0.6) + R() * 1.0,
    }));
    const PRODS = [
      ['Cerveja lata 350ml', 3.39, 1, 9],
      ['Charque ponta de agulha kg', 39.9, 0, 1.1],
      ['Pão sabores diversos kg', 13.9, 0, 3.4],
      ['Café em pó tradicional 250g', 15.99, 1, 2.8],
      ['Ovos brancos grandes c/30', 13.8, 1, 2.9],
      ['Frango a passarinho kg', 21.9, 0, 1.8],
      ['Contrafilé resfriado kg', 44.9, 0, 0.95],
      ['Linguiça toscana kg', 32.7, 0, 1.1],
      ['Cerveja pilsen lata 350ml', 2.65, 1, 7.5],
      ['Filé de peito de frango 1kg', 22.2, 1, 1.5],
      ['Leite integral 1L', 4.79, 1, 6.2],
      ['Arroz tipo 1 5kg', 24.9, 1, 1.6],
      ['Feijão carioca 1kg', 7.49, 1, 3.1],
      ['Óleo de soja 900ml', 6.99, 1, 2.7],
      ['Açúcar refinado 1kg', 4.39, 1, 2.9],
      ['Refrigerante cola 2L', 8.99, 1, 3.3],
      ['Iogurte morango 900g', 9.49, 1, 1.7],
      ['Queijo muçarela kg', 39.9, 0, 0.9],
      ['Presunto cozido kg', 29.9, 0, 0.85],
      ['Banana prata kg', 5.99, 0, 3.6],
      ['Tomate kg', 6.49, 0, 2.9],
      ['Detergente líquido 500ml', 2.79, 1, 3.2],
      ['Sabão em pó 1,6kg', 19.9, 1, 1.1],
      ['Papel higiênico 12 rolos', 17.9, 1, 1.3],
      ['Azeite extra virgem 500ml', 34.9, 1, 0.55],
      ['Vinho tinto seco 750ml', 39.9, 1, 0.45],
      ['Queijo brie peça kg', 89.9, 0, 0.18],
      ['Salmão em posta kg', 99.9, 0, 0.16],
      ['Água mineral 1,5L', 2.49, 1, 4.1],
      ['Biscoito recheado 130g', 2.99, 1, 3.9],
    ];
    const PREMB = [24, 25, 26, 27],
      NP = PRODS.length;
    const DAYF = [0.82, 0.86, 0.9, 0.97, 1.18, 1.42, 1.05],
      HSH = HRS.map(
        (h) => Math.exp(-Math.pow((h - 11) / 1.9, 2)) * 0.95 + Math.exp(-Math.pow((h - 18.2) / 1.7, 2)) + 0.05
      );
    const hs = HSH.reduce((a, b) => a + b, 0);
    HSH.forEach((v, i) => (HSH[i] = v / hs));
    HSH[0] *= 0.08;
    HSH[HSH.length - 1] *= 0.25;
    const Q = new Float32Array(4 * NS * 7 * NP),
      REV = new Float64Array(4 * NS * 7),
      TK = new Float64Array(4 * NS * 7),
      IT = new Float64Array(4 * NS * 7),
      NC = new Float64Array(4 * NS * 7);
    const ix = (w, s, d) => (w * NS + s) * 7 + d;
    for (let w = 0; w < 4; w++)
      for (let s = 0; s < NS; s++)
        for (let d = 0; d < 7; d++) {
          const st = STORES[s],
            k = ix(w, s, d);
          let rev = 0;
          PRODS.forEach((p, j) => {
            let b =
              p[3] *
              st.sz *
              DAYF[d] *
              (1 + 0.12 * Math.sin(w * 1.7 + j)) *
              (0.75 + R() * 0.5) *
              (st.p === 'Premium' && PREMB.includes(j) ? 3 : 1) *
              13;
            const q = p[2] ? Math.round(b) : Math.round(b * 10) / 10;
            Q[k * NP + j] = q;
            rev += q * p[1];
          });
          REV[k] = rev;
          TK[k] = rev / ((st.p === 'Premium' ? 46 : 38) + R() * 6);
          IT[k] = TK[k] * (4.4 + R() * 0.8);
          NC[k] = rev / (3100 + R() * 700);
        }
    const F = { l: -1, w: -1, d: -1, p: '' };
    let pgI = 0,
      q = '',
      zoom = false;
    const okS = (s, ign) =>
      (F.l < 0 || F.l === s || ign === 'l') && (!F.p || STORES[s].p === F.p || ign === 'p');
    const each = (fn, ign) => {
      for (let w = 0; w < 4; w++) {
        if (F.w >= 0 && F.w !== w) continue;
        for (let s = 0; s < NS; s++) {
          if (!okS(s, ign)) continue;
          for (let d = 0; d < 7; d++) {
            if (F.d >= 0 && F.d !== d && ign !== 'd') continue;
            fn(w, s, d, ix(w, s, d));
          }
        }
      }
    };
    const mi = (v, d = 2) =>
      v >= 1e6 ? fmt(v / 1e6, d) + ' Mi' : v >= 1e3 ? fmt(v / 1e3, 0) + ' Mil' : fmt(v, 0);
    const money = (v) => 'R$ ' + fmt(v, 2);
    const nice = (m) => {
      const e = Math.pow(10, Math.floor(Math.log10(m))),
        f = m / e;
      return (f <= 1.5 ? 1 : f <= 3 ? 2 : f <= 7 ? 5 : 10) * e;
    };
    const axl = (v) =>
      v === 0 ? '0' : v >= 1e6 ? fmt(v / 1e6, v % 1e6 ? 1 : 0) + ' Mi' : fmt(v / 1e3, 0) + ' Mil';
    const esc = (s) =>
      String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const LB = '#78b7ea',
      YE = '#f7b500';
    const per = () => (F.w < 0 ? [WK[0][0], WK[3][1]] : WK[F.w]);
    const ddmm = (s) => s.slice(0, 5);
    /* cabeçalho comum: setas, lojas, título, período */
    const head = (t) => {
      const [a, b] = per(),
        x0 = F.w < 0 ? 0 : F.w / 4,
        x1 = F.w < 0 ? 1 : (F.w + 1) / 4;
      return `<button type="button" class="nm-ar l" data-nav="-1" aria-label="Página anterior"><svg viewBox="0 0 24 24"><path d="M15 5 8 12l7 7M8 12h12"/></svg></button><button type="button" class="nm-ar r" data-nav="1" aria-label="Próxima página"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7M16 12H4"/></svg></button>
  <label class="nm-lj"><span>Lojas</span><select data-sel="l" aria-label="Loja"><option value="-1">Todos</option>${STORES.map((s, i) => `<option value="${i}"${F.l === i ? ' selected' : ''}>${s.n}</option>`).join('')}</select></label>
  <div class="nm-tt"><h4>${t}</h4><p>(${ddmm(a)} a ${ddmm(b)})</p></div>
  <div class="nm-pr"><span>Período</span><div class="nm-dt"><i>${a}</i><i>${b}</i></div><div class="nm-sl" data-sl="1" role="slider" tabindex="0" aria-label="Semana do período" aria-valuemin="0" aria-valuemax="4" aria-valuenow="${F.w + 1}" aria-valuetext="${F.w < 0 ? 'Quatro semanas' : 'Semana ' + (F.w + 1)}"><b style="left:${x0 * 100}%;width:${(x1 - x0) * 100}%"></b><u style="left:${x0 * 100}%"></u><u style="left:${x1 * 100}%"></u></div></div>`;
    };
    const bars = (vals, labels, sel, key, o) => {
      const { w, h, top = 22, lab, rot, val, fs = 13 } = o,
        n = vals.length,
        bw = w / n,
        mx = Math.max(...vals, 1) * 1.08;
      let s = `<svg viewBox="0 0 ${w + (o.ax ? 40 : 0)} ${h + (rot ? 70 : 26)}" class="nm-sv" role="img" aria-label="${o.al}">`;
      const ox = o.ax ? 40 : 0;
      if (o.ax) {
        o.ax.forEach((v) => {
          const y = top + (h - top) * (1 - v / mx);
          s += `<line x1="${ox}" x2="${ox + w}" y1="${y}" y2="${y}" class="nm-gl"/><text x="${ox - 6}" y="${y + 4}" text-anchor="end" class="nm-at">${o.axf(v)}</text>`;
        });
      }
      vals.forEach((v, i) => {
        const bh = ((h - top) * v) / mx,
          x = ox + i * bw,
          dim = sel >= 0 && sel !== i;
        s += `<g class="nm-b${dim ? ' dim' : ''}" data-k="${key}" data-i="${o.ids ? o.ids[i] : i}" tabindex="0" role="button" aria-label="${esc(labels[i])}: ${money(v)}"><rect x="${x + bw * 0.12}" y="${h - bw * 0 - bh}" width="${bw * 0.76}" height="${Math.max(bh, 1)}" fill="${LB}"/>${val && val(i) ? `<text x="${x + bw / 2}" y="${h - bh - 6}" text-anchor="middle" class="nm-vl" font-size="${fs}">${mi(v)}</text>` : ''}${lab !== false ? `<text x="${x + bw / 2}" y="${h + 16}" text-anchor="${rot ? 'end' : 'middle'}" class="nm-xl"${rot ? ` transform="rotate(-38 ${x + bw / 2 + 6} ${h + 14})"` : ''}>${esc(labels[i])}</text>` : ''}<title>${esc(labels[i])}: ${money(v)}</title></g>`;
      });
      return s + '</svg>';
    };
    const donut = (g, p) => {
      const t = g + p || 1,
        a = (p / t) * Math.PI * 2,
        R0 = 58,
        r0 = 36,
        cx = 70,
        cy = 70;
      const arc = (s, e) => {
        const L = e - s > Math.PI ? 1 : 0,
          p1 = [cx + R0 * Math.sin(s), cy - R0 * Math.cos(s)],
          p2 = [cx + R0 * Math.sin(e), cy - R0 * Math.cos(e)],
          p3 = [cx + r0 * Math.sin(e), cy - r0 * Math.cos(e)],
          p4 = [cx + r0 * Math.sin(s), cy - r0 * Math.cos(s)];
        return `M${p1} A${R0},${R0} 0 ${L} 1 ${p2} L${p3} A${r0},${r0} 0 ${L} 0 ${p4}Z`;
      };
      const sl = (nm, s, e, c, v) =>
        `<path d="${arc(s, Math.max(s + 0.001, e - 0.0001))}" fill="${c}" class="nm-b${F.p && F.p !== nm ? ' dim' : ''}" data-k="p" data-v="${nm}" tabindex="0" role="button" aria-label="${nm}: ${money(v)}"><title>${nm}: ${money(v)}</title></path>`;
      const mid = a / 2,
        mg = a + (Math.PI * 2 - a) / 2,
        lx = (ang, r) => cx + r * Math.sin(ang),
        ly = (ang, r) => cy - r * Math.cos(ang);
      const lab = (ang, txt) => {
        const sd = Math.sin(ang) >= 0 ? 1 : -1,
          x1 = lx(ang, R0),
          y1 = ly(ang, R0),
          x2 = lx(ang, R0 + 14),
          y2 = ly(ang, R0 + 14),
          x3 = x2 + sd * 16;
        return `<polyline points="${x1},${y1} ${x2},${y2} ${x3},${y2}" class="nm-ld"/><text x="${x3 + sd * 4}" y="${y2 + 4}" text-anchor="${sd > 0 ? 'start' : 'end'}" class="nm-dl">${txt}</text>`;
      };
      return `<svg viewBox="-190 -10 560 160" class="nm-sv" role="img" aria-label="Faturamento por categoria de loja">${sl('Premium', 0, a, YE, p)}${sl('Geral', a, Math.PI * 2, LB, g)}${lab(mid, `R$ ${mi(p, 1)} (${fmt((p / t) * 100, 2)}%)`)}${lab(mg, `R$ ${mi(g, 1)} (${fmt((g / t) * 100, 2)}%)`)}
  <text x="262" y="44" class="nm-lt">Categoria</text><g class="nm-lg" data-k="p" data-v="Geral" role="button" tabindex="0"><circle cx="266" cy="62" r="5" fill="${LB}"/><text x="276" y="67">Geral</text></g><g class="nm-lg" data-k="p" data-v="Premium" role="button" tabindex="0"><circle cx="266" cy="86" r="5" fill="${YE}"/><text x="276" y="91">Premium</text></g></svg>`;
    };
    const area = (vals, labels, ids) => {
      const W = 470,
        Hh = 170,
        n = vals.length,
        mx = Math.max(...vals, 1) * 1.15,
        X = (i) => 78 + (i * (W - 90)) / (n - 1),
        Y = (v) => Hh - (v / mx) * (Hh - 20);
      const pts = vals.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
      const tk = [mx * 0.3, mx * 0.65].map((v) => Math.round(v / 1e5) / 10);
      return (
        `<svg viewBox="0 0 ${W} ${Hh + 78}" class="nm-sv" role="img" aria-label="Faturamento por loja">${tk.map((v) => `<line x1="78" x2="${W - 8}" y1="${Y(v * 1e6)}" y2="${Y(v * 1e6)}" class="nm-gl"/><text x="72" y="${Y(v * 1e6) + 4}" text-anchor="end" class="nm-at">R$ ${fmt(v, 1)} Mi</text>`).join('')}
  <text x="14" y="${Hh / 2 + 10}" transform="rotate(-90 14 ${Hh / 2 + 10})" text-anchor="middle" class="nm-at">Faturamento</text>
  <polygon points="${X(0)},${Hh} ${pts} ${X(n - 1)},${Hh}" fill="${LB}" opacity=".55"/><polyline points="${pts}" fill="none" stroke="${LB}" stroke-width="2.5"/>` +
        vals
          .map(
            (v, i) =>
              `<g class="nm-b${F.l >= 0 && F.l !== ids[i] ? ' dim' : ''}" data-k="l" data-i="${ids[i]}" tabindex="-1"><circle cx="${X(i)}" cy="${Y(v)}" r="7" fill="transparent"/><title>${esc(labels[i])}: ${money(v)}</title></g><text x="${X(i) + 4}" y="${Hh + 12}" text-anchor="end" class="nm-xl s" transform="rotate(-38 ${X(i) + 4} ${Hh + 12})">${esc(labels[i].length > 9 ? labels[i].slice(0, 8) + '…' : labels[i])}</text>`
          )
          .join('') +
        `<text x="${W / 2 + 24}" y="${Hh + 74}" text-anchor="middle" class="nm-at">Loja</text></svg>`
      );
    };
    const capa =
      () => `<div class="nm-cv"><svg class="nm-art" viewBox="0 0 560 720" aria-hidden="true"><defs><linearGradient id="nmg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e01e26"/><stop offset=".55" stop-color="#b3121b"/></linearGradient><linearGradient id="nmg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fd0ff"/><stop offset=".5" stop-color="#1d6fd6"/><stop offset="1" stop-color="#0a3f99"/></linearGradient></defs><path d="M0 0H330C250 120 210 260 230 420 248 560 300 650 360 720H0Z" fill="url(#nmg1)"/><ellipse cx="300" cy="400" rx="250" ry="215" fill="none" stroke="url(#nmg2)" stroke-width="34" transform="rotate(-18 300 400)"/><ellipse cx="300" cy="400" rx="250" ry="215" fill="none" stroke="#cfe6ff" stroke-width="3" opacity=".6" transform="rotate(-18 300 400)"/>
<g transform="translate(210 250)"><rect x="0" y="0" width="150" height="270" rx="22" fill="#0b2a5c" stroke="#d7e7ff" stroke-width="5"/><rect x="14" y="28" width="122" height="214" rx="6" fill="#123d80"/><rect x="26" y="44" width="98" height="40" rx="5" fill="#2a6fd0"/><rect x="26" y="94" width="46" height="56" rx="5" fill="#1d58b4"/><rect x="78" y="94" width="46" height="56" rx="5" fill="#1d58b4"/><rect x="26" y="158" width="46" height="56" rx="5" fill="#1d58b4"/><rect x="78" y="158" width="46" height="56" rx="5" fill="#f7b500"/></g></svg>
<div class="nm-cr"><h4>Relatório Encarte CRM</h4><button type="button" class="nm-go" data-go="1">Início</button></div></div>`;
    const cart = `<svg class="nm-cart" viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="#5fb2ff" stroke-width="9"/><circle cx="60" cy="60" r="40" fill="#1d63c9" stroke="#e9f3ff" stroke-width="4"/><path d="M38 44h7l6 26h24l5-18H48" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="54" cy="80" r="4" fill="#fff"/><circle cx="72" cy="80" r="4" fill="#fff"/></svg>`;
    const page = () => {
      let rev = 0,
        tk = 0,
        it = 0,
        nc = 0;
      each((w, s, d, k) => {
        rev += REV[k];
        tk += TK[k];
        it += IT[k];
        nc += NC[k];
      });
      if (pgI === 0) return capa();
      if (pgI === 1) {
        const K = [
          [mi(rev), 'Total Vendido CRM', [82, 232]],
          [mi(tk, 0), 'Compras', [472, 232]],
          [fmt(rev / tk, 2), 'Ticket Médio', [862, 232]],
          [fmt(it / tk, 2), 'Média de Itens', [262, 418]],
          [fmt(nc, 0), 'Clientes Cadastrados no Período', [658, 418]],
        ];
        return (
          head('Relatório Encarte CRM') +
          K.map(
            ([v, l, [x, y]]) =>
              `<div class="nm-k" style="left:${x}px;top:${y}px"><b>${v}</b><span>${l}</span></div>`
          ).join('') +
          cart
        );
      }
      if (pgI === 2) {
        let pg = 0,
          pp = 0;
        each((w, s, d, k) => {
          STORES[s].p === 'Premium' ? (pp += REV[k]) : (pg += REV[k]);
        }, 'p');
        const st = Array(NS).fill(0);
        each((w, s, d, k) => {
          st[s] += REV[k];
        }, 'l');
        const ord = st.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
        const pq = PRODS.map(() => 0);
        each((w, s, d, k) => {
          for (let j = 0; j < NP; j++) pq[j] += Q[k * NP + j];
        });
        const rows = PRODS.map((p, j) => ({ n: p[0], q: pq[j], v: pq[j] * p[1] }))
          .sort((a, b) => b.v - a.v)
          .map((r, i) => ({ ...r, r: i + 1 }));
        const norm = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
        const vis = rows.filter((r) => !q || norm(r.n).includes(norm(q)));
        const tq = vis.reduce((a, r) => a + r.q, 0),
          tv = vis.reduce((a, r) => a + r.v, 0);
        return (
          head('Top Produtos') +
          `<div class="nm-pn nm-tp"><h5>Pesquisa por Produto</h5><label class="nm-q"><span aria-hidden="true">⌄</span><input type="search" data-q="1" value="${esc(q)}" placeholder="Inserir Pesquisa por Produto" aria-label="Pesquisa por produto"><i aria-hidden="true">→</i></label>
    <div class="nm-tw"><table class="nm-tb"><thead><tr><th>Produto</th><th>QTD Total</th><th>Faturamento Total ▾</th><th>Ranking</th></tr></thead><tbody>${vis.map((r) => `<tr><td>${esc(r.n)}</td><td>${fmt(r.q, 0)}</td><td>${money(r.v)}</td><td>${r.r}</td></tr>`).join('') || '<tr><td colspan="4">Nenhum produto com esse nome.</td></tr>'}</tbody></table></div>
    <div class="nm-tf"><span>Total</span><span>${fmt(tq, 0)}</span><span>${money(tv)}</span><span>${vis.length ? 1 : ''}</span></div></div>
    <div class="nm-pn nm-dn">${donut(pg, pp)}</div><div class="nm-pn nm-ar2">${area(
      ord.map((x) => x[0]),
      ord.map((x) => STORES[x[1]].n),
      ord.map((x) => x[1])
    )}</div>` +
          cart
        );
      }
      const st = Array(NS).fill(0);
      each((w, s, d, k) => {
        st[s] += REV[k];
      }, 'l');
      const ord = st.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
      const day = Array(7).fill(0);
      each((w, s, d, k) => {
        day[d] += REV[k];
      }, 'd');
      const hr = HRS.map(() => 0);
      each((w, s, d, k) => {
        HSH.forEach((v, h) => {
          hr[h] += REV[k] * (d >= 5 ? HSH[Math.max(0, h - 1)] : v);
        });
      });
      const mxS = Math.max(...st),
        stp = mxS > 1.2e6 ? 1e6 : 5e5;
      return (
        head('Relatório Encarte CRM') +
        `<div class="nm-pn nm-fl"><h5>Faturamento por Lojas</h5>${bars(
          ord.map((x) => x[0]),
          ord.map((x) => STORES[x[1]].n),
          ord.findIndex((x) => x[1] === F.l),
          'l',
          {
            w: 1060,
            h: 150,
            rot: 1,
            val: () => 1,
            fs: 12,
            ids: ord.map((x) => x[1]),
            ax: [0, nice(mxS * 0.6)],
            axf: axl,
            al: 'Faturamento por loja',
          }
        )}</div>
  <h5 class="nm-st" style="left:110px">Venda por dia da Semana</h5><h5 class="nm-st" style="left:690px">Venda por Horário</h5>
  <div class="nm-pn nm-dw">${bars(day, DAYS, F.d, 'd', { w: 470, h: 120, rot: 1, val: () => 1, fs: 13, ax: [0, nice(Math.max(...day) * 0.6)], axf: axl, al: 'Venda por dia da semana' })}</div>
  <div class="nm-pn nm-hr">${bars(hr, HRS.map(String), -1, 'h', { w: 470, h: 120, val: (i) => [0, 4, 7, 11, 14].includes(i), fs: 12, lab: false, ax: [0, nice(Math.max(...hr) * 0.6)], axf: axl, al: 'Venda por horário' }).replace('</svg>', [10, 15, 20].map((h) => `<text x="${40 + ((h - 7 + 0.5) * 470) / 15}" y="140" text-anchor="middle" class="nm-xl">${h}</text>`).join('') + '<text x="275" y="160" text-anchor="middle" class="nm-at">Hora</text></svg>')}</div>` +
        cart
      );
    };
    ed.innerHTML = `<div class="pbx-bar nm-bar" role="tablist" aria-label="Páginas do relatório"></div><div class="nm-wrap"><div class="nm" role="group" aria-label="Réplica do relatório do encarte em Power BI"></div></div><p class="ed-n" id="ed-n">Demonstração automática. Use as setas, troque a loja ou o período e toque nas barras para filtrar.</p>`;
    const bar = $('.nm-bar', ed),
      wrap = $('.nm-wrap', ed),
      cv = $('.nm', ed);
    const NAMES = ['Capa', 'Resumo', 'Top produtos', 'Lojas e horários'];
    let canZ = false;
    const fit = () => {
      const cw = wrap.clientWidth || W0,
        whole = Math.min(1, cw / W0),
        ms = 0.5;
      canZ = whole < ms - 0.01;
      const sc = zoom && canZ ? ms : whole;
      cv.style.transform = `scale(${sc})`;
      cv.style.marginRight = W0 * sc - W0 + 'px';
      wrap.style.height = H0 * sc + 'px';
      wrap.classList.toggle('zoomed', zoom && canZ);
      const zb = $('[data-act="zoom"]', bar);
      if (zb) {
        zb.hidden = !canZ;
        zb.textContent = zoom ? 'Ver inteiro' : 'Ampliar';
      }
    };
    const tabs = () => {
      bar.innerHTML =
        NAMES.map(
          (n, i) =>
            `<button type="button" class="pbx-tab" data-p="${i}" ${i === pgI ? 'aria-current="page"' : ''}>${n}</button>`
        ).join('') +
        `<span class="pbx-sp"></span><button type="button" class="pbx-tab zm" data-act="zoom"${canZ ? '' : ' hidden'}>${zoom ? 'Ver inteiro' : 'Ampliar'}</button><button type="button" class="pbx-tab" data-act="clear">Limpar filtros</button>`;
    };
    const render = () => {
      const a = document.activeElement,
        qf = a && a.dataset && a.dataset.q,
        pos = qf ? a.selectionStart : 0;
      cv.className = 'nm p' + pgI;
      cv.innerHTML = page();
      if (qf) {
        const i = $('[data-q]', cv);
        if (i) {
          i.focus();
          i.setSelectionRange(pos, pos);
        }
      }
    };
    const go = (i) => {
      pgI = Math.max(0, Math.min(3, i));
      tabs();
      render();
      fit();
    };
    const act = (k, v) => {
      if (k === 'h') return;
      if (k === 'p') F.p = F.p === v ? '' : v;
      else {
        const n = +v;
        F[k] = F[k] === n ? -1 : n;
      }
      render();
    };
    const setW = (w) => {
      F.w = w;
      render();
    };
    cv.addEventListener('click', (e) => {
      const t = e.target.closest('[data-k]');
      if (t) {
        act(t.dataset.k, t.dataset.k === 'p' ? t.dataset.v : t.dataset.i);
        return;
      }
      const n = e.target.closest('[data-nav]');
      if (n) {
        go(pgI + +n.dataset.nav);
        return;
      }
      const g = e.target.closest('[data-go]');
      if (g) {
        go(+g.dataset.go);
        return;
      }
      const sl = e.target.closest('[data-sl]');
      if (sl) {
        const r = sl.getBoundingClientRect(),
          w = Math.min(3, Math.floor(((e.clientX - r.left) / r.width) * 4));
        setW(F.w === w ? -1 : w);
      }
    });
    cv.addEventListener('keydown', (e) => {
      const t = e.target.closest('[data-k]');
      if (t && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        act(t.dataset.k, t.dataset.k === 'p' ? t.dataset.v : t.dataset.i);
        return;
      }
      if (e.target.closest('[data-sl]') && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        e.preventDefault();
        setW(Math.max(-1, Math.min(3, F.w + (e.key === 'ArrowRight' ? 1 : -1))));
        $('[data-sl]', cv).focus();
      }
    });
    cv.addEventListener('change', (e) => {
      if (e.target.dataset.sel === 'l') {
        F.l = +e.target.value;
        render();
      }
    });
    cv.addEventListener('input', (e) => {
      if (e.target.dataset.q) {
        q = e.target.value;
        render();
      }
    });
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.p) go(+b.dataset.p);
      else if (b.dataset.act === 'zoom') {
        zoom = !zoom;
        fit();
        tabs();
        fit();
      } else if (b.dataset.act === 'clear') {
        F.l = F.w = F.d = -1;
        F.p = '';
        q = '';
        render();
      }
    });
    new ResizeObserver(() => {
      fit();
      const zb = $('[data-act="zoom"]', bar);
      if (zb) zb.hidden = !canZ;
    }).observe(wrap);
    go(0);
    /* demonstração automática */
    let tm = null,
      on = false,
      step = 0,
      user = false;
    const note = $('#ed-n');
    const SEQ = [
      () => go(0),
      () => go(1),
      () => setW(2),
      () => setW(-1),
      () => go(2),
      () => {
        q = 'cerv';
        render();
      },
      () => {
        q = '';
        render();
      },
      () => act('p', 'Premium'),
      () => act('p', 'Premium'),
      () => go(3),
      () => act('d', 5),
      () => act('d', 5),
      () => {
        F.l = STORES.reduce((b, s, i) => (s.sz > STORES[b].sz ? i : b), 0);
        render();
      },
      () => {
        F.l = -1;
        render();
      },
    ];
    const tick = () => {
      if (!on || user) return;
      SEQ[step % SEQ.length]();
      step++;
      tm = setTimeout(tick, 2600);
    };
    const stop = (e) => {
      if (e && e.isTrusted === false) return;
      if (user) return;
      user = true;
      clearTimeout(tm);
      note.textContent =
        'Você está no controle. Use as setas, troque a loja ou o período e toque nas barras para filtrar.';
    };
    ['pointerdown', 'keydown', 'wheel'].forEach((ev) => ed.addEventListener(ev, stop, { passive: true }));
    document.addEventListener('route', (e) => {
      on = e.detail === 'p/encarte';
      clearTimeout(tm);
      if (on && !user && !still) tm = setTimeout(tick, 1800);
    });
  }
}
/* explosão de vendas: réplica da tela Fluxo automático */
{
  const box = $('#exp');
  if (box) {
    const LOJAS = ['Loja 01', 'Loja 02', 'Loja 03', 'Loja 04', 'Loja 05', 'Loja 06'];
    const BASE = {
      'ana.souza@exemplo.com': { nome: 'Ana Souza', ativo: 1, lojas: [0, 2] },
      'bruno.lima@exemplo.com': { nome: 'Bruno Lima', ativo: 1, lojas: [1] },
      'carla.mendes@exemplo.com': { nome: 'Carla Mendes', ativo: 0, lojas: [0] },
      'diego.rocha@exemplo.com': { nome: 'Diego Rocha', ativo: 1, lojas: [0] },
      'fabio.nunes@exemplo.com': { nome: 'Fábio Nunes', ativo: 1, lojas: [0, 1] },
      'gabriela.reis@exemplo.com': { nome: 'Gabriela Reis', ativo: 1, lojas: [3] },
    };
    const esc = (s) =>
      String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const sel = $('#exp-l'),
      inp = $('#exp-e'),
      tv = $('#exp-tv'),
      txt = $('#exp-plan'),
      st = $('#exp-h'),
      bx = $('#exp-x'),
      ba = $('#exp-a'),
      dlg = $('#exp-dlg'),
      pf = $('#exp-pf'),
      pt = $('#exp-pt'),
      pp = $('#exp-pp');
    sel.innerHTML = LOJAS.map((l, i) => `<option value="${i}">${l}</option>`).join('');
    const d0 = new Date(),
      dd = (d) =>
        String(d.getDate()).padStart(2, '0') +
        '/' +
        String(d.getMonth() + 1).padStart(2, '0') +
        '/' +
        d.getFullYear(),
      add = (n) => {
        const d = new Date(d0);
        d.setDate(d.getDate() + n);
        return d;
      };
    $('#exp-d1').textContent = dd(add(1));
    $('#exp-d2').textContent = dd(add(4));
    $('#exp-d3').textContent = dd(add(6));
    const nomeEmail = (e) =>
      e
        .split('@')[0]
        .split(/[._-]/)
        .filter(Boolean)
        .map((p) => p[0].toUpperCase() + p.slice(1))
        .join(' ');
    const STX = {
      ok: 'OK - já tem acesso à loja, será adicionado',
      novo: 'NOVO - será criado com senha e grupo padrão',
      sem_filial: 'SEM LOJA - receberá a filial, será reativado e adicionado',
      inativo: 'INATIVO - será reativado e adicionado',
      invalido: 'E-mail inválido',
    };
    let L = [],
      cur = -1,
      P = null;
    const situ = (e) => {
      const k = e.toLowerCase();
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(k)) return { st: 'invalido' };
      const u = BASE[k];
      if (!u) return { st: 'novo', nome: nomeEmail(k) };
      if (!u.ativo) return { st: 'inativo', nome: u.nome };
      return { st: u.lojas.includes(+sel.value) ? 'ok' : 'sem_filial', nome: u.nome };
    };
    const draw = () => {
      tv.innerHTML =
        L.map(
          (r, i) =>
            `<div class="xw-tr${i === cur ? ' sel' : ''}" role="row" data-i="${i}"><span role="cell">${esc(r.e)}</span><span role="cell">${esc(STX[r.st])}</span></div>`
        ).join('') + '<div class="xw-tr nil"></div>'.repeat(Math.max(0, 7 - L.length));
      st.textContent = L.length
        ? `${L.length} usuário${L.length > 1 ? 's' : ''} na lista.`
        : 'Página carregada.';
    };
    const invalidar = () => {
      if (P) {
        P = null;
        bx.disabled = true;
        txt.textContent = '';
      }
    };
    const addE = (e) => {
      e = e.trim();
      if (!e || L.some((r) => r.e.toLowerCase() === e.toLowerCase())) return;
      L.push({ e, ...situ(e) });
      invalidar();
      draw();
    };
    [
      'ana.souza@exemplo.com',
      'bruno.lima@exemplo.com',
      'carla.mendes@exemplo.com',
      'diego.rocha@exemplo.com',
      'elisa.prado@exemplo.com',
    ].forEach(addE);
    $('#exp-ad').addEventListener('click', () => {
      addE(inp.value);
      inp.value = '';
      inp.focus();
    });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        addE(inp.value);
        inp.value = '';
      }
    });
    $('#exp-rm').addEventListener('click', () => {
      if (cur < 0) return;
      L.splice(cur, 1);
      cur = -1;
      invalidar();
      draw();
    });
    tv.addEventListener('click', (e) => {
      const r = e.target.closest('.xw-tr[data-i]');
      if (!r) return;
      cur = +r.dataset.i === cur ? -1 : +r.dataset.i;
      draw();
    });
    sel.addEventListener('change', () => {
      L = L.map((r) => ({ e: r.e, ...situ(r.e) }));
      invalidar();
      draw();
    });
    $('#exp-tn').addEventListener('input', invalidar);
    $('#exp-n').addEventListener('input', invalidar);
    $('#exp-pl').addEventListener('click', () => {
      $('#exp-plf').textContent = 'leads_feirao.xlsx';
    });
    const dt = () => {
      const d = d0;
      return (
        String(d.getDate()).padStart(2, '0') + String(d.getMonth() + 1).padStart(2, '0') + d.getFullYear()
      );
    };
    ba.addEventListener('click', () => {
      if (!L.length) {
        st.textContent = 'Adicione pelo menos um e-mail.';
        return;
      }
      const ev = `${$('#exp-n').value.trim() || 'Evento'} ${dt()}`,
        tn = $('#exp-tn').value.trim() || `${ev} Time`;
      const g = (k) => L.filter((r) => r.st === k);
      P = { ev, tn, ok: L.filter((r) => r.st !== 'invalido') };
      const ln = [
        `Evento a ser criado: ${ev}`,
        `Time a ser criado: ${tn} (${tn.length} caracteres)`,
        '',
        'Usuários sem acesso à loja ou inativos são desativados e reativados antes de entrar no time.',
        '',
        `Serão adicionados ao time (${g('ok').length}):`,
        ...g('ok').map((r) => `  - ${r.e} (${r.nome})`),
        '',
        `Receberão acesso à loja e serão adicionados (${g('sem_filial').length}):`,
        ...g('sem_filial').map((r) => `  - ${r.e} (${r.nome})`),
        '',
        `Serão criados como novo usuário (${g('novo').length}):`,
        ...g('novo').map((r) => `  - ${r.e} -> nome sugerido: ${r.nome}`),
        '',
        `Inativos: serão reativados e adicionados (${g('inativo').length}):`,
        ...g('inativo').map((r) => `  - ${r.e} (${r.nome})`),
      ];
      if (g('invalido').length)
        ln.push(
          '',
          `E-mails inválidos, ficam de fora (${g('invalido').length}):`,
          ...g('invalido').map((r) => `  - ${r.e}`)
        );
      txt.textContent = ln.join('\n');
      bx.disabled = !P.ok.length;
      st.textContent = 'Análise concluída. Revise antes de executar.';
    });
    bx.addEventListener('click', () => {
      if (!P) return;
      const loja = LOJAS[+sel.value];
      const steps = [
        [8, 'Abrindo a plataforma...'],
        [22, `Criando o evento ${P.ev} na ${loja}...`],
        [38, 'Criando o time e ligando ao evento...'],
        ...P.ok.map((r, i) => [
          45 + Math.round((45 * (i + 1)) / P.ok.length),
          `${r.nome}: ${r.st === 'novo' ? 'criando usuário e ' : r.st === 'ok' ? '' : 'ajustando acesso e '}adicionando ao time...`,
        ]),
        [96, 'Conferindo eventos duplicados...'],
        [100, 'Concluído.'],
      ];
      dlg.hidden = false;
      bx.disabled = ba.disabled = true;
      st.textContent = 'Executando (criando evento, time e usuários)...';
      const T = still ? 0 : 420;
      steps.forEach(([p, t], i) =>
        setTimeout(
          () => {
            pf.style.width = p + '%';
            pp.textContent = p + '%';
            pt.textContent = t;
            if (i === steps.length - 1)
              setTimeout(
                () => {
                  dlg.hidden = true;
                  ba.disabled = false;
                  txt.textContent = [
                    `Evento criado: ${P.ev}`,
                    `Time criado: ${P.tn}`,
                    `Usuários no time: ${P.ok.length}`,
                    'Nenhum evento duplicado encontrado.',
                    $('#exp-plf').textContent.endsWith('.xlsx')
                      ? 'Planilha de leads enviada com o Id do Evento preenchido.'
                      : 'Sem planilha de leads.',
                  ].join('\n');
                  st.textContent = 'Fluxo concluído.';
                  P = null;
                },
                T ? 600 : 0
              );
          },
          T * (i + 1)
        )
      );
    });
    draw();
    const fit = $('.xw-fit', box),
      win = $('.xw', box);
    const sc = () => {
      const s = Math.min(1, fit.clientWidth / 1280);
      win.style.transform = `scale(${s})`;
      fit.style.height = 760 * s + 'px';
    };
    onSize(fit, sc);
    sc();
  }
}

/* comparação de modelos */
{
  const box = $('#dg');
  if (box) {
    const M = [
      ['KNN', [0.71, 0.75, 0.69, 0.72]],
      ['Árvore de decisão', [0.75, 0.82, 0.69, 0.75]],
      ['Regressão logística', [0.75, 0.82, 0.69, 0.75]],
      ['Rede neural (MLP)', [0.71, 0.75, 0.69, 0.72]],
      ['Random forest', [0.71, 0.75, 0.69, 0.72]],
    ];
    const NM = ['acurácia', 'precisão', 'recall', 'F1'];
    const draw = (k) => {
      const v = M.map(([n, a]) => [n, a[k]]).sort((a, b) => b[1] - a[1]),
        top = v[0][1];
      $('#dg-b').innerHTML = v
        .map(
          ([n, x]) =>
            `<div class="dgr${x === top ? ' top' : ''}"><span>${n}</span><div><i style="width:${(x * 100).toFixed(0)}%"></i></div><b>${fmt(x * 100, 0)}%</b></div>`
        )
        .join('');
      const best = v.filter((x) => x[1] === top).map((x) => x[0]);
      $('#dg-r').textContent =
        best.length === M.length
          ? `Todos empatam em ${NM[k]}: ${fmt(top * 100, 0)}%.`
          : `${best.join(' e ')} ${best.length > 1 ? 'ficam' : 'fica'} na frente em ${NM[k]}, com ${fmt(top * 100, 0)}%.`;
    };
    $('#dg-m').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      $$('#dg-m button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw(+b.dataset.m);
    });
    draw(0);
  }
}

/* atalho para o conteúdo */
{
  const sk = $('#skip');
  if (sk)
    sk.addEventListener('click', (e) => {
      e.preventDefault();
      const r = $$('[data-route]').find((x) => !x.hidden),
        h = r && r.querySelector('h1');
      if (h) h.focus();
    });
}
/* Início: o ponto final do título pula palavra por palavra até o lugar dele toda vez que o
   Início abre, e cada palavra reage quando é tocada. Roda mesmo com "reduzir movimento" ligado
   no sistema (pedido do Guilherme, 17/12/2026). Usa GSAP e SplitText (assets/bibliotecas).
   O título tem data-noi18n: a tradução dele é feita aqui, porque o SplitText separa as palavras. */
(() => {
  const h1 = $('#h-home'),
    hpt = h1 && $('.hpt', h1),
    hl = h1 && $('.hl', h1),
    dot = h1 && $('.hdot', h1),
    ball = dot && dot.firstElementChild;
  if (!hpt || !hl || !ball) return;
  const G = window.gsap,
    S = window.SplitText,
    vivo = !!(G && S),
    pt = [hpt.textContent, hl.textContent],
    en = () => document.documentElement.lang === 'en',
    tr = (s) => (en() && (window.__I18N || {})[s]) || s;
  if (vivo) {
    G.registerPlugin(S);
    h1.classList.add('vivo');
  }
  let split = null,
    intro = null,
    hop = null;

  const reset = () => {
    [intro, hop].forEach((t) => t && t.kill());
    intro = hop = null;
    if (!vivo) return;
    G.set([dot, ball], { clearProps: 'transform,opacity' });
    if (split) G.set(split.words, { clearProps: 'transform' });
  };
  const render = () => {
    const tocando = !!intro;
    reset();
    if (split) split.revert();
    hpt.textContent = tr(pt[0]);
    hl.textContent = tr(pt[1]);
    split = vivo ? S.create([hpt, hl], { type: 'words', wordsClass: 'hw', tag: 'span' }) : null;
    if (tocando) go();
  };

  /* lugar de pouso em cima de cada palavra, medido a partir do lugar do ponto */
  const fs = () => parseFloat(getComputedStyle(h1).fontSize);
  const base = () => {
    const r = dot.getBoundingClientRect();
    return { cx: r.left + r.width / 2, top: r.top };
  };
  const spot = (w, b0, f) => {
    const r = w.getBoundingClientRect(),
      alta = /[A-ZÀ-Ýbdfhiklt0-9áàâãéêíóôõú]/.test(w.textContent);
    return { x: r.left + r.width / 2 - b0.cx, y: r.top - b0.top - f * (alta ? 0.74 : 0.56) };
  };

  /* um pulo de a até b a partir de "at" na linha do tempo; devolve o momento do pouso */
  const pouso = (tl, at, f, w) => {
    tl.to(ball, { scaleX: 1.32, scaleY: 0.72, duration: 0.07, ease: 'power1.out' }, at).to(
      ball,
      { scaleX: 1, scaleY: 1, duration: 0.24, ease: 'power2.out' },
      at + 0.07
    );
    if (w) tl.to(w, { y: f * 0.06, duration: 0.09, ease: 'power1.out', yoyo: true, repeat: 1 }, at);
    return at;
  };
  const pulo = (tl, a, b, at, f, w) => {
    const dist = Math.hypot(b.x - a.x, b.y - a.y),
      dur = 0.3 + (Math.min(dist, 600) / 600) * 0.22,
      alto = Math.min(a.y, b.y) - (f * 0.5 + Math.min(dist * 0.14, f * 0.7));
    tl.to(dot, { x: b.x, duration: dur, ease: 'none' }, at)
      .to(ball, { y: alto, duration: dur / 2, ease: 'power2.out' }, at)
      .to(ball, { y: b.y, duration: dur / 2, ease: 'power2.in' }, at + dur / 2)
      .to(ball, { scaleX: 0.9, scaleY: 1.12, duration: dur * 0.22, ease: 'power1.in' }, at + dur * 0.78);
    return pouso(tl, at + dur, f, w);
  };

  const play = () => {
    if (!vivo || h1.offsetParent === null || !split) return;
    reset();
    const ws = split.words,
      f = fs(),
      b0 = base();
    if (ws.length < 2) return;
    const pts = ws.map((w) => spot(w, b0, f));
    pts.push({ x: 0, y: 0 });
    G.set(dot, { x: pts[0].x });
    G.set(ball, { y: pts[0].y - f * 1.6, opacity: 0, transformOrigin: '50% 85%' });
    const tl = (intro = G.timeline({ delay: 0.35, onComplete: () => (intro = null) }));
    tl.to(ball, { opacity: 1, duration: 0.3, ease: 'none' }, 0)
      .to(ball, { y: pts[0].y, duration: 0.5, ease: 'power2.in' }, 0);
    let at = pouso(tl, 0.5, f, ws[0]);
    for (let i = 1; i < pts.length; i++) at = pulo(tl, pts[i - 1], pts[i], at, f, ws[i]);
    tl.to(ball, { scaleX: 1.12, scaleY: 0.9, duration: 0.12, ease: 'sine.inOut', yoyo: true, repeat: 1 }, at + 0.3);
  };

  /* toque numa palavra: o ponto vai até ela, a palavra pula, e o ponto volta para o lugar */
  const toque = (w) => {
    if (intro) intro.progress(1);
    if (hop) hop.progress(1);
    const f = fs(),
      b0 = base(),
      p = spot(w, b0, f),
      casa = { x: 0, y: 0 },
      tl = (hop = G.timeline({ onComplete: () => (hop = null) }));
    G.set(ball, { transformOrigin: '50% 85%' });
    const at = pulo(tl, casa, p, 0, f, null);
    tl.to(w, { y: -f * 0.2, duration: 0.2, ease: 'power2.out' }, at + 0.04)
      .to(w, { y: 0, duration: 0.55, ease: 'bounce.out' }, at + 0.24)
      .to(w, { rotation: -4, duration: 0.1, ease: 'sine.out', yoyo: true, repeat: 1 }, at + 0.04);
    pulo(tl, p, casa, at + 0.12, f, null);
  };

  render();
  document.addEventListener('idioma', render);
  if (!vivo) return;
  addEventListener('resize', () => {
    if (intro) intro.progress(1);
    if (hop) hop.progress(1);
  });
  h1.addEventListener('click', (e) => {
    const w = e.target.closest('.hw'),
      sel = getSelection();
    if (w && (!sel || sel.isCollapsed)) toque(w);
  });
  h1.addEventListener('pointerover', (e) => {
    const w = e.pointerType === 'mouse' && e.target.closest('.hw');
    if (w && !intro && !hop) G.to(w, { y: -fs() * 0.05, duration: 0.2, ease: 'power2.out', overwrite: 'auto' });
  });
  h1.addEventListener('pointerout', (e) => {
    const w = e.pointerType === 'mouse' && e.target.closest('.hw');
    if (w && !w.contains(e.relatedTarget) && !hop)
      G.to(w, { y: 0, duration: 0.3, ease: 'power2.out', overwrite: 'auto' });
  });
  /* roda quando o título aparece de fato na tela e a página terminou de carregar: ao carregar
     ou recarregar, ao voltar para o Início, ao voltar pelo histórico e quando a aba ou a prévia
     fica visível. Enquanto espera o carregamento, o ponto fica escondido para não aparecer parado
     e depois sumir. */
  let armado = false,
    visivel = false;
  const go = () => {
    if (!vivo) return;
    if (document.hidden || !visivel) {
      armado = true;
      return;
    }
    armado = false;
    pronto.then(() => requestAnimationFrame(() => requestAnimationFrame(play)));
  };
  new IntersectionObserver((es) => {
    visivel = es[es.length - 1].isIntersecting;
    if (visivel && armado) go();
  }).observe(h1);
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && armado) go();
  });
  addEventListener('pageshow', (e) => {
    if (e.persisted) go();
  });
  let rota = h1.offsetParent !== null ? '' : '-';
  document.addEventListener('route', (e) => {
    const antes = rota;
    rota = e.detail;
    if (rota === '' && antes !== '') go();
    else if (rota !== '') {
      armado = false;
      reset();
    }
  });
  if (h1.offsetParent !== null) {
    armado = true;
    if (split && split.words.length >= 2) G.set(ball, { opacity: 0 });
  }
})();
/* Números do Início: contam a partir do 0 toda vez que o Início abre, mas só quando aparecem
   de fato na tela e a página terminou de carregar. Se em 5 segundos (contados a partir do fim
   do carregamento) ainda não foram vistos, contam sozinhos (pedidos do Guilherme em 17/12/2026). */
(() => {
  const dl = $('.home .stats');
  if (!dl) return;
  const nums = $$('dt b', dl)
    .map((b) => {
      const m = b.textContent.trim().match(/^(\d+)(.*)$/);
      return m ? { b, alvo: +m[1], resto: m[2] } : null;
    })
    .filter(Boolean);
  if (!nums.length) return;
  const DUR = 1400,
    ESPERA = 5000;
  let raf = 0,
    timer = 0,
    armado = false,
    forcado = false,
    visivel = false;
  const fim = () => nums.forEach((n) => (n.b.textContent = n.alvo + n.resto));
  const zera = () => nums.forEach((n) => (n.b.textContent = '0' + n.resto));
  const conta = () => {
    cancelAnimationFrame(raf);
    zera();
    const t0 = performance.now();
    const passo = (t) => {
      const p = Math.min((t - t0) / DUR, 1),
        e = 1 - Math.pow(1 - p, 3);
      nums.forEach((n) => (n.b.textContent = Math.round(n.alvo * e) + n.resto));
      if (p < 1) raf = requestAnimationFrame(passo);
    };
    raf = requestAnimationFrame(passo);
  };
  const go = () => {
    if (!PRONTO || !armado || document.hidden || !(visivel || forcado)) return;
    armado = forcado = false;
    clearTimeout(timer);
    conta();
  };
  /* prazo de 5 segundos, que só começa a correr com a página carregada */
  const inicia = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      forcado = true;
      go();
    }, ESPERA);
    go();
  };
  /* o Início abriu: zera e espera a página carregar e os números aparecerem */
  const arma = () => {
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    armado = true;
    forcado = false;
    zera();
    if (PRONTO) inicia();
  };
  pronto.then(() => {
    if (armado) inicia();
  });
  const desarma = () => {
    armado = forcado = false;
    clearTimeout(timer);
    cancelAnimationFrame(raf);
    fim();
  };
  new IntersectionObserver(
    (es) => {
      visivel = es[es.length - 1].intersectionRatio >= 0.5;
      go();
    },
    { threshold: [0, 0.5] }
  ).observe(dl);
  document.addEventListener('visibilitychange', go);
  addEventListener('pageshow', (e) => {
    if (e.persisted && dl.offsetParent !== null) arma();
  });
  let rota = dl.offsetParent !== null ? '' : '-';
  document.addEventListener('route', (e) => {
    const antes = rota;
    rota = e.detail;
    if (rota === '' && antes !== '') arma();
    else if (rota !== '') desarma();
  });
  if (dl.offsetParent !== null) arma();
})();
/* Início: a seção "Os projetos, de relance" entra com fade-in quando aparece na tela, depois
   que a página termina de carregar, toda vez que o Início abre ou recarrega. Roda mesmo com "reduzir movimento" ligado no sistema (pedido
   do Guilherme, 17/12/2026). O estilo fica em estilos/32-entrada-da-vitrine.css. */
(() => {
  const sec = $('.home #vitrine');
  if (!sec || !('IntersectionObserver' in window)) return;
  let armado = false,
    visivel = false;
  const go = () => {
    if (!PRONTO || !armado || document.hidden || !visivel) return;
    armado = false;
    sec.classList.add('vit-in');
  };
  const arma = () => {
    sec.classList.remove('vit-in');
    sec.classList.add('vit-fora');
    armado = true;
    requestAnimationFrame(() => requestAnimationFrame(go));
  };
  new IntersectionObserver(
    (es) => {
      visivel = es[es.length - 1].intersectionRatio >= 0.12;
      go();
    },
    { threshold: [0, 0.12] }
  ).observe(sec);
  document.addEventListener('visibilitychange', go);
  pronto.then(go);
  addEventListener('pageshow', (e) => {
    if (e.persisted && sec.offsetParent !== null) arma();
  });
  let rota = sec.offsetParent !== null ? '' : '-';
  document.addEventListener('route', (e) => {
    const antes = rota;
    rota = e.detail;
    if (rota === '' && antes !== '') arma();
    else if (rota !== '') armado = false;
  });
  if (sec.offsetParent !== null) arma();
})();
}/* v21: visualizador das páginas do PDF; v26: zoom na página em foco e anexos dos e-mails */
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
/* chatbot de atendimento no WhatsApp: simulação do fluxo, com dados inventados */
{
  const q = (s, r = document) => r.querySelector(s);
  const box = q('#wa');
  if (box) {
    const log = q('#wa-log'),
      opts = q('#wa-opts'),
      form = q('#wa-f'),
      inp = q('#wa-t'),
      mapa = q('#wa-map'),
      vars = q('#wa-vars'),
      crm = q('#wa-crm'),
      st = q('#wa-st');
    const esc = (s) =>
      String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const MODELOS = [
      'Hatch compacto',
      'Sedã compacto',
      'SUV compacto',
      'SUV médio',
      'SUV grande',
      'Elétrico',
      'Utilitário',
    ];
    const TIME = { novos: 'Novos', semi: 'Seminovos', vd: 'Venda direta', serv: 'Serviços' };
    let S,
      wait = null,
      quando = { d: 2, h: 10 },
      origem = 'wpp',
      seq = 0;
    const hhmm = () => {
      const m = String(10 + (seq % 40)).padStart(2, '0');
      return `${String(quando.h).padStart(2, '0')}:${m}`;
    };
    function setVar(k, v) {
      S.v[k] = v;
      drawVars();
    }
    function drawVars() {
      const L = [
        ['setor', 'opcao'],
        ['modelo', 'modelo'],
        ['câmbio', 'cambio'],
        ['ano', 'ano'],
        ['faixa de preço', 'faixa'],
        ['serviço', 'servico'],
        ['data', 'data'],
        ['horário', 'horario'],
        ['dia da semana', 'dia'],
        ['hora', 'hora'],
        ['etiqueta', 'etiqueta'],
        ['lembretes', 'espera'],
      ];
      const r = L.filter(([, k]) => S.v[k] != null && S.v[k] !== '');
      vars.innerHTML = r.length
        ? r.map(([n, k]) => `<div><dt>${n}</dt><dd>${esc(S.v[k])}</dd></div>`).join('')
        : '<div><dt>nada ainda</dt><dd>—</dd></div>';
    }
    function act(t) {
      const li = document.createElement('li');
      li.textContent = t;
      crm.appendChild(li);
    }
    function node(n) {
      S.path.add(n);
      S.cur = n;
      mapa.querySelectorAll('[data-n]').forEach((e) => {
        e.classList.toggle('on', e.dataset.n === n);
        e.classList.toggle('seen', S.path.has(e.dataset.n) && e.dataset.n !== n);
      });
    }
    function msg(who, html) {
      seq++;
      const d = document.createElement('div');
      d.className = 'wab ' + who;
      d.innerHTML = `<p>${html}</p><time>${hhmm()}</time>`;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
      requestAnimationFrame(() => (log.scrollTop = log.scrollHeight));
    }
    function bot(html) {
      msg('b', html);
    }
    function me(t) {
      msg('u', esc(t));
    }
    /* pergunta com opções numeradas (o cliente clica ou digita o número) */
    function ask(html, list, cb) {
      bot(html + '<br>' + list.map((o, i) => `<b>${i + 1}</b> ${esc(o)}`).join('<br>'));
      wait = { list, cb, html };
      opts.innerHTML = list.map((o, i) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join('');
      inp.placeholder = 'Digite o número da opção';
      inp.disabled = false;
    }
    /* pergunta aberta */
    function askText(html, ex, cb) {
      bot(html);
      wait = { text: true, cb };
      opts.innerHTML = ex
        ? `<button type="button" class="ex" data-ex="${esc(ex)}">Responder “${esc(ex)}”</button>`
        : '';
      inp.placeholder = 'Digite a resposta';
      inp.disabled = false;
    }
    function stop() {
      wait = null;
      opts.innerHTML = '';
      inp.disabled = true;
      inp.placeholder = 'Conversa com o time';
    }
    function answer(raw) {
      const t = raw.trim();
      if (!t || !wait) return;
      const w = wait;
      me(t);
      if (w.text) {
        wait = null;
        opts.innerHTML = '';
        setTimeout(() => w.cb(t), 350);
        return;
      }
      let i = w.list.findIndex((o) => o.toLowerCase() === t.toLowerCase());
      if (i < 0 && /^\d+$/.test(t)) i = +t - 1;
      if (i < 0 || i >= w.list.length) {
        wait = null;
        opts.innerHTML = '';
        setTimeout(() => {
          bot('Por favor, digite só o número da opção na lista que vou reenviar abaixo, ok? ⬇');
          ask(w.html, w.list, w.cb);
        }, 350);
        return;
      }
      wait = null;
      opts.innerHTML = '';
      setTimeout(() => w.cb(w.list[i], i), 350);
    }
    opts.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !wait) return;
      answer(b.dataset.ex != null ? b.dataset.ex : wait.list[+b.dataset.i]);
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = inp.value;
      inp.value = '';
      answer(v);
    });

    function menu() {
      node('menu');
      setVar('opcao', '');
      ask(
        'Com que setor você quer falar?<br><i>Para PCD, taxista, produtor rural, CNPJ ou frota, escolha Venda direta.</i>',
        ['Novos', 'Seminovos', 'Venda direta', 'Agendar serviços', 'Consórcio', 'Peças'],
        (o, i) => {
          setVar('opcao', o);
          [novos, semi, vd, serv, setor('cons', 'Consórcio'), setor('pecas', 'Peças')][i]();
        }
      );
    }
    function novos() {
      node('novos');
      ask('Certo! Qual modelo te interessa?', MODELOS, (o) => {
        setVar('modelo', o);
        modelo();
      });
    }
    function modelo() {
      ask(
        `Vamos lá! O que você quer saber sobre o <b>${esc(S.v.modelo)}</b>?`,
        ['Características', 'Falar com vendedor', 'Trocar modelo', 'Voltar ao menu'],
        (o, i) => {
          if (i === 0) {
            bot(
              `O ${esc(S.v.modelo)} em resumo: versões, motor, câmbio e itens de série. <i>(ficha de exemplo)</i>`
            );
            setTimeout(modelo, 500);
          } else if (i === 1) hand('novos');
          else if (i === 2) novos();
          else menu();
        }
      );
    }
    function semi() {
      node('semi');
      askText(
        'Ótimo! Nossos seminovos têm garantia e procedência. Qual modelo você procura? 💡 Escreva tudo numa mensagem só.',
        'SUV automático',
        (t) => {
          setVar('modelo', t);
          ask('Qual câmbio você prefere?', ['Manual', 'Automático', 'CVT'], (o) => {
            setVar('cambio', o);
            askText('Certo, de que ano, mais ou menos?', '2022', (t2) => {
              setVar('ano', t2);
              ask(
                'Para fechar, qual a faixa de preço?',
                ['Até R$ 60 mil', 'De R$ 60 a 90 mil', 'De R$ 90 a 130 mil', 'Acima de R$ 130 mil'],
                (o2) => {
                  setVar('faixa', o2);
                  ask(
                    'Estamos separando as melhores opções com essas informações. Para conhecer os carros, fale com um vendedor.',
                    ['Falar com vendedor', 'Voltar ao menu'],
                    (o3, i) => (i === 0 ? hand('semi') : menu())
                  );
                }
              );
            });
          });
        }
      );
    }
    function vd() {
      node('vd');
      ask(
        'Você é PCD (pessoa com deficiência), produtor rural, taxista ou empresa (CNPJ)?',
        ['Sim', 'Não'],
        (o, i) => {
          if (i === 0) hand('vd');
          else {
            bot(
              'Sem problema! Para compra como pessoa física, o melhor caminho é o setor de Novos ou de Seminovos.'
            );
            setTimeout(menu, 500);
          }
        }
      );
    }
    function serv() {
      node('serv');
      ask(
        'Qual serviço você quer agendar?',
        ['Recall', 'Revisão periódica', 'Diagnóstico', 'Troca de óleo', 'Voltar ao menu'],
        (o, i) => {
          if (i === 4) return menu();
          setVar('servico', o);
          askText(
            'Me diga a marca e o modelo do carro. 💡 Escreva tudo numa mensagem só.',
            'Sedã compacto 2021',
            (t) => {
              setVar('modelo', t);
              if (i === 0 || i === 2) return hand('serv');
              askText(
                'Para qual data? <i>Use o formato dd/mm/aaaa, mesmo sem certeza do dia.</i> 😉',
                '20/12/2026',
                (d) => {
                  setVar('data', d);
                  askText('E o melhor horário? <i>Use o formato hh:mm.</i>', '09:30', (h) => {
                    setVar('horario', h);
                    hand('serv');
                  });
                }
              );
            }
          );
        }
      );
    }
    function setor(n, nome) {
      return () => {
        node(n);
        bot(
          `Assuntos de ${nome.toLowerCase()} são atendidos direto pelo setor responsável, que te passa as condições pelo telefone do setor. <i>(número omitido)</i>`
        );
        act('resolve a conversa');
        setVar('etiqueta', nome.toLowerCase());
        stop();
        st.textContent = 'conversa resolvida';
        fim();
      };
    }
    /* entrega ao time: confere o dia e a hora antes */
    function hand(n) {
      node('hora');
      const dia = DIAS[quando.d],
        h = quando.h;
      setVar('dia', dia);
      setVar('hora', h + 'h');
      const fora = dia === 'Domingo' || (dia === 'Sábado' && (h < 9 || h >= 13)) || h < 9 || h >= 18;
      setVar('etiqueta', { novos: 'novos', semi: 'seminovos', vd: 'venda_direta', serv: 'servicos' }[n]);
      act('etiqueta: ' + S.v.etiqueta);
      act('time: ' + TIME[n]);
      setTimeout(() => {
        if (fora) {
          node('fora');
          act('abre a conversa para o time ver ao chegar');
          bot(
            'Oi! Nosso time ainda não está no horário, mas recebemos a sua mensagem e logo voltamos para te atender! 🙌<br><br>Atendemos de segunda a sexta, das 9h às 18h, e aos sábados, das 9h às 13h.'
          );
          st.textContent = 'fora do horário';
        } else {
          node('vend');
          act('transfere ao time de ' + TIME[n]);
          bot(
            '<b>Já transferi você…</b><br><br>⏳ Pode usar o celular normalmente. Assim que o vendedor estiver livre, ele te chama aqui.'
          );
          st.textContent = 'na fila do time de ' + TIME[n];
        }
        stop();
        espera();
      }, 500);
    }
    function espera() {
      opts.innerHTML = '<button type="button" class="ex" id="wa-sil">Simular cliente sem responder</button>';
      q('#wa-sil').onclick = () => {
        node('espera');
        const n = (S.v.espera || 0) + 1;
        setVar('espera', n);
        if (n >= 3) {
          bot('Caso não haja respostas nas próximas horas, este atendimento será encerrado por inatividade.');
          act('encerra por inatividade');
          opts.innerHTML = '';
          fim();
        } else
          bot(
            n === 1
              ? 'Oi! Continuo por aqui, é só responder quando puder. 🙂'
              : 'Ainda está aí? Se quiser, é só mandar uma mensagem.'
          );
      };
    }
    function fim() {
      opts.insertAdjacentHTML(
        'beforeend',
        '<button type="button" class="ex" id="wa-nv">Começar de novo</button>'
      );
      q('#wa-nv').onclick = start;
    }

    function start() {
      S = { v: {}, path: new Set(), cur: '' };
      seq = 0;
      wait = null;
      log.innerHTML = '';
      crm.innerHTML = '';
      opts.innerHTML = '';
      st.textContent = 'assistente virtual';
      inp.disabled = false;
      inp.value = '';
      drawVars();
      node('ent');
      if (origem === 'ad') {
        me('Olá! Vi o anúncio do SUV zero km no Instagram e queria mais informações. (link do anúncio)');
        setTimeout(() => {
          act('mensagem de anúncio: lê as palavras-chave');
          act('achou "zero km": vai para o time de Novos');
          setVar('opcao', 'Novos (anúncio)');
          node('priv');
          bot('Ao continuar esta conversa, você concorda com a nossa Política de Privacidade 🔒');
          setTimeout(() => {
            bot(
              'Olá! Que bom te receber aqui 🙂 Vi que você veio pelo nosso anúncio de zero km. Vou te passar direto para o time de Novos.'
            );
            node('novos');
            setVar('modelo', 'SUV (do anúncio)');
            setTimeout(() => hand('novos'), 500);
          }, 500);
        }, 450);
        return;
      }
      me('Oi, boa tarde!');
      setTimeout(() => {
        node('priv');
        bot('Ao continuar esta conversa, você concorda com a nossa Política de Privacidade 🔒');
        setTimeout(() => {
          bot(
            'Olá! Tudo bem? 🙂 Que bom te receber aqui. Sou a assistente virtual da concessionária e vou te ajudar neste atendimento. 🚗'
          );
          setTimeout(menu, 400);
        }, 400);
      }, 400);
    }
    function seg(id, fn) {
      const g = q(id);
      g.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
        fn(b);
        start();
      });
    }
    seg('#wa-when', (b) => {
      quando = { d: +b.dataset.d, h: +b.dataset.h };
    });
    seg('#wa-src', (b) => {
      origem = b.dataset.s;
    });
    q('#wa-re').addEventListener('click', start);
    start();
  }
}
/* IA de ligação: simulação do roteiro, com dados inventados */
{
  const q = (s, r = document) => r.querySelector(s);
  const box = q('#lg');
  if (box) {
    const log = q('#lg-log'),
      opts = q('#lg-opts'),
      mapa = q('#lg-map'),
      rule = q('#lg-rule'),
      out = q('#lg-out'),
      st = q('#lg-st'),
      pan = q('#lg-pan'),
      cn = q('#lg-cn');
    const esc = (s) =>
      String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const DIAS = ['doze', 'treze', 'quatorze'];
    let H,
      hoje = 0,
      tentou = false,
      busy = false,
      T = 0;
    /* painel do evento: toda fala lê daqui */
    const P = (k) => {
      const i = pan.querySelector(`[data-k="${k}"]`);
      return esc((i && i.value.trim()) || '');
    };
    const cli = () => P('cli') || 'cliente';
    const datas = () => 'de doze a quatorze de dezembro';
    function draw() {
      log.innerHTML = H.map(
        (m) =>
          `<div class="lgm ${m.w}"><span>${m.w === 'ia' ? P('ia') || 'Assistente' : m.w === 'cli' ? cli() : ''}</span><p>${m.f()}</p></div>`
      ).join('');
      log.scrollTop = log.scrollHeight;
      requestAnimationFrame(() => (log.scrollTop = log.scrollHeight));
      cn.textContent = pan.querySelector('[data-k="cli"]').value.trim() || 'cliente';
    }
    function ia(f) {
      H.push({ w: 'ia', f });
      draw();
    }
    function me(t) {
      H.push({ w: 'cli', f: () => esc(t) });
      draw();
    }
    function why(t) {
      rule.textContent = t;
    }
    function reg(t) {
      const li = document.createElement('li');
      li.textContent = t;
      out.appendChild(li);
    }
    function node(n) {
      mapa.querySelectorAll('[data-n]').forEach((e) => {
        const on = e.dataset.n === n;
        if (on) e.classList.add('seen');
        e.classList.toggle('on', on);
      });
    }
    /* opções do cliente: cada uma tem a fala e o que vem depois */
    function ask(list) {
      opts.innerHTML = list
        .map(([t], i) => `<button type="button" data-i="${i}">${esc(t)}</button>`)
        .join('');
      opts.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b || busy || b.dataset.i == null) return;
        const [t, fn] = list[+b.dataset.i];
        opts.innerHTML = '';
        busy = true;
        me(t);
        setTimeout(() => {
          busy = false;
          fn();
        }, 380);
      };
    }

    function e0() {
      node('e0');
      st.textContent = 'em andamento';
      reg('ligação atendida');
      ia(() => `Aqui é a ${P('ia')}, da ${P('emp')}. Consigo falar com ${cli()}?`);
      why('Antes de tudo, confere se quem atendeu é o cliente certo.');
      ask([
        ['Sou eu, pode falar', e0b],
        ['Não, é engano', errado],
        ['Agora não posso falar', retorno],
      ]);
    }
    function e0b() {
      ia(
        () =>
          `Estou ligando para te convidar para o ${P('ev')}. Vai ser uma oportunidade para conhecer os carros de perto e aproveitar as condições especiais que preparamos para você. Vamos aproveitar essa oportunidade?`
      );
      why('O nome completo do evento só aparece na abertura. Depois, a IA fala apenas "o evento".');
      ask([
        [
          'Pode ser!',
          () => {
            why('Resposta curta vale para a última pergunta: é um sim ao convite.');
            e1();
          },
        ],
        ['Que oportunidade é essa?', explica],
        ['Não tenho interesse', nao],
      ]);
    }
    function explica() {
      ia(() => `É o ${P('ev')}, com ${P('of')}. Vamos deixar sua visita confirmada?`);
      why('Perguntar do que se trata é interesse, não objeção: explica com o painel e já convida.');
      ask([
        [
          'Pode confirmar',
          () => {
            why('Aceitou a visita: vai direto para a Etapa 3, começando pela pergunta do dia.');
            e3();
          },
        ],
        ['Hum, me conta mais', e1],
      ]);
    }
    function e1() {
      node('e1');
      ia(() => `Que bacana! Aproveitando o contato, você já conhece a ${P('loja')} pessoalmente?`);
      ask([
        [
          'Já conheço',
          () => {
            ia(
              () =>
                'Ah, excelente! Então você já conhece a nossa estrutura. Aproveito para te convidar para as condições especiais do evento.'
            );
            why('Reage ao que o cliente disse antes de seguir.');
            setTimeout(e2, 450);
          },
        ],
        [
          'Ainda não',
          () => {
            ia(
              () =>
                `Então vai ser uma ótima oportunidade! O evento acontece ${datas()}, na ${P('loja')}, na ${P('end')}.`
            );
            why('Primeira visita: a IA passa datas, loja e endereço, tudo lido do painel.');
            setTimeout(e2, 450);
          },
        ],
        [
          'Tô de olho num SUV',
          () => {
            ia(
              () =>
                'Que legal! No evento você vê o SUV de perto e, se quiser, pode pedir um test-drive. A equipe da loja confirma a disponibilidade do carro.'
            );
            why(
              'Citar um modelo conta como interesse: pula para o dia da visita. O test-drive é só um convite, sem prometer carro.'
            );
            reg('cliente citou um modelo');
            setTimeout(e3, 450);
          },
        ],
      ]);
    }
    function e2() {
      node('e2');
      ia(
        () =>
          `Então aproveita, ${cli()}! No evento você vê os carros de perto, confere as ${P('of')} e conversa direto com a nossa equipe. Ficou alguma dúvida?`
      );
      ask([
        [
          'Nenhuma',
          () => {
            why('"Nenhuma" quer dizer sem dúvidas, não é recusa: segue para a Etapa 3.');
            e3();
          },
        ],
        ['Vou pensar', duvida],
        [
          'Quanto custa o carro?',
          () => {
            node('obj');
            ia(
              () =>
                'Essa é uma ótima pergunta para o nosso consultor te mostrar de pertinho no evento, com todos os detalhes. Vamos deixar sua visita confirmada?'
            );
            why('Preço, versão e ficha técnica não são passados por telefone: a pergunta vira convite.');
            retoma();
          },
        ],
        [
          'Que horas abre?',
          () => {
            node('obj');
            const h = P('hr');
            ia(() =>
              h
                ? `O evento funciona ${h}. A visita é livre, sem horário marcado. Vamos deixar sua visita confirmada?`
                : 'Esse horário a equipe da loja confirma com você. A visita é livre, sem horário marcado. Vamos deixar sua visita confirmada?'
            );
            why(
              h
                ? 'O horário vem do painel do evento.'
                : 'O horário está em branco no painel, então a IA não inventa: a equipe da loja confirma.'
            );
            retoma();
          },
        ],
        [
          'Posso levar meu cachorro?',
          () => {
            node('obj');
            ia(
              () =>
                'Essa informação eu não tenho confirmada. A equipe da loja pode te orientar sobre isso. Vamos deixar sua visita confirmada?'
            );
            why('O painel não confirma pets, então a IA não afirma nada.');
            retoma();
          },
        ],
        [
          'Você é um robô?',
          () => {
            node('obj');
            ia(
              () =>
                `Sou sim! Eu sou a ${P('ia')}, assistente virtual com inteligência artificial da ${P('emp')}. A equipe te recebe pessoalmente no evento. Vamos deixar sua visita confirmada?`
            );
            why('A IA não esconde que é uma IA e volta ao convite.');
            retoma();
          },
        ],
        ['Não quero, valeu', nao],
      ]);
    }
    function duvida() {
      node('obj');
      tentou = true;
      ia(
        () =>
          `Entendo! Só lembrando que o evento é só ${datas()}, e a visita não tem compromisso nenhum de compra. Vamos deixar sua visita confirmada?`
      );
      why('Na dúvida, reforça um ou dois benefícios do painel, sem pressionar, e tenta mais uma vez.');
      retoma();
    }
    function retoma() {
      ask([
        [
          'Pode confirmar',
          () => {
            why('Aceite do "vamos deixar sua visita confirmada?": vai direto para a Etapa 3.');
            e3();
          },
        ],
        [
          'Ainda não sei',
          () => {
            if (!tentou) duvida();
            else {
              why('Já houve uma nova tentativa e o cliente segue indeciso: encerra sem insistir.');
              nao(true);
            }
          },
        ],
        ['Não, valeu', nao],
      ]);
    }
    function e3() {
      node('e3');
      const rest = DIAS.slice(hoje);
      if (rest.length === 1) {
        why('Só resta um dia do evento: não pergunta, confirma com ele.');
        setTimeout(() => confirma(rest[0]), 200);
        return;
      }
      ia(
        () =>
          `Perfeito! Qual desses dias fica melhor pra você: ${rest.slice(0, -1).join(', ')} ou ${rest[rest.length - 1]} de dezembro?`
      );
      if (hoje) why('Os dias que já passaram não são oferecidos. E a IA nunca escolhe o dia pelo cliente.');
      else if (!rule.textContent.includes('Etapa 3'))
        why('A IA oferece os dias do evento e nunca escolhe pelo cliente.');
      ask(rest.map((d) => [`Dia ${d}`, () => confirma(d)]));
    }
    function confirma(d) {
      ia(
        () =>
          `Show, ${cli()}! Já confirmei sua presença no ${P('ev')}, no dia ${d} de dezembro, na ${P('loja')}.`
      );
      reg('visita confirmada: dia ' + d);
      reg('lead qualificado');
      setTimeout(() => {
        node('wpp');
        ia(() => `Os detalhes do evento já estão no seu WhatsApp, ${cli()}.`);
        reg('detalhes enviados no WhatsApp');
        ask([
          [
            'Valeu, tchau!',
            () => {
              ia(
                () =>
                  'Vai ser um prazer receber você no evento. Qualquer dúvida, é só chamar por lá. Até mais!'
              );
              why('Despedida detectada: a IA chama a função que encerra a ligação.');
              fim('ligação encerrada · visita confirmada');
            },
          ],
        ]);
      }, 500);
    }
    function retorno() {
      node('ret');
      ia(
        () =>
          `Sem problema, ${cli()}! Os detalhes do evento vão no seu WhatsApp pra você ver com calma. Qual o melhor horário pra eu te ligar de novo?`
      );
      why('Cliente ocupado: manda os detalhes no WhatsApp e combina o retorno.');
      reg('detalhes enviados no WhatsApp');
      ask([
        [
          'Amanhã às dez',
          () => {
            ia(
              () =>
                `Perfeito, ${cli()}. Entro em contato nesse horário, então. Muito obrigada pelo seu tempo e até mais!`
            );
            why('Na nova ligação, a IA recomeça sempre pela Etapa 0.');
            reg('retorno agendado: amanhã às dez');
            fim('ligação encerrada · retorno agendado');
          },
        ],
      ]);
    }
    function errado() {
      node('e0');
      ia(() => 'Ah, desculpa o engano. Obrigada pela atenção e tenha um ótimo dia. Até mais!');
      why('Não é o cliente: agradece e encerra, sem fazer o convite para outra pessoa.');
      reg('pessoa errada, sem convite');
      fim('ligação encerrada · pessoa errada');
    }
    function nao(seg) {
      node('nao');
      ia(() => `Tudo bem, ${cli()}. Obrigada pelo seu tempo e tenha um ótimo dia!`);
      if (seg !== true) why('Recusa clara: agradece e encerra, sem insistir.');
      reg('sem interesse');
      fim('ligação encerrada · sem interesse');
    }
    function fim(s) {
      reg('função: encerrar a ligação');
      st.textContent = s;
      opts.innerHTML = '<button type="button" class="ex" id="lg-nv">Ligar de novo</button>';
      q('#lg-nv').onclick = start;
    }

    function start() {
      clearTimeout(T);
      H = [];
      tentou = false;
      busy = false;
      out.innerHTML = '';
      rule.textContent = '—';
      opts.innerHTML = '';
      st.textContent = 'chamando…';
      mapa.querySelectorAll('[data-n]').forEach((e) => e.classList.remove('on', 'seen'));
      draw();
      T = setTimeout(e0, 500);
    }
    pan.addEventListener('input', draw);
    const g = q('#lg-hoje');
    g.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      hoje = +b.dataset.h;
      start();
    });
    q('#lg-re').addEventListener('click', start);
    start();
  }
}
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
/* referências: a cena pós-créditos só aparece na página de contato */
{
  const sync = () => {
    const r = location.hash.replace(/^#\/?/, '').split(/[?#]/)[0];
    document.documentElement.classList.toggle('pcon', r === 'contato');
    const pc = document.querySelector('.postcred');
    if (pc && r !== 'contato') pc.classList.remove('play');
  };
  addEventListener('hashchange', sync);
  sync();
}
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
/* referências: na troca de idioma, as letras se desfazem em poeira e se montam no outro idioma */
{
  const L = document.getElementById('lng');
  if (L && document.querySelector('.lsfx-on') && Element.prototype.animate) {
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    let busy = 0;
    /* as letras: cada caractere visível é desenhado num canvas e vira partículas */
    const SKIP = '.lng,#dsprev,.ptl,.mobnote,.lsfx,script,style,svg,canvas,textarea,input,select';
    /* tamanho real da janela, em px de CSS; vale para qualquer zoom do navegador e para o celular */
    const vp = () => ({
      W: document.documentElement.clientWidth || innerWidth,
      H: innerHeight,
    });
    /* o que o elemento deixa ver: recorte dos pais com overflow, opacidade somada e texto escondido */
    function view(el, memo) {
      if (!el || el === document.documentElement) return { l: -1e9, t: -1e9, r: 1e9, b: 1e9, op: 1, off: 0 };
      if (memo.has(el)) return memo.get(el);
      const up = view(el.parentElement, memo),
        cs = getComputedStyle(el),
        v = { l: up.l, t: up.t, r: up.r, b: up.b, op: up.op * +cs.opacity, off: up.off };
      if (cs.clip && cs.clip !== 'auto' && cs.position !== 'static' && cs.position !== 'relative') v.off = 1;
      if (
        cs.overflowX !== 'visible' ||
        cs.overflowY !== 'visible' ||
        (cs.clipPath && cs.clipPath !== 'none')
      ) {
        const b = el.getBoundingClientRect();
        if (b.width < 2 || b.height < 2) v.off = 1;
        v.l = Math.max(v.l, b.left);
        v.t = Math.max(v.t, b.top);
        v.r = Math.min(v.r, b.right);
        v.b = Math.min(v.b, b.bottom);
      }
      memo.set(el, v);
      return v;
    }
    /* elemento fixo ou grudado no topo (cabeçalho, avisos) que fica por cima do texto */
    function onTop(el, memo) {
      if (!el || el === document.body || el === document.documentElement) return 0;
      if (memo.has(el)) return memo.get(el);
      const p = getComputedStyle(el).position,
        v = p === 'fixed' || p === 'sticky' ? 1 : onTop(el.parentElement, memo);
      memo.set(el, v);
      return v;
    }
    function grab() {
      const { W, H } = vp(),
        list = [],
        els = new Set(),
        memo = new Map(),
        tops = new Map(),
        rg = document.createRange(),
        tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n,
        cnt = 0;
      while ((n = tw.nextNode()) && cnt < 2600) {
        const v = n.nodeValue;
        if (!v || !v.trim()) continue;
        const pe = n.parentElement;
        if (!pe || pe.closest(SKIP)) continue;
        rg.selectNodeContents(n);
        const bb = rg.getBoundingClientRect();
        if (!bb.width || bb.bottom < 0 || bb.top > H || bb.right < 0 || bb.left > W) continue;
        const cs = getComputedStyle(pe);
        if (cs.visibility === 'hidden') continue;
        const vw = view(pe, memo);
        if (vw.off || vw.op < 0.05 || vw.r <= vw.l || vw.b <= vw.t) continue;
        /* elemento com escala (transform): a letra é desenhada no tamanho que aparece na tela */
        const fs = parseFloat(cs.fontSize) || 16,
          ow = pe.offsetWidth,
          sc = ow ? pe.getBoundingClientRect().width / ow : 1,
          k = sc > 0.2 && Math.abs(sc - 1) > 0.02 ? sc : 1;
        const font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + fs * k + 'px ' + cs.fontFamily,
          up = cs.textTransform === 'uppercase',
          col = cs.color;
        let any = 0;
        for (let i = 0; i < v.length; i++) {
          let ch = v[i];
          const c = v.charCodeAt(i);
          if (c >= 0xd800 && c < 0xdc00) {
            ch = v.substr(i, 2);
          }
          if (/\s/.test(ch)) {
            continue;
          }
          rg.setStart(n, i);
          rg.setEnd(n, i + ch.length);
          const r = rg.getClientRects()[0];
          if (ch.length > 1) i++;
          if (!r || !r.width || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
          /* letra cortada pelo pai (carrossel, caixa com rolagem) fica de fora */
          const cx = r.left + r.width / 2,
            cy = r.top + r.height / 2;
          if (cx < vw.l || cx > vw.r || cy < vw.t || cy > vw.b) continue;
          /* letra escondida embaixo do cabeçalho fixo também fica de fora */
          const hit = document.elementFromPoint(cx, cy);
          if (
            hit &&
            hit !== pe &&
            !pe.contains(hit) &&
            !hit.contains(pe) &&
            onTop(hit, tops) &&
            !onTop(pe, tops)
          )
            continue;
          list.push({
            ch: up ? ch.toUpperCase() : ch,
            x: r.left,
            y: r.top,
            h: r.height,
            font,
            col,
            op: Math.min(1, vw.op),
          });
          any = 1;
          cnt++;
        }
        if (any) els.add(pe);
      }
      return { list, els: [...els] };
    }
    /* assinatura das posições, para saber se o texto novo ainda se mexeu depois da troca */
    const sig = (g) => {
      let s = g.list.length;
      for (const o of g.list) s = (s * 31 + Math.round(o.x) * 7 + Math.round(o.y)) % 1e9;
      return s;
    };
    function raster(g, dpr) {
      const { W, H } = vp(),
        CW = Math.round(W * dpr),
        CH = Math.round(H * dpr),
        c = document.createElement('canvas');
      c.width = CW;
      c.height = CH;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.scale(dpr, dpr);
      x.textBaseline = 'alphabetic';
      let lf = '';
      for (const o of g.list) {
        if (o.font !== lf) {
          x.font = o.font;
          lf = o.font;
        }
        const m = x.measureText(o.ch),
          as = m.fontBoundingBoxAscent || parseFloat(o.font) * 0.8,
          de = m.fontBoundingBoxDescent || parseFloat(o.font) * 0.2;
        x.fillStyle = o.col;
        x.globalAlpha = o.op;
        x.fillText(o.ch, o.x, o.y + (o.h - (as + de)) / 2 + as);
      }
      const d = x.getImageData(0, 0, CW, CH).data;
      let tot = 0;
      for (let i = 3; i < d.length; i += 32) if (d[i] > 80) tot++;
      tot *= 8;
      const st = Math.max(1, Math.round(Math.sqrt(tot / 15000))),
        ps = [];
      let x0 = CW,
        x1 = 0;
      for (let y = 0; y < CH; y += st)
        for (let xx = 0; xx < CW; xx += st) {
          const k = (y * CW + xx) * 4;
          if (d[k + 3] > 80) {
            ps.push({
              x: xx,
              y,
              c: d[k] | (d[k + 1] << 8) | (d[k + 2] << 16),
              a: d[k + 3],
              n: Math.random(),
              m: Math.random(),
            });
            if (xx < x0) x0 = xx;
            if (xx > x1) x1 = xx;
          }
        }
      return { c, ps, st, CW, CH, x0, sp: Math.max(1, x1 - x0) };
    }
    function hideText(els, on) {
      els.forEach((e) => e.classList.toggle('lsfx-t', on));
    }
    function swap(l) {
      const dpr = Math.min(2, devicePixelRatio || 1),
        A = grab(),
        RA = raster(A, dpr),
        CW = RA.CW,
        CH = RA.CH,
        cv = document.createElement('canvas');
      cv.className = 'lsfx';
      cv.setAttribute('aria-hidden', 'true');
      cv.width = CW;
      cv.height = CH;
      /* o canvas ocupa exatamente a janela medida, e não 100vw/100vh (no celular e com zoom eles diferem) */
      cv.style.width = CW / dpr + 'px';
      cv.style.height = CH / dpr + 'px';
      document.body.appendChild(cv);
      const g = cv.getContext('2d');
      const pc = document.createElement('canvas');
      pc.width = CW;
      pc.height = CH;
      const px = pc.getContext('2d'),
        img = px.createImageData(CW, CH),
        buf = new Uint32Array(img.data.buffer);
      hideText(A.els, 1);
      let B = null,
        RB = null;
      const t0 = performance.now(),
        SW = 400,
        LIFE = 620,
        JIT = 80,
        /* o idioma só troca depois que a frente de saída passou por todo o texto antigo */
        IN0 = SW + JIT + 40,
        TRAV = 460,
        K = dpr;
      const put = (x, y, s, c, a) => {
        x |= 0;
        y |= 0;
        if (x < 0 || y < 0 || x + s > CW || y + s > CH || a < 4) return;
        const v = (c | (a << 24)) >>> 0;
        for (let j = 0; j < s; j++) {
          const o = (y + j) * CW + x;
          for (let i = 0; i < s; i++) buf[o + i] = v;
        }
      };
      let gone = 0;
      /* mede o texto novo com tudo visível e volta a esconder */
      const take = () => {
        if (gone) return;
        hideText(A.els, 0);
        if (B) hideText(B.els, 0);
        const nb = grab();
        hideText(A.els, 1);
        hideText(nb.els, 1);
        if (!B || sig(nb) !== sig(B)) {
          if (B) B.els.forEach((e) => nb.els.includes(e) || e.classList.remove('lsfx-t'));
          B = nb;
          RB = raster(B, dpr);
        }
      };
      setTimeout(() => {
        window.__setLang(l);
        /* espera o layout assentar (dois quadros) e confere de novo antes da montagem começar */
        requestAnimationFrame(() => requestAnimationFrame(take));
        setTimeout(take, TRAV - 60);
      }, IN0 - 30);
      /* fim da animação; também encerra na hora se a janela mudar de tamanho ou de zoom */
      const end = () => {
        if (gone) return;
        gone = 1;
        removeEventListener('resize', end);
        hideText(A.els, 0);
        if (B) hideText(B.els, 0);
        cv.remove();
        busy = 0;
      };
      addEventListener('resize', end);
      function fr(now) {
        const t = now - t0;
        g.clearRect(0, 0, CW, CH);
        buf.fill(0);
        let live = 0;
        /* saída: a frente varre da esquerda para a direita; o que ainda não foi atingido continua nítido */
        const sa = RA.st,
          cut = RA.x0 + Math.max(0, (t - JIT) / SW) * RA.sp;
        if (t < SW + JIT) {
          g.save();
          g.beginPath();
          g.rect(cut, 0, CW - cut, CH);
          g.clip();
          g.drawImage(RA.c, 0, 0);
          g.restore();
        }
        for (const p of RA.ps) {
          const d0 = ((p.x - RA.x0) / RA.sp) * SW + p.n * JIT,
            a = (t - d0) / LIFE;
          if (a < 0) {
            if (p.x < cut) {
              put(p.x, p.y, sa, p.c, p.a);
            }
            live++;
            continue;
          }
          if (a >= 1) continue;
          live++;
          const e = (a * LIFE) / 1000,
            f = 1 - a,
            tx =
              p.x +
              K * ((50 + p.m * 150) * e + 110 * e * e + Math.sin((p.y * 0.05) / K + e * 9 + p.n * 6) * 7 * a),
            ty =
              p.y +
              K * ((-24 - p.n * 80) * e - 50 * e * e + Math.cos((p.x * 0.04) / K + e * 7 + p.m * 5) * 6 * a);
          put(tx, ty, a > 0.55 && sa > 1 ? sa - 1 : sa, p.c, p.a * f * f);
        }
        /* chegada: a poeira volta com o vento e monta as letras novas da esquerda para a direita */
        let done = 0;
        if (RB) {
          const ti = t - IN0,
            sb = RB.st,
            front = RB.x0 + Math.max(0, (ti - TRAV - JIT) / SW) * RB.sp;
          for (const p of RB.ps) {
            if (p.x < front) continue;
            const st = ((p.x - RB.x0) / RB.sp) * SW + p.n * JIT,
              a = (ti - st) / TRAV;
            if (a <= 0) continue;
            const k = Math.min(1, a),
              o = 1 - k,
              q = o * o * o;
            put(
              p.x - K * ((80 + p.m * 140) * q + Math.sin((p.y * 0.05) / K + p.n * 5) * 14 * q),
              p.y + K * ((36 + p.n * 60) * q + Math.cos((p.x * 0.04) / K + p.m * 4) * 9 * q),
              sb,
              p.c,
              p.a * Math.min(1, k * 1.6)
            );
          }
          done = ti > 0 && front >= RB.x0 + RB.sp + 1;
          px.putImageData(img, 0, 0);
          g.drawImage(pc, 0, 0);
          if (front > RB.x0) {
            g.save();
            g.beginPath();
            g.rect(0, 0, front, CH);
            g.clip();
            g.drawImage(RB.c, 0, 0);
            g.restore();
          }
        } else {
          px.putImageData(img, 0, 0);
          g.drawImage(pc, 0, 0);
        }
        if (gone) return;
        if ((done && !live) || t > 3500) {
          end();
          return;
        }
        requestAnimationFrame(fr);
      }
      requestAnimationFrame(fr);
    }
    L.addEventListener(
      'click',
      (e) => {
        const b = e.target.closest('button[data-l]');
        if (!b) return;
        const cur = document.documentElement.lang.startsWith('en') ? 'en' : 'pt',
          l = b.dataset.l;
        if (l === cur || !window.__setLang) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        if (busy) return;
        if (rm.matches) {
          window.__setLang(l);
          return;
        }
        busy = 1;
        try {
          swap(l);
        } catch (err) {
          window.__setLang(l);
          busy = 0;
        }
      },
      true
    );
  }
}
/* referências: arma de portais no botão do modo planilha, abre um portal verde e atravessa para a planilha */
{
  const a = document.querySelector('.bar .hplan'),
    pl = document.querySelector('.ptl'),
    fx = document.querySelector('.ptfx');
  if (a && pl && fx) {
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      hov = matchMedia('(hover:hover)').matches,
      TAU = Math.PI * 2;
    let t = 0,
      going = 0,
      raf = 0,
      t0 = 0,
      sp = [];
    const mix = (x, y, f) => x.map((v, i) => Math.round(v + (y[i] - v) * f)),
      rgb = (c, al) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + al + ')';
    function rim(g, cx, cy, R, t) {
      /* mais pontos quando o portal cresce, para a borda não ficar em pedaços numa tela grande */
      const n = Math.round(Math.min(360, Math.max(90, R / 5)));
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const q = (i / n) * TAU,
          r =
            R *
            (1 +
              0.045 * Math.sin(5 * q + t * 2.6) +
              0.03 * Math.sin(9 * q - t * 3.4) +
              0.015 * Math.sin(17 * q + t * 5));
        const x = cx + r * Math.cos(q),
          y = cy + r * Math.sin(q);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath();
    }
    function portal(g, cx, cy, R, t, w) {
      if (R < 1) return;
      w = w || 0;
      const OUT = mix([126, 240, 80], [190, 232, 210], w),
        MID = mix([60, 190, 40], [70, 120, 110], w),
        DEEP = mix([16, 70, 14], [6, 18, 22], w),
        CORE = mix([235, 255, 214], [250, 252, 255], w);
      let gr = g.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.45);
      gr.addColorStop(0, rgb(OUT, 0.45));
      gr.addColorStop(1, rgb(OUT, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(cx, cy, R * 1.45, 0, TAU);
      g.fill();
      g.save();
      rim(g, cx, cy, R, t);
      gr = g.createRadialGradient(cx, cy, 0, cx, cy, R);
      gr.addColorStop(0, rgb(CORE, 1));
      gr.addColorStop(0.18, rgb(mix(CORE, MID, 0.35), 1));
      gr.addColorStop(0.5, rgb(DEEP, 1));
      gr.addColorStop(0.82, rgb(MID, 1));
      gr.addColorStop(1, rgb(OUT, 1));
      g.fillStyle = gr;
      g.fill();
      g.clip();
      g.globalCompositeOperation = 'lighter';
      g.lineCap = g.lineJoin = 'round';
      const N = 6,
        S = Math.round(Math.min(160, Math.max(40, R / 6))),
        sg = g.createRadialGradient(cx, cy, 0, cx, cy, R);
      sg.addColorStop(0, rgb(CORE, 0.9));
      sg.addColorStop(0.55, rgb(mix(CORE, OUT, 0.5), 0.55));
      sg.addColorStop(1, rgb(OUT, 0));
      for (let k = 0; k < N; k++) {
        g.beginPath();
        for (let j = 0; j <= S; j++) {
          const u = j / S,
            r = R * u,
            q = -t * 1.7 + (k * TAU) / N + 3.4 * Math.log(1 + u * 4);
          j ? g.lineTo(cx + r * Math.cos(q), cy + r * Math.sin(q)) : g.moveTo(cx, cy);
        }
        g.strokeStyle = sg;
        g.globalAlpha = 0.55;
        g.lineWidth = Math.max(1.5, R * 0.13);
        g.stroke();
        g.globalAlpha = 1;
        g.lineWidth = Math.max(0.7, R * 0.035);
        g.stroke();
      }
      gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.32);
      gr.addColorStop(0, rgb(CORE, 0.95));
      gr.addColorStop(1, rgb(CORE, 0));
      g.fillStyle = gr;
      g.fillRect(cx - R, cy - R, R * 2, R * 2);
      g.restore();
      g.globalCompositeOperation = 'lighter';
      rim(g, cx, cy, R, t);
      g.strokeStyle = rgb(mix([215, 255, 190], [240, 248, 255], w), 0.9);
      g.lineWidth = Math.max(1, R * 0.045);
      /* sombra só no portal pequeno; no grande ela custa caro e trava a animação, então o brilho vem de um traço largo e transparente */
      if (R < 90) {
        g.shadowColor = rgb(OUT, 1);
        g.shadowBlur = Math.min(R * 0.2, 22);
        g.stroke();
        g.shadowBlur = 0;
      } else {
        g.stroke();
        g.strokeStyle = rgb(OUT, 0.35);
        g.lineWidth = Math.max(6, R * 0.03);
        g.stroke();
      }
      for (const p of sp) {
        p.r += p.v;
        p.a += p.s;
        p.l -= 0.018;
        if (p.l <= 0) continue;
        const r = R * p.r;
        g.fillStyle = rgb(mix([225, 255, 200], [245, 250, 255], w), p.l);
        g.beginPath();
        g.arc(cx + r * Math.cos(p.a), cy + r * Math.sin(p.a), Math.max(0.6, R * 0.022 * p.l + 0.4), 0, TAU);
        g.fill();
      }
      sp = sp.filter((p) => p.l > 0);
      if (sp.length < 70)
        for (let i = 0; i < 3; i++)
          sp.push({
            a: Math.random() * TAU,
            r: 0.95 + Math.random() * 0.1,
            v: 0.004 + Math.random() * 0.01,
            s: -0.02 - Math.random() * 0.03,
            l: 1,
          });
      g.globalCompositeOperation = 'source-over';
    }
    const pc = pl.querySelector('.ptp'),
      pg = pc.getContext('2d');
    /* a densidade da tela muda com o zoom do navegador; é medida de novo a cada abertura */
    let dpr = 1;
    const fit = () => {
      dpr = Math.min(2, devicePixelRatio || 1);
      pc.width = pc.height = Math.round(72 * dpr);
    };
    fit();
    function loop(now) {
      if (!pl.classList.contains('on') && !going) {
        raf = 0;
        return;
      }
      const e = (now - t0) / 1000,
        o = rm ? 1 : Math.min(1, Math.max(0, (e - 0.32) / 0.5)),
        R = 26 * (o < 1 ? 1 - Math.pow(1 - o, 3) * Math.cos(o * 7) : 1);
      pg.setTransform(dpr, 0, 0, dpr, 0, 0);
      pg.clearRect(0, 0, 72, 72);
      portal(pg, 36, 36, Math.max(0, R), rm ? 0 : e, 0);
      raf = requestAnimationFrame(loop);
    }
    function place() {
      const r = a.getBoundingClientRect(),
        w = pl.offsetWidth,
        c = r.left + r.width / 2,
        l = Math.min(Math.max(8, c - w / 2), (document.documentElement.clientWidth || innerWidth) - w - 8);
      pl.style.top = r.bottom + 12 + 'px';
      pl.style.left = l + 'px';
      pl.style.setProperty('--ax', Math.min(w - 18, Math.max(18, c - l)) + 'px');
    }
    function show() {
      clearTimeout(t);
      fit();
      place();
      if (!pl.classList.contains('on')) {
        void pl.offsetWidth;
        pl.classList.add('on');
        sp = [];
        t0 = performance.now();
        if (!raf) raf = requestAnimationFrame(loop);
      }
    }
    function hide() {
      if (going) return;
      t = setTimeout(() => pl.classList.remove('on'), 120);
    }
    function go() {
      going = 1;
      const q = pc.getBoundingClientRect(),
        cx = q.width ? q.left + q.width / 2 : innerWidth - 60,
        cy = q.width ? q.top + q.height / 2 : 60,
        W = innerWidth,
        H = innerHeight,
        D = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)),
        g = fx.getContext('2d');
      /* a tela cheia é desenhada numa resolução limitada: com zoom menor a janela tem mais pixels de CSS e o quadro ficava pesado demais */
      const fd = Math.min(Math.min(2, devicePixelRatio || 1), Math.sqrt(1.1e6 / (W * H))),
        GT = 1.6,
        WT = 0.4;
      /* o canvas fica do tamanho dos seus pixels e é esticado até a tela por um scale explícito: com zoom baixo o navegador às vezes mostrava o canvas no tamanho dos pixels, só num canto */
      const cw = Math.max(1, Math.round(W * fd)),
        ch = Math.max(1, Math.round(H * fd)),
        sx = cw / W,
        sy = ch / H;
      fx.width = cw;
      fx.height = ch;
      fx.style.setProperty('width', cw + 'px', 'important');
      fx.style.setProperty('height', ch + 'px', 'important');
      fx.style.setProperty('transform-origin', '0 0', 'important');
      fx.style.setProperty('transform', 'scale(' + W / cw + ',' + H / ch + ')', 'important');
      fx.classList.add('go');
      pl.classList.add('go');
      const s0 = performance.now();
      function fr(now) {
        const e = (now - s0) / 1000,
          f = Math.min(1, e / GT),
          R = 26 + (D * 1.25 - 26) * f * f * f * f,
          w = Math.min(1, f * 1.15);
        if (f > 0.42) pl.classList.add('out');
        g.setTransform(sx, 0, 0, sy, 0, 0);
        g.clearRect(0, 0, W, H);
        portal(g, cx, cy, R, e * 2.2 + (performance.now() - t0) / 1000, w);
        if (f >= 1) {
          const wf = Math.min(1, (e - GT) / WT);
          g.fillStyle = 'rgba(250,252,255,' + wf + ')';
          g.fillRect(0, 0, W, H);
          if (wf >= 1) {
            location.href = a.href;
            setTimeout(() => {
              going = 0;
              fx.classList.remove('go');
              pl.classList.remove('on', 'go', 'out');
            }, 900);
            return;
          }
        }
        requestAnimationFrame(fr);
      }
      requestAnimationFrame(fr);
    }
    if (hov) {
      a.addEventListener('mouseenter', show);
      a.addEventListener('mouseleave', hide);
    }
    a.addEventListener('focus', show);
    a.addEventListener('blur', hide);
    addEventListener('resize', () => {
      if (pl.classList.contains('on') && !going) {
        fit();
        place();
      }
    });
    addEventListener(
      'scroll',
      () => {
        if (!going) pl.classList.remove('on');
      },
      { passive: true }
    );
    a.addEventListener('click', (e) => {
      if (rm || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (going) return;
      const seen = pl.classList.contains('on') ? (performance.now() - t0) / 1000 : 0;
      if (!seen) show();
      setTimeout(go, Math.max(0, 1.5 - seen) * 1000);
    });
  }
}
/* referências: a descida até a cena pós-créditos (1 créditos, 2 luzes do cinema, 3 velocidade da luz) */
{
  const d = document.querySelector('.descent');
  if (d) {
    const ov = document.createElement('div');
    ov.className = 'dsov';
    ov.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ov);
    const cv = document.createElement('canvas');
    cv.className = 'dswarp';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const ph = d.querySelector('.dsph'),
      ps = [...ph.querySelectorAll('p')],
      rm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      cx = cv.getContext('2d');
    let last = scrollY,
      vel = 0,
      loop = 0,
      stars = [],
      W = 0,
      H = 0,
      dk = 0,
      spd = 1,
      seq = 0,
      lockY = 0,
      tm = [];
    const gal = d.querySelector('.dsgal'),
      pc = document.querySelector('.postcred');
    const cl = (v) => Math.min(1, Math.max(0, v));
    function prog() {
      const r = d.getBoundingClientRect();
      return r.height ? cl((innerHeight - r.top) / r.height) : 0;
    }
    function size() {
      const k = Math.min(2, devicePixelRatio || 1);
      W = innerWidth;
      H = innerHeight;
      cv.width = W * k;
      cv.height = H * k;
      cx.setTransform(k, 0, 0, k, 0, 0);
    }
    function seed() {
      stars = [];
      for (let i = 0; i < 260; i++)
        stars.push({
          x: (Math.random() - 0.5) * 2,
          y: (Math.random() - 0.5) * 2,
          z: Math.random() * 0.95 + 0.05,
        });
    }
    function draw(p) {
      const f = Math.max(W, H) * 0.5,
        sp = (0.002 + 0.016 * cl(p / 0.3) + (seq ? 0 : Math.min(0.05, Math.abs(vel) * 0.0005))) * spd,
        cxp = W / 2,
        cyp = H / 2,
        amb = cl((p - 0.15) / 0.3);
      cx.clearRect(0, 0, W, H);
      cx.lineCap = 'round';
      for (const s of stars) {
        const z0 = s.z;
        if (s.o) s.age++;
        const ps = s.o ? (s.age < 0 ? 0 : Math.min(1.5, 0.06 + s.age * 0.03)) : 1;
        if (!rm) s.z -= sp * ps;
        if (s.z <= 0.02) {
          if (s.o) {
            s.dead = 1;
            continue;
          }
          s.x = (Math.random() - 0.5) * 2;
          s.y = (Math.random() - 0.5) * 2;
          s.z = 1;
          continue;
        }
        const x1 = cxp + (s.x / s.z) * f * 0.5,
          y1 = cyp + (s.y / s.z) * f * 0.5,
          x0 = cxp + (s.x / (z0 + (s.o ? sp * ps * 1.5 : 0))) * f * 0.5,
          y0 = cyp + (s.y / (z0 + (s.o ? sp * ps * 1.5 : 0))) * f * 0.5,
          a = s.o ? cl(1.4 - s.z * 0.4) : cl(1.2 - s.z) * amb;
        if (a < 0.02) continue;
        cx.strokeStyle = 'rgba(' + (s.c || '226,234,255') + ',' + a + ')';
        cx.lineWidth = s.o ? Math.max(0.9, s.w * (1.35 - s.z)) : Math.max(0.6, 1.8 * (1 - s.z));
        cx.beginPath();
        cx.moveTo(x0, y0);
        cx.lineTo(x1 + (Math.abs(x1 - x0) + Math.abs(y1 - y0) < 0.5 ? 0.6 : 0), y1);
        cx.stroke();
      }
    }
    let els = [],
      lit = 0,
      y0s = 0;
    function spawn() {
      els = [];
      y0s = scrollY;
      const sk = '.bar,.descent,.postcred,#dsprev,.ptl,.ptfx,.mobnote,.dsov,.dswarp',
        D = Math.hypot(W / 2, H / 2);
      for (const e of document.querySelectorAll(
        'main h1,main h2,main h3,main p,main li,main img,main figure,main .btn,main .tag,.foot h2,.foot p,.foot li,.foot .fname'
      )) {
        if (els.length >= 160) break;
        if (e.closest(sk)) continue;
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom < 0 || r.top > H || e.closest('[hidden]')) continue;
        if (els.some((o) => o.e.contains(e))) continue;
        const ex = r.left + r.width / 2 - W / 2,
          ey = r.top + r.height / 2 - H / 2,
          dist = Math.hypot(ex, ey) || 1,
          ux = ex / dist,
          uy = ey / dist,
          along = Math.abs(ux) * r.width + Math.abs(uy) * r.height;
        els.push({
          e,
          r,
          ux,
          uy,
          dist,
          along,
          n: cl(dist / D),
          fired: 0,
          inl: getComputedStyle(e).display === 'inline',
        });
      }
      lit = 1;
    }
    function fire(o) {
      const { r } = o,
        F = Math.max(W, H) * 0.25,
        n = Math.max(6, Math.min(60, Math.round((r.width * r.height) / 450)));
      for (let i = 0; i < n; i++) {
        const px = r.left + Math.random() * r.width,
          py = r.top + (o.dy0 || 0) + Math.random() * r.height,
          b = Math.random();
        stars.push({
          x: (px - W / 2) / F,
          y: (py - H / 2) / F,
          z: 0.93 + Math.random() * 0.06,
          o: 1,
          age: -Math.random() * 8,
          w: 0.8 + Math.random() * 1.3,
          c: b < 0.6 ? '255,255,255' : b < 0.85 ? '208,224,255' : '255,238,210',
        });
      }
    }
    function melt(p) {
      const dy = scrollY - y0s;
      let done = els.length > 0;
      for (const o of els) {
        const st = o.e.style;
        if (p <= 0) {
          st.transform =
            st.filter =
            st.opacity =
            st.color =
            st.textShadow =
            st.position =
            st.zIndex =
            st.transition =
            st.willChange =
            st.display =
              '';
          o.fired = 0;
          continue;
        }
        if (o.inl) st.display = 'inline-block';
        const g = cl(p / 0.05),
          k = rm ? (p > 0.2 ? 1 : 0) : cl((p - 0.04 - o.n * 0.08) / 0.12),
          gl = cl(k / 0.35),
          sx = cl((k - 0.35) / 0.3),
          e2 = sx * sx;
        if (k < 1) done = false;
        st.position = getComputedStyle(o.e).position === 'static' ? 'relative' : st.position;
        st.zIndex = '101';
        st.transition = 'none';
        st.willChange = 'transform,opacity,filter';
        st.color = '#F4F7FF';
        st.textShadow =
          '0 0 ' + (3 + g * 4 + gl * 10) + 'px rgba(200,220,255,' + (0.3 + g * 0.3 + gl * 0.4) + ')';
        const sA = (1 - 0.1 * gl) * (1 + e2 * 2.2),
          sP = (1 - 0.1 * gl) * (1 - sx * 0.6),
          ux = o.ux,
          uy = o.uy,
          ma = sA * ux * ux + sP * uy * uy,
          mb = (sA - sP) * ux * uy,
          md = sA * uy * uy + sP * ux * ux,
          t = e2 * (o.dist * 0.25 + 60);
        st.transform =
          'translate(' +
          ux * t +
          'px,' +
          (uy * t + dy) +
          'px) matrix(' +
          ma +
          ',' +
          mb +
          ',' +
          mb +
          ',' +
          md +
          ',0,0)';
        st.filter = 'brightness(' + (1 + g * 0.5 + gl * 1.4) + ') blur(' + sx * 1.2 + 'px)';
        st.opacity = String(1 - cl((k - 0.4) / 0.22));
        if (k > 0.38 && !o.fired) {
          o.fired = 1;
          o.dy0 = 0;
          fire(o);
        } else if (k < 0.2) o.fired = 0;
      }
      return done;
    }
    function cancel() {
      if (!seq) return;
      seq = 0;
      spd = 1;
      tm.forEach(clearTimeout);
      tm = [];
      gal.classList.remove('on');
      if (pc) pc.classList.remove('play', 'fx');
    }
    function start() {
      seq = 1;
      lockY = scrollY;
      spd = 1;
      const t0 = performance.now(),
        dec = () => {
          if (!seq) return;
          const e = (performance.now() - t0) / 2600;
          spd = rm ? 0.03 : 0.03 + 0.97 * Math.pow(1 - cl(e), 2);
          if (e < 1) requestAnimationFrame(dec);
        };
      dec();
      tm.push(
        setTimeout(() => gal.classList.add('on'), rm ? 0 : 2300),
        setTimeout(() => gal.classList.remove('on'), rm ? 2500 : 6600),
        setTimeout(
          () => {
            if (pc) {
              pc.classList.add('fx');
              void pc.offsetWidth;
              pc.classList.add('play');
            }
          },
          rm ? 3000 : 7900
        )
      );
    }
    addEventListener(
      'wheel',
      (e) => {
        if (seq && e.deltaY > 0) e.preventDefault();
      },
      { passive: false }
    );
    function tick() {
      loop = 0;
      const m = d.dataset.m,
        p = prog();
      vel *= 0.9;
      if (stars.some((s) => s.dead)) stars = stars.filter((s) => !s.dead);
      if (m === '3' && p > 0) {
        draw(p);
        if (!rm) loop = requestAnimationFrame(tick);
      } else cx.clearRect(0, 0, W, H);
    }
    function upd() {
      const m = d.dataset.m,
        p = prog();
      vel += scrollY - last;
      last = scrollY;
      dk = m === '1' ? cl(p / 0.24) : m === '2' ? cl(p / 0.85) : cl(p / 0.12);
      ov.style.opacity = dk;
      cv.style.display = m === '3' ? 'block' : 'none';
      cv.style.opacity = m === '3' ? dk : 0;
      if (m === '2') {
        ph.classList.toggle('lt', dk > 0.5);
        for (const e of ps) {
          e.classList.toggle('on', p >= +e.dataset.a && p < +e.dataset.b);
        }
      }
      if (m === '3') {
        if (seq) {
          if (scrollY > lockY + 1) {
            scrollTo(0, lockY);
            return;
          }
          if (scrollY < lockY - 50) cancel();
        }
        if (!stars.length) {
          size();
          seed();
        }
        if (p > 0.002 && !lit) spawn();
        if (p <= 0.002 && lit) {
          melt(0);
          els = [];
          lit = 0;
          stars = stars.filter((s) => !s.o);
        }
        if (lit && melt(p * 0.28) && !seq && p > 0.3) start();
        if (!loop) tick();
      } else {
        cancel();
        if (lit) {
          melt(0);
          els = [];
          lit = 0;
          stars = stars.filter((s) => !s.o);
        }
      }
    }
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', () => {
      if (stars.length) size();
      upd();
    });
    addEventListener('hashchange', () => {
      cancel();
      setTimeout(upd, 60);
    });
    window.__dsUpd = upd;
    upd();
  }
}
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
/* troca de idioma: um estalo de dedos aparece logo abaixo do botão PT | EN (emoji Fluent, da Microsoft, licença MIT) */
{
  const L = document.getElementById('lng');
  if (L) {
    const PNG =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEgAAABICAYAAABV7bNHAAAVIklEQVR42u2ce5BlV3Xef2vvc85993se0iAUbCGTGUVQCUVAcUUjTBwzfhCLdFsxKKXISGBVqZSKqoghlbQ6SVWKoMixoXAZCwg2YNzXSaUKO46Nw0hxMChggxWNcJCxHojRPLp7+nVf5+y9V/7Y53bfaQ2pefSMPS5O1a7b1X3Pufd891vf+tZa+zZ87/jecSmHXK4Lz89jDh2alVngoWMHdWFhIZzPearzBp4u39dBFTm/866aQ+fnjSrm5TeO6OKs/W7nLS7OWpFzAYZE0P4qgDNyI3/0mbuvfea3fuqWF//HO2/59tH7X3Gu54yCMyT0//3P73ztc5//R28/+Qd33v7SF99z08ufc5WGmM5jZIHwvx/9yZteubezkNQGP9Ro2fGsWiGI3Shs9qW8W/3gxBs+8/uq82YYOro4a2Wu7b/y8duP7J1Z/1e1ev6GqalEbK2CV+Odyf5XZzl7//Tf+Y0/XFyctXNzbX/VAaSKESH82a/++Jv3Tm3819ZEp5WHLpJqSLMEahVDqwm+SX+9/m9rN//Gv1SdtbRB5tr+yU++7f4DM2u/WG+t4si1UiWk1QSyqmFqXHw+Nuiv1G9v3vxr/20U3KsCINV4jWOP/szk9dPPPtWcXLsm953CZCGxmYhkKaQ1JakF0hpMTNrui/YDjdd9+ucAnv7EHT/6ir1LvyXJS560IMuwadUi1TpUx6HSKmg2Ur+erPQ3mocahz5yEkAEvRIAXbr4PXarFUEPjJ/6ieaUv4Z84DJLakWj5moGNATGLK5hOBOK+kzyz1e/ftdP/cKP/Ehlz9jyx6rJiop4yaza1IKYDJJxSGcgm07x9cJeU5tK0957RFAeu/WK6dGuZYfM+FdjgmIMkCCkoAmEFHwVXAa5kbBpkrCumsF/mL2n155pru8rdKBZoiYxBpEUTA2kAaYKJBAw9Htq7eCHATj8+BXToWS3LuSDXwMRsCBZjN6g4C2oggkE5yiKvrjNcTR0DszUuwd6rtC0Eow1BmNsCUoN1EAxAB0AueBzEWf3zs4uWpE5r/HF9C89QO3TexVgvccfNDcVSayJYZVGYByAJ2jBIM/pdTfIQ4fMbahNnSZVZ4wBYy3YCkgNqIALwCa4Pmgf1BP6Y912ezZIhP/q0KC5ubbXecyv/Pkbn9jckC+TWkPAoyloFXxGKKDoF+S9Ad31FfzG89RSJ0mGMSZgrQWTgqmMhFUA14O8A8VmwKv6nv1jEA06e5Vp0KFZWVhYCGu96vtdNwXvUEfUn5ARCoMbePJOHzfYoFXJSFOLMS6CYzOwVZAqSFryw4EvwDkoEDbq0uuO/2qk7dVoFEvDt/ypN3986trBP8EZT9qyaEKRO3rdPhvrJ0iTLpMTM5g0xySKpCmkWRRmWwOTgHigB9qDMPBU67Z3auIL9Td/7i2qIiKEq4tBAMcOqirynV7jfb0Vs0xwhqJQDUBI8EUgEcdYcwKbBKxVxFqwKUglLrIozuohOPBBweLXW8VGd/pBEKU9K1zBY9cAkoWFwGO32pvv+dzJzUHyKImV4Ho+OE/wgnpHvVYjy1LEOLAmgmOyuIaZjxDDSz0E78nGbX+98eF9P/bJrw9ZelUCNMxoqkgnH/tsfx0N3lnvCrxzJMZTrVUwtkASwCZRe0wawZGh7roIUHCBJLXFcu2F4+HQQ6rzhtn2FW997CpAw0Ly976071gvl28mFvGuCN7lpBVDknqwIerMKDik5VsJoEW5vEJTOr2xB288srBO+2m5UuXFZQMI4LGHbrXv/uhHiyKkj2MMPs8DQCXziB0NrXSEPQnR1pTghMJTy2x/xf7O5JHP/KYevTW50qF12QAaHgOXHQ2FUISaVCoOkwziq5l0G6At9sg2e0KhGG/o+PUg+T2gyG2PO9VZq/NXvnGW7PYFD3M4wONs5IMvnVqvdceblXqWnlJsEGwCSToiyhlgQUPJHgcUgdSb7qp85NjazZXj//PVB4+v7n9OZKE7aieu5p60aCyU9NRn3/7MnumlG9C1QGIMaQWSanTMW6ndADloJy7WGHQ1nFh71VK1YfY0m1nIavbFPMl+u3Ny/JF9P/Shb11JkHadsro4a0TQ5z/1zrumJrvfh256rDExrEaBqYCmsaANrhTmPvgOnTU1M7WlvXvqy9KoLdu0ceb6xszqfdOvOvmVzh/d/XaZa3u9Qi3YXQVI52MqfuoT9+2fbmx+0Jo1g6jErDXCHKqgFQgm1lyhAN8H1ugub2DyNarpaTXpqmLXNfgNpbvpbK0/Wdnv271v3H/blQJpVwF6jMeMCLqnvvzzjYnODKEf2WOykjnVCE6oQEjAA8GDz0HX8eun6C6t02xsYCsdIe0LiROTWaHSTAJ1b5sqadb/Jf3mL1SuhC8yuxha9raFx92ff+qut81M9O4gX/VYsZikZM6QNRXwKTgB78APwK9B/hJr316jXvUkDYXMREFP6pBNQjaOyeqWgQY7wQ/03fN/VwTVy1zZm90JLQyzB/Vrn5ifmK5vfsiYVUWCYMyOUiIrO4w7wNHjbHx7FXFCfTqFrBJDMhmDbA9kU7GQFQtCIHVqTe9v6uKs5bl6qjpr9TINQc3uhNatRmQh7K/92QfGJnvX4XsBK2arxzP0O0NwgoeQQ9gAPcHg5BKd5cD4vhSqNUhqkLS2wTFVUIn1me+DGwjOnJG5tpdXfbIv0vYCejkGjMluhJbMtd3zn73nLVNjK/cyOOOxWDAlMGXGChkEu521QhdYImyc4PRzBVPXJphWA2wdbAPSaUgnossOLhpJ34G8Y1lbQ9dO/3T3iXe8xWb2RD+kn3/kbz362yISdtsCXBItVZF2e9bsYU/tdcnK1yaay99PWFOSYGITrBkX9RIgE0MrdCGcgPxPOf6NJZJM2PsDLai1oFKH6hQ0roVKA4yCaDynWIdiGdbOQHMf1PdGnQoGN7BPDE7X7mve8p/+eDcHjJdGyfasmZtr+9eEjX89MTG4gWLTY9TEy6ZlfyctmSPgS/b4DrjjrDy3Qr8LM6+oQzoGtlWuibJp342rvwLdl6D3Aiy9CD5A0Q90Tnk6Jx2Dkz4ZX//btesGX+j+n5+9ZW6u7Xcr3C46xBZLKj/76bvfNN5cf4D+isdoEovOpAQnA5/Em91K6QPwJ+ifOs6p447rbqhhmuOQTMSMZZpl076I/kj74FfBL8HyabRnkT0VIDegsUWb1CCXwrR0PPP9xbWnf+61sLCiyiV3AMzFhtYscPQT89XxaueXa9mmgTy2SrVkj2bR6wQbJxsuxJt2K4SNF/jOs12m9mQ0ZlqQTMZBoRkDWuAMFA4GfehvQH8ZVk6RH8/LzoiJ1b8EEANJE7LxlCIt7P70QC1df3cEZt7+xYRYe9bIXNu/pvHM+yYnir9BvuGQUL4ZW4JThpYrQ8v7UmRfZO2lNaqNlD3XjUWPk0zE0GKsHDIayBUGBQzWoLPE4IUCRJBaEsMWEwU8GYd0Kgq7zQx5rsb0j0R9vfQZvrlwzxPLiW/9+rtubFX676W/GjDexnaFKcEp2eNMyR6NbjksE7pd0kqd/a8cQ2oTkE6W4LTAN0oTCTgPxSbkK7gTA1xPyCZtOXUte0imFcfTSTMyyTuh6ImEfPro/FELs3Kp5ciFM+ihWKmPJxsPN5r9KgwU42Vb0kaF2UAgtjNkACHFZDM099SxY1OQjkdwpA6+Bi6NYDqFog9uDV3rMliG6oSJGU4a8XWkEsXcNqLsuRyKTSX0CH23dNvCbU6k7WWu7S/FbScX7HlkwX+nffcPT7SWf5z+uke8jXqQlJkrjZdVc/ZHoDWoViA7E4XYtMCOxRv21XKOX+oKOegmFJsUpx1pzWDHsu3niy1n9/Uo/HkfQgd8x9DdwAz00OBPbj9KWv3DXrf5cZGPfutit81cGIOOtRVVqZuNh2yyERvs+G09MEl88yaO6LHlR5CUDrmyDplsM8e04vQ1JKUF8GV1P4DQw6/2EIVsqhKdtZ2IbKMRlw8wWIfBchTyfFlYP4lJVyaz8aXD2fSZ9zenXvp678k77hdZCBcTbuaC2LNAeP6zP/uDrVrvTfS7IQqzDFGIy5Q2yGr5K1OC0gGbR6c8ZBAlc7yUoch2077fR/qedLIB1UbMdGY8Mkdb5W6RHvRXoX8GilXorEC/AJ8rnWXP6kln7Wqzer3/xfzpu/7ZxbRILliDWtnanbbSJ37UWo6JbVzDy0mIy4Q4xbA5SB4pZaogzbIvNAxFKT192J6LOYMZn4ZGE+w42EkwjSjmoQXOwsDBYBDtQG8VVnrRqaOCYjFpglYCg+DtVPjg5lP3vY659gUx6bwAUhCZa/vF+cUsoXMbeQ9UTLy5ITDDqmVIhRB9kbioKUNTR63sRSfb58nIK0HMhPVpaLaiw06my0zXhNCMmlVYKIh2IO/Bche6LoZ3sJGZ0oB0wkBLzWTVVOv9f3Ghu0LOj0Hz8wLwxkO/+0qhd73mAdQImpx9o7rtJEG3u4UaYqmh6TY4Q+ZsnVfu+CGLqb9SgaQBdiYyiAb4OrhKaR+0BGcAa+vokoO0zG6hfB3TjMJuKpaeV6z7+xtff3CvzLX9/HlOSM4PoEPlxu6wcW09JQ3BBEhkK7TUlh5oREuClsCE8mdz9nOR+HyIwIiUA8UaJFru+Ch1h0bMgr7sQrpQ7vrIob9GOJnHUVJWj6JPbXupgeCEfk9tpWhVzPpfB3hoeE+7mebFu6YBnJYex5j4KBbMSKiFkhwaIuW1BACJz1F5eSNBpBT4oiwlmiXj7HbIhHLX2lDI2SCsdMEZZLoZ0z4lQKEeM2PeASmAnmKtBp9OATB7OXyQw8dMI6haRE0JSgnYkAkiW9FzFgAMgXrZoKg8p+wLalnoqilBkdJ0DntJBdBFN88QNgPJVAuyVtn3bkWAfBq1yecRdO0bpCH5YGoplku7CNDwWoXaM7kTLCKyFSLm7KU7QBqyZRQw2QlOGY5KBIO0TPls/y5Q1nSl6A+WKZbXSMcnoTFWtnYbsZ4LlViq6AbYPsEM1KQOv1k/7Tb2PRkZdH4N//PSoNljBxUghMZL3YHpWbFCED1bf8pPe6hFOvzUZccauWHVuEIo9UpH/l6Kt5bXDMSCNxTg1iiWvoNJq8jEnrJcaQITpQWoQZFAYaAQTB48piF5t9me+nsfWNOjtybn2wY5L4BkYUEBvtY8ctyF7NuYLDrBs8Ax22AFMwLOCEh+FKTh0nMvHQHKE11zcHHXWW8JayskM9dGVy7N0gI0ooF0JnYRigQGVnFVE06NddZWZx5WRTh8OOy2UVRdnLVzc3O+8JWvYGtKSMIWg8JoFpMR7TgHSIEdmW4k26nuAK+sZEL5d1ysuWwLM3Nd9ErSKB15fXuc5ELZETCQW4/da/rrUw9f87ZHn4XZC6rJzttJP3bslAD0ffq5kDck+IrEnk/Cy0JtdIVR4M4F0rnYxI7HofEsYo97bD80J6PHoVJ2LtNoHF2Iq1AYaMCMJ+7kxNN/8qc3f0B13iAXNmw87yx2eOFxL8CpDfmdljEvzdTG9uPzgFGzJcDDpUMhlm2DPNz2Ld/drse/67aSD3+HxuY9adk9zKMF0Mq2TvnhxGRYrqgiFfWbM9rrT917y4MP9vS6WVt+PLtfiwnoF+ZvTd74wKfXBy79ZZKGeJfqFoPCiP6MMmdrMSLenN8aYmUk+qykFjsDDOf75ev6oYiPssd47CvsYHPm34/9w3/zRZ2fv6hNWBc09onf7FGOPfKuyQNT1acmamEfYQAmmC0PM2TAOVP66KOezbqzvBIj1qB8tGa7U0CpV35Ep7xGgLxCEE8yaQfF1FMvtF7/+le/9YkCHlIRueAG/gVV8yIo7ba56cGPrWy67L2Ypgk+CVvN+ZdpkJx7bQn5ziXbujTqg0bDcGgDhi2SLXDKrz04q7gGXmf8qjbuufHIkQHtQ3Ix4FxUu0Pm5rwuztrr7vn5Ty2dYdHUppLgErcF0v8v1MJ3AWvnGq3pVLczXgjbLPE60p4dgpNAUfE0D9jeIHt4/x0Pfvno/Hwic3MXPUS8qMmqqgoPPSTPTE019zWXvjjWdDcxWHPYkMRekG4v9OVhdSGht1X0j4TeEDCv5dSkFGmXeqrTdhDGn3xh7OAbXr256ZidC5cyG7uosc+Qrjc+8MD6mc7YT/S7jRdIJxNc4rbGPcOmvZ5H6AU5h4caDSFGGBOgKIW4kNIUZlBUFWmJ08lBl8Y/vvHIkUGb9iV/M/HSZvOzs1babf/sww+/5prp8N8r1e71DM5EJpmyq0gYEW7dwaIRdp1lAUZYxI6NLaP1mTdlCyQDrThar0w6XfszzTvv+7guLtpLCa1dASj2quMbef6Rj3zf3on8v1Qb/dfSPeUwwWK8bIdcOAdI+nJQXtbLHPlZR3xVMGV6z8Cljonrk0G3+kvVd777Pp2fT2Rhwf2F7+7YCdKT/+4jkzfs4WO1Zv6T9E4o5AEb7FaPWkZSk+HsNDWaZGQ0e+nIw4ifCib2iFziaVxjXRj/6udPXfeDb71m0zE7Gy42a12WDVQyN+d1ft7c/L77ztTfdd/tnbWx93s94ElnLD51uFTj5qmhHbAjOjXMeiO6ddaypUtO4qNPtsOqSD3plPU6sXYmr77jyANHBhw7prsFzq4xaGd2k4WFsPyhT79prN7/j0mt/wby0xC6DlGLKdVXwkiY6dlsGdXVnS5cJTbovHEk40mo7C96Lv2x5p13/d5u6c5lA2hnyH313q+mN73+mftT03mvqQ32kS9B6DkkmLiPaKhNugOoHYI87AlFXxXwNlDfl3gmVwpX+ena3Xf87uUA57IBFDc5qJGFqMynHnn8msnmifuFzrts3e3Br0K+oRjvQQUJBmGkjtQRMgkE0RIYSMYs2X68rx/t+Pp7xu/90W/upihfMYC2ctDiohl+spsffmJ/lh5/h6Fzp7WD11Lx4Dfil3dDHq2ylN0yVVARghWkakjGgHGCq33TmbGHK/e+9VdAuVzMuSIAnaVN7fYWUIuzav/Brb//Jpt0jqD9w+jgoEnDOAnbdkCJDtkZQm5XVRpf9qb160vJwd888O4DXQVhfl5k4fL+H48r+v3PUsTtznDY/PBT+4176QZrir8m+H2gNTQpVO1S0OxbTqa/0fqnN5/cqXH8VT0URBcXrc7PJ+e7AVzn540uLlrdcotX5pC/FICVIcixYwKH4TDw2HCqe1p30/h97/jecWWP/wezQStfucfFPgAAAABJRU5ErkJggg==';
    let el = null,
      t = 0;
    document.addEventListener(
      'click',
      (e) => {
        const b = e.target.closest && e.target.closest('#lng button[data-l]');
        if (!b) return;
        const cur = document.documentElement.lang.startsWith('en') ? 'en' : 'pt';
        if (b.dataset.l === cur) return;
        const r = b.getBoundingClientRect();
        if (!el) {
          el = document.createElement('img');
          el.className = 'estalo';
          el.src = PNG;
          el.alt = '';
          el.setAttribute('aria-hidden', 'true');
          el.width = 36;
          el.height = 36;
          document.body.appendChild(el);
        }
        el.style.left = r.left + r.width / 2 - 18 + 'px';
        el.style.top = r.bottom + 6 + 'px';
        el.classList.remove('vai');
        void el.offsetWidth;
        el.classList.add('vai');
        clearTimeout(t);
        t = setTimeout(() => el.classList.remove('vai'), 1300);
      },
      true
    );
  }
}


window.__I18N={"Metas": "Goals", "Carros": "Cars", "Caso 1": "Case 1", "Caso 2": "Case 2", "Caso 3": "Case 3", "Copiar": "Copy", "E-mail": "Email", "No CRM": "In CRM", "Quando": "When", "Tabela": "Table", "Voltar": "Back", "Avançar": "Next", "Cartões": "Cards", "Contato": "Contact", "Futebol": "Football", "Gráfico": "Chart", "Idiomas": "Languages", "Negócio": "Business", "Pessoal": "Personal", "Próximo": "Next", "Páginas": "Pages", "ao vivo": "live", "API do X": "X API", "Anterior": "Previous", "As telas": "The screens", "Consulta": "Query", "Gráficos": "Charts", "O código": "The code", "Projetos": "Projects", "Quem usa": "Who uses it", "Trabalho": "Work", "A análise": "The analysis", "Automação": "Automation", "Principal": "Home", "Sobre mim": "About me", "Terceiros": "Others", "Dados e BI": "Data and BI", "Interesses": "Interests", "O problema": "The problem", "O que muda": "What changes", "Orçamentos": "Budgets", "Abrir o app": "Open the app", "CRM e leads": "CRM and leads", "Conferência": "Cross-check", "Em paralelo": "In parallel", "O dashboard": "The dashboard", "O relatório": "The report", "O resultado": "The result", "Rode o robô": "Run the bot", "Falar comigo": "Get in touch", "Git e GitHub": "Git and GitHub", "O que eu fiz": "What I did", "PDF e e-mail": "PDF and email", "Ver os casos": "See the cases", "Versão geral": "Overall version", "A conferência": "The cross-check", "App de compra": "Buying app", "Como funciona": "How it works", "IA de ligação": "AI phone calls", "Trabalho · IA": "Work · AI", "Ver no GitHub": "View on GitHub", "Ver o projeto": "View project", "A apresentação": "The presentation", "App de eventos": "Events app", "Automação e IA": "Automation and AI", "Carros parados": "Slow-moving cars", "Estoque e giro": "Stock and turnover", "Jovem Aprendiz": "Young Apprentice", "Linha do tempo": "Timeline", "Página Inicial": "Home page", "SQL e BigQuery": "SQL and BigQuery", "pandas e NumPy": "pandas and NumPy", "Dados fictícios": "Fictional data", "Leitura da nota": "Score reading", "Monte um evento": "Build an event", "Nota do estoque": "Stock score", "Não repete post": "Never repeats a post", "O app de compra": "The buying app", "Outros projetos": "Other projects", "Por curiosidade": "Out of curiosity", "Projeto pessoal": "Personal project", "Sobre o projeto": "About the project", "Explorar ao vivo": "Explore it live", "Simule a ligação": "Simulate the call", "Vamos conversar?": "Shall we talk?", "Dados e validação": "Data and validation", "Do dado à decisão": "From data to decision", "O que eu construí": "What I built", "Projetos pessoais": "Personal projects", "Todos os projetos": "All projects", "Converse com o bot": "Chat with the bot", "Dashboards ao vivo": "Live dashboards", "Escolha uma semana": "Pick a week", "Esteira de entrada": "Intake pipeline", "Fora do expediente": "Outside work", "Abrir em tela cheia": "Open full screen", "Chatbot no WhatsApp": "WhatsApp chatbot", "Conferência da nota": "Score cross-check", "O prompt, em blocos": "The prompt, in blocks", "Robótica no colégio": "Robotics in school", "2025 · CRM no varejo": "2025 · Retail CRM", "Captação e avaliação": "Sourcing and appraisal", "Ciência e Tecnologia": "Science and Technology", "Claude e IA aplicada": "Claude and applied AI", "Comparativo de lojas": "Store comparison", "Dashboard do encarte": "Flyer dashboard", "Estoque de seminovos": "Used-car stock", "Idiomas e interesses": "Languages and interests", "O dashboard, ao vivo": "The dashboard, live", "O primeiro dashboard": "The first dashboard", "Pesquisa e modelagem": "Research and modeling", "engenharia de prompt": "prompt engineering", "Analista de CRM Pleno": "CRM Analyst (mid-level)", "Automação das ofertas": "Offers automation", "Projetos dessa época:": "Projects from this period:", "Pular para o conteúdo": "Skip to content", "rotinas automatizadas": "automated routines", "De onde vêm as ofertas": "Where the offers come from", "Números da base do CRM": "CRM base numbers", "O relatório de leitura": "The reading report", "O relatório de verdade": "The real report", "O resultado do encarte": "The flyer's result", "Onde essa base começou": "Where this foundation started", "Planejamento comercial": "Commercial planning", "Relatórios para gestão": "Reports for management", "Ver o código no GitHub": "View the code on GitHub", "Versão de uma regional": "One regional version", "dashboards em Power BI": "Power BI dashboards", "3 abas · abrir a prévia": "3 tabs · open the preview", "5 abas · abrir a prévia": "5 tabs · open the preview", "72 abas · abrir a prévia": "72 tabs · open the preview", "Automação de relatórios": "Report automation", "Automação de tela (RPA)": "Screen automation (RPA)", "Carregando o dashboard…": "Loading the dashboard…", "Como a nota é conferida": "How the score is checked", "JavaScript e TypeScript": "JavaScript and TypeScript", "Login com senha em hash": "Login with hashed passwords", "Monte a nota você mesmo": "Build the score yourself", "Regra clara e ajustável": "A clear, adjustable rule", "Rode a busca de imagens": "Run the image search", "Análises e apresentações": "Analyses and presentations", "Do dashboard ao processo": "From dashboard to process", "Engenharia da Computação": "Computer Engineering", "Relatórios para a gestão": "Reports for management", "UniAmérica · 2025 a 2026": "UniAmérica · 2025 to 2026", "Ver todos os 14 projetos": "See all 14 projects", "Abrir o dashboard ao vivo": "Open the live dashboard", "Ago. 2025 · CRM no varejo": "Aug. 2025 · Retail CRM", "De onde vinham as ofertas": "Where the offers came from", "Duplo clique abre a placa": "Double-click opens the plate", "Envelhecimento do estoque": "Stock aging", "Instala sem administrador": "Installs without admin rights", "O dashboard e o relatório": "The dashboard and the report", "Veja a esteira de entrada": "See the intake pipeline", "© 2026 Guilherme Ferreira": "© 2026 Guilherme Ferreira", "Controle de gastos pessoal": "Personal expense tracker", "Dados aplicados ao negócio": "Data applied to the business", "O dashboard diário da fila": "The daily queue dashboard", "2025 a 2026 · CRM no varejo": "2025 to 2026 · Retail CRM", "Agendado duas vezes por dia": "Scheduled twice a day", "Dez. 2025 · projeto pessoal": "Dec. 2025 · personal project", "Dez. 2026 · projeto pessoal": "Dec. 2026 · personal project", "Do trabalho e de fora dele.": "From work and beyond.", "Finanças pessoais e mercado": "Personal finance and markets", "Nota do estoque, de 0 a 100": "Stock score, from 0 to 100", "O dashboard que ele confere": "The dashboard it checks", "O projeto e o passo a passo": "The project, step by step", "Projete as próximas semanas": "Project the coming weeks", "Relatório de estoque e giro": "Stock and turnover report", "Simule uma compra parcelada": "Simulate an installment purchase", "Veja o dashboard do encarte": "See the flyer dashboard", "Duplicidade corrigida no fim": "Duplicates fixed at the end", "MBA em Business Intelligence": "MBA in Business Intelligence", "O app da planilha de ofertas": "The offers spreadsheet app", "UFBA · mar. 2022 a fev. 2025": "UFBA · Mar. 2022 to Feb. 2025", "Explorar o dashboard completo": "Explore the full dashboard", "Guilherme Ferreira, portfólio": "Guilherme Ferreira, portfolio", "Lista atualizada toda segunda": "List refreshed every Monday", "Um arquivo por perfil de loja": "One file per store profile", "Ver o dashboard e o relatório": "See the dashboard and the report", "Apresentações para a indústria": "Presentations for suppliers", "O relatório de leitura da nota": "The score reading report", "O relatório semanal por e-mail": "The weekly email report", "casos do problema ao resultado": "cases from problem to result", "Exceções listadas carro a carro": "Exceptions listed car by car", "Mude os cortes e veja os sinais": "Change the cutoffs and see the signals", "O que veio depois na mesma base": "What came next on the same foundation", "Versão geral e uma por regional": "An overall version and one per region", "Grupo NewChase · desde nov. 2026": "Grupo NewChase · since Nov. 2026", "Mapa de calor e evolução semanal": "Heat map and weekly trend", "Processe uma planilha de ofertas": "Process an offers spreadsheet", "A análise de afinidade de compras": "The purchase affinity analysis", "Grupo NewChase · mar. a nov. 2026": "Grupo NewChase · Mar. to Nov. 2026", "PDF e Excel com os mesmos números": "PDF and Excel with the same numbers", "Plano conferido antes de executar": "Plan checked before running", "Relatório de captação e avaliação": "Sourcing and appraisal report", "Veja a leitura da nota do estoque": "See the stock score reading", "Analista de Planejamento Comercial": "Commercial Planning Analyst", "Inglês avançado e espanhol básico.": "Advanced English and basic Spanish.", "Meu primeiro dashboard em Power BI": "My first Power BI dashboard", "Nada sai sem passar pela validação": "Nothing goes out without passing validation", "Nov. 2026 · Planejamento comercial": "Nov. 2026 · Commercial planning", "UniAmérica · fev. 2022 a jul. 2025": "UniAmérica · Feb. 2022 to Jul. 2025", "2026 · CRM e atendimento ao cliente": "2026 · CRM and customer service", "Nov. 2026 · CRM e eventos de vendas": "Nov. 2026 · CRM and sales events", "Painel único com os dados do evento": "A single panel with the event data", "Saber o que comprar e o que segurar": "Knowing what to buy and what to hold", "Uma tabela soma as lojas por praça.": "A table adds up the stores by market.", "Veja o dashboard da nota do estoque": "See the stock score dashboard", "A apresentação do clube de vantagens": "The loyalty club presentation", "A cesta que vem junto com cada marca": "The basket that comes with each brand", "Power BI, Power Query, BigQuery, SQL": "Power BI, Power Query, BigQuery, SQL", "Projeção de Monte Carlo com backtest": "Monte Carlo projection with backtest", "Três casos, do problema ao resultado": "Three cases, from problem to result", "Resumo que abre no celular, sem login": "A summary that opens on the phone, no login", "Guilherme Ferreira · Analista de Dados": "Guilherme Ferreira · Data Analyst", "Resumo semanal em HTML, para o celular": "Weekly HTML summary, for the phone", "Veja a conferência e a leitura da nota": "See the cross-check and the score reading", "Venda por produto, loja, dia e horário": "Sales by product, store, day and hour", "anos com dados no trabalho, desde 2024": "years working with data, since 2024", "A conferência contra a planilha oficial": "The cross-check against the official spreadsheet", "O app que busca as imagens dos produtos": "The app that finds the product images", "Simule a execução da esteira de entrada": "Simulate a run of the intake pipeline", "Conferência e leitura da nota do estoque": "Stock score cross-check and reading", "No celular, gire a tela para ver melhor.": "On a phone, turn it sideways for a better view.", "PitchYes (plataforma de ligações com IA)": "PitchYes (AI calling platform)", "Ver a trajetória e o mapa de habilidades": "See the career path and the skills map", "App de compra guiado pela nota do estoque": "Buying app guided by the stock score", "Dashboard de vendas do encarte de ofertas": "Sales dashboard for the offers flyer", "Nov. a dez. 2026 · Planejamento comercial": "Nov. to Dec. 2026 · Commercial planning", "Out. a nov. 2026 · Planejamento comercial": "Oct. to Nov. 2026 · Commercial planning", "Python, requests, BeautifulSoup, API do X": "Python, requests, BeautifulSoup, X API", "Senhas guardadas em hash, nunca em texto.": "Passwords stored as hashes, never as plain text.", "Veja quanto o encarte vendeu no dashboard": "See how much the flyer sold in the dashboard", "Apresentação para eventos com fornecedores": "Presentation for supplier events", "Cada sinal vem com o motivo, em uma frase.": "Each signal comes with its reason, in one sentence.", "Respondo por e-mail, WhatsApp ou LinkedIn.": "I reply by email, WhatsApp or LinkedIn.", "Feito por vontade própria, para me desafiar": "Made on my own initiative, to challenge myself", "Heineken, logística · mar. 2024 a fev. 2025": "Heineken, logistics · Mar. 2024 to Feb. 2025", "Menu com seis setores e perguntas por setor": "A menu with six departments and questions for each", "Mesma base de código, relatórios diferentes": "Same codebase, different reports", "Quatro etapas, do \"alô\" à visita confirmada": "Four steps, from \"hello\" to a confirmed visit", "Regras documentadas e versionadas no GitHub": "Rules documented and versioned on GitHub", "Robô que posta estatísticas de futebol no X": "A bot that posts football stats on X", "Veja como a planilha de ofertas é preparada": "See how the offers spreadsheet is prepared", "Ver a fila de compra e avisar cada regional": "See the purchase queue and alert each region", "As compras acima da FIPE aparecem uma a uma.": "Purchases above the FIPE price table show up one by one.", "Automação da planilha e das imagens de ofertas": "Automating the offers spreadsheet and images", "Todos os valores comparados, nenhuma diferença": "Every value compared, no differences", "JavaScript, PWA, IndexedDB. Feito com o Claude.": "JavaScript, PWA, IndexedDB. Built with Claude.", "Veja os relatórios de estoque, captação e lojas": "See the stock, sourcing and store reports", "Achar os carros parados antes que virem prejuízo": "Find slow-moving cars before they become a loss", "Filtros, destaque cruzado e detalhe carro a carro": "Filters, cross-highlighting and car-by-car detail", "Planilha montada à mão, arquivo pronto para o CRM": "Hand-built spreadsheet, a file ready for the CRM", "Um duplo clique numa loja abre a lista de placas.": "Double-clicking a store opens its list of plates.", "Uma versão em Excel atende quem não usa Power BI.": "An Excel version serves those who don't use Power BI.", "A página de lojas compara a espera entre as lojas.": "The stores page compares the wait across stores.", "App que automatiza a montagem de eventos de vendas": "An app that automates setting up sales events", "Apresentação e análise de compras para a indústria": "Presentation and purchase analysis for suppliers", "Números inventados, sem relação com valores reais.": "Made-up numbers, unrelated to real values.", "Objeções e regras de compliance escritas no prompt": "Objections and compliance rules written into the prompt", "Entrega ao time certo, só no horário de atendimento": "Handed to the right team, only during business hours", "Imagens buscadas sozinhas, com resumo do que falhou": "Images found automatically, with a summary of what failed", "O ranking das lojas mostra onde a marca vende mais.": "The store ranking shows where the brand sells most.", "Relatórios automáticos de estoque, captação e lojas": "Automated stock, sourcing and store reports", "Anúncios de redes sociais roteados por palavra-chave": "Social media ads routed by keyword", "Fluxos de chatbot no WhatsApp para uma concessionária": "WhatsApp chatbot flows for a car dealership", "Trechos adaptados do código, que é público no GitHub.": "Adapted excerpts of the code, which is public on GitHub.", "Dashboard completo para explorar, com dados inventados": "A full dashboard to explore, with made-up data", "Os dados ficam só no aparelho: nada vai para servidor.": "The data stays on the device: nothing goes to a server.", "Rede de concessionárias · CRM e planejamento comercial": "Dealership network · CRM and commercial planning", "Converx (plataforma de atendimento baseada no Chatwoot)": "Converx (customer service platform based on Chatwoot)", "Novo Mix, rede de supermercados · jul. 2025 a fev. 2026": "Novo Mix, supermarket chain · Jul. 2025 to Feb. 2026", "Os cortes são parâmetros, fáceis de ajustar com a área.": "The cutoffs are parameters, easy to tune with the team.", "Cada número vem com a variação contra a semana anterior.": "Each number comes with the change from the previous week.", "Esteira de entrada: dashboard diário e relatório semanal": "Intake pipeline: daily dashboard and weekly report", "Python, BigQuery, SQL, pandas, Playwright, openpyxl, HTML": "Python, BigQuery, SQL, pandas, Playwright, openpyxl, HTML", "Atualização automática pelas versões publicadas no GitHub.": "Automatic updates from the releases published on GitHub.", "Lê os arquivos exportados do BigQuery e agrega por semana.": "Reads the files exported from BigQuery and aggregates by week.", "O ranking mostra os produtos do encarte que mais venderam.": "The ranking shows the flyer's best-selling products.", "Transformo dados de estoque em decisões de compra e venda.": "I turn stock data into buying and selling decisions.", "Um cache guarda o último post e compara antes de publicar.": "A cache keeps the last post and compares before publishing.", "O fluxo mostra quantos carros entram e saem da fila por dia.": "The flow shows how many cars enter and leave the queue each day.", "Trechos adaptados do código do app, que é público no GitHub.": "Adapted excerpts of the app's code, which is public on GitHub.", "Power BI, Power Query, BigQuery, Python, pandas, PDF e e-mail": "Power BI, Power Query, BigQuery, Python, pandas, PDF and email", "Cada caso junta os projetos que resolveram um problema da área.": "Each case brings together the projects that solved a problem for the team.", "Como eu desenho dashboards": "How I design dashboards", "Leitura em 5 segundos": "The 5-second read", "Visão geral, filtro e detalhe": "Overview, filter, then detail", "A conclusão primeiro": "Bottom line up front", "Três camadas": "Three layers", "Um indicador com meta": "One indicator, with a target", "Gestão por exceção": "Management by exception", "Relatórios automáticos": "Automated reports", "Quando o assunto pede detalhe": "When the subject calls for detail", "Ver o relatório de auditoria": "See the audit report", "Princípios de design": "Design principles", "Ver os seis princípios": "See the six principles", "Início": "Home", "Começar": "Start", "projetos": "projects", "Os 14 projetos, em ordem": "The 14 projects, in order", "Desde nov. 2026": "Since Nov. 2026", "Mar. a nov. 2026": "Mar. to Nov. 2026", "Rede de concessionárias · Planejamento comercial": "Dealership network · Commercial planning", "Rede de concessionárias · CRM": "Dealership network · CRM", "Varejo, o primeiro dashboard": "Retail, the first dashboard", "Quem eu sou": "Who I am", "Os projetos, de relance": "The projects at a glance", "Clique para abrir, ou siga em ordem depois do Sobre mim.": "Click to open one, or follow them in order after About me.", "Transformo dados de estoque em": "I turn stock data into", "decisões de compra e venda": "buying and selling decisions", "Aqui estão 14 projetos, em ordem, do estoque ao varejo, onde comecei.": "Here are 14 projects, in order, from stock to retail, where I started.", "Varejo": "Retail", "Quer ver meu currículo?": "Want to see my résumé?", "Manda uma mensagem que eu envio.": "Send me a message and I'll share it.", "Fora do trabalho": "Outside work", "Do que eu gosto quando não estou mexendo com dados, e onde isso já virou projeto.": "What I enjoy when I'm not working with data, and where it has already turned into a project.", "Música": "Music", "Jogos": "Games", "Cinema": "Movies", "Cultura geek": "Geek culture", "Aviação": "Aviation", "Robótica": "Robotics", "Virou projeto: um robô de estatísticas do Vitória.": "It became a project: a stats bot for the Vitória football club.", "Mercado financeiro": "Financial markets", "Virou projeto: o meu app de controle de gastos.": "It became a project: my personal expense tracker app.", "Design": "Design", "Erro 404": "Error 404", "Rota não encontrada": "Route not found", "Este voo não consta no plano. Vamos voltar para a base.": "This flight isn't in the flight plan. Let's head back to base.", "Voo GF404": "Flight GF404", "Destino desconhecido": "Destination unknown", "Status: retornando": "Status: returning", "Voltar para a base": "Back to base", "Ver os projetos": "See the projects", "Bandeirada! Você chegou ao fim deste projeto.": "Chequered flag! You've reached the end of this project.", "Cena pós-créditos": "Post-credits scene", "O próximo projeto já está em construção.": "The next project is already under construction.", "Rever a cena": "Replay the scene", "Episódio XV": "Episode XV", "Uma nova consulta": "A New Query", "Depois de 14 projetos, o estoque vive um raro período de paz. Os dashboards estão no ar e as planilhas rebeldes foram domadas.": "After 14 projects, the stock enjoys a rare period of peace. The dashboards are live and the rebel spreadsheets have been tamed.", "Mas novos dados se aproximam do horizonte. Armado com Python, Power BI e BigQuery, Guilherme Ferreira já prepara a próxima missão.": "But new data is approaching on the horizon. Armed with Python, Power BI and BigQuery, Guilherme Ferreira is already preparing the next mission.", "O próximo projeto já está em construção...": "The next project is already under construction...", "Ver em modo planilha": "View as spreadsheet", "Modo planilha": "Spreadsheet view", "Talvez esta página exista em outra dimensão. Enquanto isso, ↑↑↓↓←→←→BA (ou 5 toques no nome lá em cima) libera um voo de bônus.": "Maybe this page exists in another dimension. Meanwhile, ↑↑↓↓←→←→BA (or 5 taps on the name up top) unlocks a bonus flight.", "Créditos": "Credits", "Ideia, dados e código": "Idea, data and code", "Ferramentas": "Tools", "Python, Power BI, BigQuery, SQL e Excel": "Python, Power BI, BigQuery, SQL and Excel", "Projetos neste site": "Projects on this site", "Números": "Numbers", "Todos inventados, como manda o figurino": "All made up, as it should be", "Trilha sonora": "Soundtrack", "Beatles e pagode": "Beatles and pagode", "Gravado em": "Filmed in", "Salvador, Bahia": "Salvador, Bahia, Brazil", "Nenhuma planilha foi ferida durante a produção deste site.": "No spreadsheets were harmed in the making of this site.", "Ainda aqui?": "Still here?", "O site já acabou... ou não?": "The site is over... or is it?", "Quase lá...": "Almost there...", "Silêncio, vai começar.": "Quiet, it's about to start.", "Com grandes bases de dados vêm grandes responsabilidades. Por isso, todos os números aqui são inventados.": "With great databases comes great responsibility. That's why every number here is made up.", "Abrir portal para a dimensão planilha": "Open portal to the spreadsheet dimension", "Para a melhor experiência, abra este site no computador.": "For the best experience, open this site on a computer.", "Fechar aviso": "Close notice", "Há pouco tempo, num banco de dados muito, muito distante....": "Not so long ago, in a database far, far away....", "Cada loja é comparada com a mediana do grupo em cada indicador.": "Each store is compared with the group median on every indicator.", "Equipe Love Tec, Escola SESI Reitor Miguel Calmon · 2017 a 2018": "Love Tec team, SESI Reitor Miguel Calmon School · 2017 to 2018", "Clicar numa loja, num dia ou numa barra filtra as outras visões.": "Clicking a store, a day or a bar filters the other views.", "Qualquer número abre até o carro, pelo chassi, com dois cliques.": "Any number drills down to the car, by chassis number, in two clicks.", "Dinheiro sempre em centavos inteiros, sem erro de arredondamento.": "Money is always kept in whole cents, with no rounding errors.", "Python, Playwright, requests, BeautifulSoup, Tkinter, PyInstaller": "Python, Playwright, requests, BeautifulSoup, Tkinter, PyInstaller", "A semana inteira em uma tela de celular, sem login e sem servidor.": "The whole week on one phone screen, with no login and no server.", "Roda às 9h e às 22h, com log e modo de teste que só mostra o texto.": "Runs at 9 a.m. and 10 p.m., with a log and a test mode that only shows the text.", "O resultado é um arquivo só, fácil de mandar por e-mail ou mensagem.": "The result is a single file, easy to send by email or message.", "Python, pandas, Streamlit, openpyxl, JSON, Tkinter, PyAutoGUI, PyInstaller": "Python, pandas, Streamlit, openpyxl, JSON, Tkinter, PyAutoGUI, PyInstaller", "Prompt de IA de ligação que convida clientes para um evento de vendas": "AI phone-call prompt that invites customers to a sales event", "Testa cenários, como vender primeiro os carros parados há mais tempo.": "It tests scenarios, such as selling the longest-standing cars first.", "A página de carros críticos lista as placas que esperam há mais tempo.": "The critical cars page lists the plates that have waited the longest.", "Os carros acima de 180 dias aparecem um a um, com o valor que prendem.": "Cars over 180 days show up one by one, with the money they tie up.", "Trechos adaptados do projeto, com nomes de tabelas e campos genéricos.": "Adapted excerpts of the project, with generic table and field names.", "A planilha que acompanha o PDF, com o detalhe por loja e carro a carro:": "The spreadsheet that comes with the PDF, with store and car-by-car detail:", "As semanas que ainda não amadureceram aparecem em cinza, fora da conta.": "Weeks that haven't matured yet show in gray, left out of the count.", "A participação de cada marca vem do faturamento da categoria no período.": "Each brand's share comes from the category's revenue in the period.", "A segunda página abre a venda por loja, por dia da semana e por horário.": "The second page breaks sales down by store, day of the week and hour.", "Indicador sem amostra suficiente fica em branco, em vez de virar alerta.": "An indicator without enough sample stays blank instead of becoming an alert.", "Lê as mesmas tabelas do dashboard e refaz cada métrica, semana a semana.": "It reads the same tables as the dashboard and rebuilds each metric, week by week.", "Projetos pessoais, feitos fora do trabalho, com código aberto no GitHub.": "Personal projects, made outside work, with open source code on GitHub.", "Combina a nota da família, as vendas de 90 dias e a cobertura do estoque.": "It combines the family's score, 90-day sales and stock coverage.", "Dashboards de Power BI recriados com dados inventados. Clique para mexer.": "Power BI dashboards rebuilt with made-up data. Click to explore.", "Uma compra dividida com outra pessoa fecha no centavo, parcela a parcela.": "A purchase split with another person balances to the cent, installment by installment.", "Passe o mouse ou toque numa habilidade para ver os projetos ligados a ela.": "Hover over or tap a skill to see the projects linked to it.", "Um mapa de calor cruza praça e semana para mostrar onde o problema cresce.": "A heat map crosses market and week to show where the problem is growing.", "Cada valor conferido contra a planilha oficial, um a um. Nenhuma diferença.": "Every value checked against the official spreadsheet, one by one. No differences.", "O Excel traz o estoque carro a carro, por loja, por faixa e semana a semana.": "The Excel file has the stock car by car, by store, by bracket and week by week.", "A cobertura é o estoque dividido pela venda média diária dos últimos 90 dias.": "Coverage is the stock divided by the average daily sales of the last 90 days.", "A tela mostra o arquivo atual, quantas linhas faltam e o log de cada produto.": "The screen shows the current file, how many rows are left and the log for each product.", "Cinco faixas, de Crítico a Saudável, definem a cor e o alerta de cada visual.": "Five bands, from Critical to Healthy, set the color and the alert of each visual.", "Linha que já tem link é pulada, então dá para parar e retomar do mesmo ponto.": "Rows that already have a link are skipped, so you can stop and resume from the same point.", "Link de miniatura não entra: o item vai para a lista de falhas, com o motivo.": "Thumbnail links are rejected: the item goes to the failure list, with the reason.", "PitchYes (plataforma de ligações com IA), engenharia de prompt, CRM, WhatsApp": "PitchYes (AI calling platform), prompt engineering, CRM, WhatsApp", "Estar no terço pior do grupo acende um alerta; no terço melhor, é ponto forte.": "Being in the group's worst third triggers an alert; in the best third, it's a strength.", "A visão geral mostra quantos carros estão na fila e quantos passaram de 30 dias.": "The overview shows how many cars are in the queue and how many are past 30 days.", "Para a marca em foco: faturamento, cupons, clientes únicos e unidades por cupom.": "For the brand in focus: revenue, receipts, unique customers and units per receipt.", "Raspagem com requests e BeautifulSoup, com o nome do time normalizado sem acento.": "Scraping with requests and BeautifulSoup, with team names normalized without accents.", "Cada família ganha uma nota, e a nota geral pondera as notas pelo valor em estoque.": "Each family gets a score, and the overall score weights the scores by stock value.", "Preço vazio herda o da linha de cima quando o produto é da mesma família de código.": "An empty price inherits the one from the row above when the product is in the same code family.", "A posição diária vira faixas de idade por praça e loja, com a variação de sete dias.": "The daily position becomes age brackets by market and store, with the seven-day change.", "O post sai sozinho e nunca se repete: se os números não mudaram, o robô não publica.": "The post goes out on its own and never repeats: if the numbers haven't changed, the bot doesn't publish.", "Quatro pilares com peso: liquidez 35%, capital 30%, mercado 20% e rentabilidade 15%.": "Four weighted pillars: liquidity 35%, capital 30%, market 20% and profitability 15%.", "Converx (plataforma de atendimento baseada no Chatwoot), Typebot, JavaScript, JSON, WhatsApp": "Converx (customer service platform based on Chatwoot), Typebot, JavaScript, JSON, WhatsApp", "O texto aponta o que puxa cada loja para baixo e para cima, contra a mediana do grupo.": "The text points out what pulls each store down and up, against the group median.", "O resumo chega por mensagem e abre em qualquer aparelho, sem senha e sem instalar nada.": "The summary arrives by message and opens on any device, with no password and nothing to install.", "As consultas ficam em cache e a automação roda numa linha separada, sem travar a janela.": "Queries are cached and the automation runs on a separate thread, without freezing the window.", "Pausar, ou a barra de espaço, segura o processo; a tecla Esc encerra a qualquer momento.": "Pause, or the space bar, holds the process; the Esc key stops it at any time.", "A cesta reúne os itens mais comprados nos cupons que têm a marca, agrupados por categoria.": "The basket gathers the items bought most often on receipts that include the brand, grouped by category.", "O PDF é relido depois de pronto: se um número do texto não está nos dados, nada é enviado.": "The PDF is reread once it's ready: if a number in the text isn't in the data, nothing is sent.", "A apresentação fecha com o próximo passo: espaço, segmento e período definidos com a marca.": "The presentation ends with the next step: space, segment and period agreed with the brand.", "Cada regional e a diretoria, toda semana. Substituiu o aviso manual, regional por regional.": "Each regional manager and the leadership, every week. It replaced the manual alert, region by region.", "Cartões, faturas e parcelas fechando no centavo, com os dados guardados só no seu aparelho.": "Cards, statements and installments that balance to the cent, with the data stored only on your device.", "Loja a loja, as lojas que convertem menos da metade da média do grupo aparecem em destaque.": "Store by store, the stores that convert less than half the group average are highlighted.", "Um sistema de pontos procura, nas primeiras 20 linhas, qual delas é o cabeçalho de verdade.": "A scoring system looks through the first 20 rows for the one that is the real header.", "Loja a loja, a cobertura é comparada com a meta, e as lojas acima dela aparecem em destaque.": "Store by store, coverage is compared with the target, and the stores above it are highlighted.", "O evento leva a data no nome, e o time ganha um número quando já existe um com o mesmo nome.": "The event carries the date in its name, and the team gets a number when one with the same name already exists.", "A proposta para a marca deixa de ser genérica: a oferta já sai com a cesta e as lojas certas.": "The pitch to the brand stops being generic: the offer already comes with the right basket and stores.", "A consulta traz a fila do dia: cada carro comprado, há quantos dias espera e em que loja está.": "The query brings the day's queue: each car bought, how many days it has waited and which store it's in.", "Antes de comprar um seminovo, o avaliador já sabe se aquela família está em alta ou encalhando.": "Before buying a used car, the appraiser already knows whether that family is selling well or getting stuck.", "Cada perfil de loja (Geral, Premium ou os dois) gera o seu arquivo, com a lista de lojas certa.": "Each store profile (General, Premium or both) generates its own file, with the right list of stores.", "Quantas avaliações viram compra, de onde vem o carro e quanto se paga em relação à tabela FIPE.": "How many appraisals turn into purchases, where the cars come from and how much is paid against the FIPE price table.", "A origem mostra de onde vem cada carro, como troca por novo, troca por seminovo e compra direta.": "The origin shows where each car comes from, such as a trade-in for a new car, a trade-in for a used car, or a direct purchase.", "Cada edição se compara com a anterior da mesma pessoa e a manchete é escrita a partir dos dados.": "Each edition compares itself with the same person's previous one, and the headline is written from the data.", "As saídas que não foram venda aparecem uma a uma, com o motivo, para serem tratadas como exceção.": "Exits that weren't sales show up one by one, with the reason, to be handled as exceptions.", "Cada regional recebe toda semana só a parte dela, no mesmo dia, e nada sai se a validação falhar.": "Each region gets only its own part every week, on the same day, and nothing goes out if validation fails.", "A conta fecha: a soma por loja, por praça, por diretor e por pilar dá exatamente a mesma variação.": "It adds up: the sum by store, by market, by director and by pillar gives exactly the same change.", "Primeiro vem uma etapa só de leitura: cada e-mail é classificado em OK, sem loja, inativo ou novo.": "First comes a read-only step: each email is classified as OK, missing store, inactive or new.", "Qual carro comprar, qual segurar, qual vender? Um número de 0 a 100 responde, família por família.": "Which car to buy, which to hold, which to sell? A number from 0 to 100 answers, family by family.", "As famílias, lojas e carros que mais puxaram a nota aparecem em ordem, com o detalhe carro a carro.": "The families, stores and cars that moved the score the most are listed in order, with car-by-car detail.", "Código curto vira código interno vendido por quilo; o resto é código de barras vendido por unidade.": "A short code becomes an internal code sold by the kilo; the rest are barcodes sold by the unit.", "Quantos dias de venda o estoque tem, quanto dele já passou de 90 dias e quais carros pedem decisão.": "How many days of sales the stock covers, how much of it is past 90 days and which cars need a decision.", "A validação confere data da posição, histórico, colunas e totais antes de montar qualquer documento.": "Validation checks the position date, history, columns and totals before building any document.", "Os cliques se ajustam à resolução e à escala de cada monitor, para funcionar fora do meu computador.": "The clicks adapt to each monitor's resolution and scaling, so it works beyond my own computer.", "Onde o estoque está envelhecendo e quanto dele já passou do limite, por praça, loja e faixa de idade.": "Where the stock is aging and how much of it is already past the limit, by market, store and age bracket.", "A página de resumo junta total vendido, ticket médio, média de itens e clientes cadastrados no período.": "The summary page brings together total sales, average ticket, average items and registered customers in the period.", "Cada regional recebe toda semana só a parte dela, no mesmo dia, e nada é enviado se a validação falhar.": "Each region gets only its own part every week, on the same day, and nothing is sent if validation fails.", "A mesa passa a comprar com a mesma régua em todas as praças, e a lista se atualiza sozinha toda segunda.": "The buying desk now buys with the same yardstick in every market, and the list refreshes itself every Monday.", "Três relatórios em PDF e Excel e um resumo da semana que abre no celular, para quem não abre o Power BI.": "Three reports in PDF and Excel and a weekly summary that opens on the phone, for those who don't open Power BI.", "A captação deixa de ser só volume de avaliações: o gestor vê quanto vira compra, a que preço e onde agir.": "Sourcing stops being just a count of appraisals: the manager sees how many turn into purchases, at what price and where to act.", "A conversão só conta avaliações com 21 dias ou mais, porque a compra leva semanas para entrar no sistema.": "Conversion only counts appraisals that are 21 days old or more, because a purchase takes weeks to reach the system.", "As faixas de idade mostram quanto do estoque e do valor está em cada faixa, de até 30 dias a mais de 180.": "The age brackets show how much of the stock and its value sits in each bracket, from up to 30 days to over 180.", "Em vez de olhar um indicador por vez, o gestor vê numa página quais lojas acendem mais alertas e por quê.": "Instead of looking at one indicator at a time, the manager sees on one page which stores raise the most alerts and why.", "Um robô que lê as chances do meu time na tabela e posta sozinho, duas vezes por dia, só quando algo muda.": "A bot that reads my team's odds in the league table and posts on its own, twice a day, only when something changes.", "A conversa com a indústria passa a começar pelos dados do clube e pelo resultado das campanhas anteriores.": "The conversation with suppliers now starts from the club's data and the results of past campaigns.", "A variação da nota é dividida entre os carros que entraram, os que saíram e a mudança de nota das famílias.": "The change in the score is split between the cars that came in, the ones that left and the change in the families' scores.", "Um dashboard diário do envelhecimento do estoque: o que passou de 60 dias, por praça, loja e faixa de idade.": "A daily dashboard of stock aging: what has passed 60 days, by market, store and age bracket.", "No exemplo, a cesta vira ideias de ação: oferta combinada, notificação segmentada e proposta para a indústria.": "In the example, the basket turns into action ideas: a bundled offer, a targeted notification and a pitch to suppliers.", "Cada loja comparada com as outras em sete indicadores, da avaliação à venda, com alerta no terço pior do grupo.": "Each store compared with the others on seven indicators, from appraisal to sale, with an alert in the group's worst third.", "O que o cliente leva junto com cada cerveja: o peso de cada marca, onde ela vende mais e a cesta que vem junto.": "What customers buy along with each beer: each brand's weight, where it sells most and the basket that comes with it.", "Os gestores de cada praça, todo dia. Substituiu a espera pelo fechamento do mês para ver o estoque envelhecido.": "The managers of each market, every day. It replaced waiting for the month-end close to see the aged stock.", "O resultado de cada campanha compara as vendas dos produtos participantes no mês da campanha com o mês anterior.": "Each campaign's result compares the sales of the participating products in the campaign month with the previous month.", "Montar um evento deixou de ser uma tarde de cliques e virou colar a lista, conferir o plano e acompanhar a barra.": "Setting up an event stopped being an afternoon of clicks: now it's paste the list, check the plan and watch the progress bar.", "Cruza com a planilha oficial pela chave semana, família e métrica e aponta qualquer diferença acima da tolerância.": "It matches the official spreadsheet on the week, family and metric key and flags any difference above the tolerance.", "Antes de montar o documento, as validações conferem frescor, volume e totais. O que não passa bloqueia o relatório.": "Before building the document, validations check freshness, volume and totals. Whatever fails blocks the report.", "Consórcio e peças, que são atendidos por outro setor, recebem o contato desse setor e a conversa é resolvida no CRM.": "Consórcio (buying groups) and parts, handled by another department, get that department's contact and the conversation is resolved in the CRM.", "O gestor vê numa página se o estoque está do tamanho certo para o ritmo de venda e quais carros pedem decisão agora.": "On one page, the manager sees whether the stock is the right size for the sales pace and which cars need a decision now.", "No arquivo final, código ou preço faltando fica em vermelho, e quilo ou código interno fica em amarelo para conferir.": "In the final file, a missing code or price is marked red, and kilo or internal codes are marked yellow for review.", "Telas reais do app no celular, com os dados de exemplo que ele mesmo carrega. Arraste para o lado para ver as outras.": "Real screens of the app on a phone, with the sample data it loads itself. Swipe sideways to see the others.", "Toda mudança de regra é testada antes de chegar ao dashboard, e a projeção mostra para onde a nota vai se nada mudar.": "Every rule change is tested before it reaches the dashboard, and the projection shows where the score is heading if nothing changes.", "Os números do clube saem da base do CRM: clientes cadastrados, participação nas compras, clientes ativos e ticket médio.": "The club's numbers come from the CRM base: registered customers, share of purchases, active customers and average ticket.", "Um app de desktop que monta um evento de vendas inteiro, com time, vendedores e leads, a partir de uma lista de e-mails.": "A desktop app that sets up an entire sales event, with team, salespeople and leads, from a list of emails.", "Carro parado custa todo dia. O envelhecimento do estoque só aparecia no fechamento do mês, quando já era tarde para agir.": "A slow-moving car costs money every day. Stock aging only showed up at the month-end close, when it was too late to act.", "Cada valor da nota do estoque conferido contra a planilha oficial, e um relatório que explica por que a nota subiu ou caiu.": "Every value of the stock score checked against the official spreadsheet, and a report that explains why the score went up or down.", "É o arquivo que o script gera, só que com lojas, diretores e números inventados. Use as abas e os filtros como no original.": "It's the file the script generates, only with made-up stores, directors and numbers. Use the tabs and filters as in the original.", "O trabalho não é só automatizar. É também avaliar se os números fazem sentido, auditar, dar manutenção e tratar as exceções.": "The job isn't just automating. It's also judging whether the numbers make sense, auditing, maintaining and handling the exceptions.", "A projeção sorteia variações semanais do histórico recente, e um backtest mede se o valor real caiu dentro da faixa prevista.": "The projection draws weekly changes from recent history, and a backtest measures whether the real value fell within the predicted range.", "O gestor de cada praça vê no mesmo dia onde passou do limite e abre a lista de placas para agir, sem esperar o fechamento do mês.": "Each market's manager sees the same day where the limit was passed and opens the list of plates to act, without waiting for the month-end close.", "Uma nota de 0 a 100 para cada família de veículo, um app que leva essa nota para a compra e uma conferência que garante os números.": "A 0 to 100 score for each vehicle family, an app that brings that score to the buying decision and a cross-check that guarantees the numbers.", "Cada espaço para ações aparece com o que entrega: banner, carrossel, jornal de ofertas, notificação, cupons e campanhas segmentadas.": "Each advertising space shows what it delivers: banner, carousel, offers flyer, notification, coupons and targeted campaigns.", "Cada resposta vira uma variável (setor, modelo, câmbio, ano, faixa de preço, serviço, data), que o vendedor já recebe pronta no CRM.": "Each answer becomes a variable (department, model, transmission, year, price range, service, date) that the salesperson receives ready in the CRM.", "Dois apps que transformam a planilha de ofertas montada à mão no arquivo pronto para o CRM, já com o link da imagem de cada produto.": "Two apps that turn the hand-built offers spreadsheet into a file ready for the CRM, with each product's image link already in it.", "Vendedor sem a loja recebe o acesso, inativo é reativado e e-mail novo vira usuário com nome sugerido, tudo antes de entrar no time.": "A salesperson missing the store gets access, an inactive one is reactivated and a new email becomes a user with a suggested name, all before joining the team.", "Roda com um comando, também offline, e o texto é conferido contra os números: se um número do texto não está nos dados, o PDF não sai.": "It runs with one command, offline too, and the text is checked against the numbers: if a number in the text isn't in the data, the PDF doesn't go out.", "Bacharel em Ciência e Tecnologia (UFBA) e em Engenharia da Computação (UniAmérica). MBA em Business Intelligence pela UniAmérica, 2026.": "Bachelor's in Science and Technology (UFBA) and in Computer Engineering (UniAmérica). MBA in Business Intelligence from UniAmérica, 2026.", "Os seminovos comprados que ainda não chegaram ao pátio, num dashboard diário: quantos são, há quanto tempo esperam e em que loja estão.": "The used cars bought but not yet at the yard, in a daily dashboard: how many there are, how long they've waited and which store they're in.", "Por que uma marca deveria anunciar no clube de vantagens: os espaços no app e no WhatsApp, os números da base e o resultado das campanhas.": "Why a brand should advertise in the loyalty club: the spaces in the app and on WhatsApp, the base's numbers and the results of past campaigns.", "Uma apresentação do clube de vantagens para as marcas e uma análise do que o cliente leva junto com cada cerveja, as duas com dados do CRM.": "A loyalty club presentation for brands and an analysis of what customers buy along with each beer, both using CRM data.", "Opção inválida reenvia o menu com uma dica, e quem não responde recebe até três lembretes antes de a conversa ser encerrada por inatividade.": "An invalid option resends the menu with a hint, and anyone who doesn't reply gets up to three reminders before the chat is closed for inactivity.", "Meu primeiro dashboard em Power BI, feito por conta própria para me desafiar. Mais simples que os dashboards de hoje, mostra de onde eu parti.": "My first Power BI dashboard, made on my own to challenge myself. Simpler than today's dashboards, it shows where I started.", "Quando a nota muda, a explicação já vem junto: dá para auditar o número, achar a exceção e corrigir a regra antes que ela vire decisão errada.": "When the score changes, the explanation comes with it: you can audit the number, find the exception and fix the rule before it becomes a wrong decision.", "A fila deixou de ser invisível: cada loja vê no mesmo dia quais carros estão atrasados, e a mesma fila alimenta o relatório que sai por e-mail.": "The queue stopped being invisible: each store sees the same day which cars are late, and the same queue feeds the report that goes out by email.", "Carro parado custa todo dia. Sem uma visão diária, o envelhecimento do estoque só aparecia no fechamento do mês, quando já era tarde para agir.": "A slow-moving car costs money every day. Without a daily view, stock aging only showed up at the month-end close, when it was too late to act.", "Torcedor confere a tabela e as probabilidades várias vezes por dia. Eu queria um resumo automático, sem repetir post quando nada tivesse mudado.": "Fans check the table and the odds several times a day. I wanted an automatic summary that wouldn't repeat a post when nothing had changed.", "A gestão de seminovos, toda semana, e a mesa de compra, a cada avaliação. Substituiu a leitura de relatórios separados na hora de decidir onde agir.": "Used-car management, every week, and the buying desk, at every appraisal. It replaced reading separate reports when deciding where to act.", "A importação da semana virou alguns cliques, e os erros que antes passavam despercebidos agora aparecem pintados no arquivo antes de subir para o CRM.": "The weekly import became a few clicks, and the errors that used to slip through now show up highlighted in the file before it goes to the CRM.", "Cada setor tem a sua etiqueta e o seu time no CRM. A entrega é feita pela integração entre o Typebot e o Converx, sem ninguém repassar a conversa à mão.": "Each department has its own tag and its own team in the CRM. The hand-off is done by the integration between Typebot and Converx, with nobody passing the chat along by hand.", "Um dashboard em Power BI sobre a posição diária do estoque: quanto passou de 60 dias, por praça, loja e faixa de idade, e como isso evolui semana a semana.": "A Power BI dashboard on the daily stock position: how much has passed 60 days, by market, store and age bracket, and how it evolves week by week.", "Os números reais ficam de fora por sigilo. Telas, relatórios e demonstrações usam dados inventados, com a mesma estrutura e as mesmas regras do trabalho real.": "The real numbers are left out for confidentiality. Screens, reports and demos use made-up data, with the same structure and rules as the real work.", "App web para controlar cartões de crédito, faturas, parcelas, gastos de terceiros, orçamentos e metas. Funciona no celular e no computador e abre sem internet.": "A web app to manage credit cards, statements, installments, other people's expenses, budgets and goals. It works on phone and computer and opens offline.", "Os seminovos comprados que ainda não chegaram ao pátio: um dashboard diário para acompanhar a fila e um relatório por e-mail toda semana, geral e por regional.": "The used cars bought but not yet at the yard: a daily dashboard to follow the queue and a weekly email report, overall and per region.", "Na avaliação de compra, a decisão dependia da experiência de cada avaliador. Ele não tinha à mão como cada família estava vendendo nem quanto já havia em estoque.": "When appraising a purchase, the decision depended on each appraiser's experience. They didn't have at hand how each family was selling or how much was already in stock.", "Respostas curtas como \"sim\", \"pode\" e \"nenhuma\" são lidas no contexto da última pergunta, para a conversa sempre andar e nunca repetir uma pergunta já respondida.": "Short answers like \"yes\", \"sure\" and \"none\" are read in the context of the last question, so the chat always moves forward and never repeats a question already answered.", "Do primeiro dashboard no varejo aos dashboards, conferências e automações do estoque de uma rede de concessionárias. Clique num projeto para ver como ele funciona.": "From my first retail dashboard to the stock dashboards, cross-checks and automations of a dealership network. Click a project to see how it works.", "A coluna de imagens deixou de ser preenchida à mão: o app faz a busca sozinho e o resumo diz exatamente quais produtos ainda pedem atenção antes de subir o arquivo.": "The image column no longer has to be filled in by hand: the app does the search itself and the summary says exactly which products still need attention before the file goes up.", "Um bloco de código calcula o dia da semana e a hora no fuso de Brasília. Com isso, o bot decide se transfere a conversa na hora ou se avisa o horário de atendimento.": "A code block works out the weekday and the time in the Brasília time zone. With that, the bot decides whether to transfer the chat right away or tell the customer the business hours.", "O arquivo de ofertas do CRM pedia o link de uma imagem para cada produto. Este app de desktop pesquisa cada item, pega o link da imagem e preenche a planilha sozinho.": "The CRM offers file needed an image link for each product. This desktop app searches each item, gets the image link and fills in the spreadsheet on its own.", "Toda semana a rede lançava um encarte de ofertas, mas depois ninguém sabia direito quanto ele tinha vendido, nem quais produtos, lojas e horários puxaram o resultado.": "Every week the chain launched an offers flyer, but afterwards nobody really knew how much it had sold, or which products, stores and hours drove the result.", "Um dashboard em Power BI sobre a posição diária do estoque. Ele mostra quanto passou de 60 dias, por praça, loja e faixa de idade, e como isso evolui semana a semana.": "A Power BI dashboard on the daily stock position. It shows how much has passed 60 days, by market, store and age bracket, and how that evolves week by week.", "Um robô em Python que lê a classificação e as probabilidades de rebaixamento, Libertadores e Sul-Americana numa página pública, monta o texto e publica pela API do X.": "A Python bot that reads the standings and the odds of relegation, Libertadores and Sul-Americana on a public page, writes the text and posts through the X API.", "A esteira de entrada: um dashboard com os carros comprados que ainda não chegaram ao pátio e um relatório por e-mail toda semana, geral e por regional, em dois projetos.": "The intake pipeline: a dashboard with the cars bought but not yet at the yard and a weekly email report, overall and per region, in two projects.", "Mensagem que chega de um anúncio do Facebook ou do Instagram é lida por palavras-chave (\"zero km\", \"seminovo\", \"revisão\") e vai direto para o time certo, sem passar pelo menu.": "A message coming from a Facebook or Instagram ad is read for keywords (\"zero km\", \"used\", \"service\") and goes straight to the right team, skipping the menu.", "Nem todo gestor abre o Power BI. Estoque, captação e desempenho das lojas precisavam chegar prontos, com o que pede decisão em destaque, sem alguém montar cada relatório à mão.": "Not every manager opens Power BI. Stock, sourcing and store performance had to arrive ready, with what needs a decision highlighted, without someone building each report by hand.", "Em vez de números soltos, o gestor começa a semana com uma lista: as famílias que mais puxam a nota para baixo, a ação sugerida para cada uma e os carros que explicam o problema.": "Instead of loose numbers, the manager starts the week with a list: the families that pull the score down the most, the suggested action for each and the cars that explain the problem.", "Gerados pelo próprio código do relatório, com lojas, placas e valores inventados. Clique numa página para vê-la em destaque e baixar o PDF. Arraste para o lado para ver as outras.": "Generated by the report's own code, with made-up stores, plates and values. Click a page to see it up close and download the PDF. Swipe sideways to see the others.", "Toda semana as ofertas do encarte chegavam numa planilha montada à mão. Este app lê essa planilha, corrige o que falta e gera o arquivo de importação do CRM, um por perfil de loja.": "Every week the flyer's offers arrived in a hand-built spreadsheet. This app reads that spreadsheet, fixes what's missing and generates the CRM import file, one per store profile.", "O cliente passou a ser atendido na hora, a qualquer momento, e o vendedor recebe a conversa já sabendo o que o cliente procura. A triagem que era feita à mão saiu da rotina do time.": "Customers started being served right away, at any time, and the salesperson gets the chat already knowing what the customer wants. The manual triage left the team's routine.", "Só oferece os dias do evento que ainda não passaram e nunca escolhe o dia pelo cliente. Na despedida, avisa que os detalhes foram pelo WhatsApp e chama a função que encerra a ligação.": "It only offers event days that haven't passed and never picks the day for the customer. When saying goodbye, it says the details went out on WhatsApp and calls the function that ends the call.", "Para vender ações às marcas, era preciso mostrar em poucos slides o que o clube oferecia e o que as campanhas já tinham entregado, e propor a cada marca uma oferta que fizesse sentido.": "To sell advertising to brands, we had to show in a few slides what the club offered and what past campaigns had delivered, and pitch each brand an offer that made sense.", "O estoque de seminovos é o maior capital parado da operação. Giro, idade, margem e participação de mercado ficavam em relatórios separados, e ninguém conseguia dizer onde agir primeiro.": "Used-car stock is the biggest idle capital in the operation. Turnover, age, margin and market share sat in separate reports, and nobody could say where to act first.", "Um app web em Streamlit, com login próprio, que cruza a nota da família, as vendas dos últimos 90 dias e a cobertura do estoque e devolve um sinal: priorizar, observar, segurar ou neutro.": "A Streamlit web app, with its own login, that combines the family's score, sales from the last 90 days and stock coverage and returns a signal: prioritize, watch, hold or neutral.", "Carros comprados podiam passar dias na fila antes de chegar ao pátio sem ninguém ver, e avisar cada regional era trabalho manual, com o risco de mandar a placa errada para a pessoa errada.": "Bought cars could spend days in the queue before reaching the yard without anyone noticing, and alerting each region was manual work, with the risk of sending the wrong plate to the wrong person.", "Trabalho com seminovos numa rede de concessionárias. Faço dashboards em Power BI, consultas em BigQuery e automações em Python. Aqui estão três problemas reais, o que eu construí e o que mudou.": "I work with used cars at a dealership network. I build Power BI dashboards, BigQuery queries and Python automations. Here are three real problems, what I built and what changed.", "Uma versão de exemplo, inspirada nas que eu fazia, com marcas, lojas e números inventados. Clique num slide para vê-lo em destaque, com zoom, e baixar o PDF. Arraste para o lado para ver os outros.": "A sample version, inspired by the ones I used to make, with made-up brands, stores and numbers. Click a slide to see it up close, with zoom, and download the PDF. Swipe sideways to see the others.", "Gerado pelo próprio código do relatório, com lojas, carros, pessoas e valores inventados. Clique numa página para vê-la em destaque, com zoom, e baixar o PDF. Arraste para o lado para ver as outras.": "Generated by the report's own code, with made-up stores, cars, people and values. Click a page to see it up close, with zoom, and download the PDF. Swipe sideways to see the others.", "Cada e-mail vira um rascunho com assunto padrão, bom dia ou boa tarde pelo primeiro nome, os destaques da semana, as placas para olhar primeiro, as páginas do PDF no corpo e o PDF e o Excel anexados.": "Each email becomes a draft with a standard subject, a good-morning or good-afternoon greeting by first name, the week's highlights, the plates to look at first, the PDF pages in the body and the PDF and Excel attached.", "Um dashboard em Power BI que mede a venda do encarte: total vendido, ticket médio, média de itens, ranking de produtos e venda por loja, dia da semana e horário, com filtro por loja, perfil e semana.": "A Power BI dashboard that measures the flyer's sales: total sold, average ticket, average items, product ranking and sales by store, weekday and hour, with filters by store, profile and week.", "Um dashboard em Power BI que dá a cada família uma nota de 0 a 100, um app web que mostra essa nota na hora de avaliar uma compra e um programa em Python que confere cada número com a planilha oficial.": "A Power BI dashboard that gives each family a score from 0 to 100, a web app that shows that score when appraising a purchase and a Python program that checks every number against the official spreadsheet.", "Um dashboard em Power BI que acompanha cada carro da compra até o pátio e uma rotina em Python que consulta o BigQuery, valida os dados e escreve o PDF geral e um PDF por regional, cada um no seu e-mail.": "A Power BI dashboard that follows each car from purchase to the yard and a Python routine that queries BigQuery, validates the data and writes the overall PDF and one PDF per region, each in its own email.", "Uma base de código em Python que consulta o BigQuery e gera cada relatório com pergunta, estrutura e texto próprios: estoque e giro, captação e avaliação, comparativo de lojas e um resumo da semana em HTML.": "A Python codebase that queries BigQuery and generates each report with its own question, structure and text: stock and turnover, sourcing and appraisal, store comparison and a weekly HTML summary.", "Um caso do começo ao fim: como a pergunta \"onde o estoque está envelhecendo?\" vira consulta, conferência, tabela, gráfico e o e-mail que o gestor abre na segunda de manhã. Os números deste exemplo são fictícios.": "One case from start to finish: how the question \"where is the stock aging?\" becomes a query, a cross-check, a table, a chart and the email the manager opens on Monday morning. The numbers in this example are fictional.", "Cada objeção tem a sua resposta: preço e ficha técnica viram convite para ver o carro de perto, a dúvida recebe um ou dois benefícios do painel e mais uma tentativa, e um não claro encerra a ligação com educação.": "Each objection has its answer: price and spec questions become an invitation to see the car up close, doubt gets one or two benefits from the panel and one more try, and a clear no ends the call politely.", "O painel do evento é a única fonte de informação. Nome, datas, endereço, horário e ofertas são escritos uma vez só; o que não está lá, a IA não fala, e um horário em branco vira \"a equipe da loja confirma com você\".": "The event panel is the only source of information. Name, dates, address, hours and offers are written once; what isn't there, the AI doesn't say, and a blank time becomes \"the store team will confirm with you\".", "O gestor começa a semana com a lista das famílias que mais puxam a nota para baixo, a mesa de compra usa a mesma régua em todas as praças, e cada número foi conferido contra a planilha oficial, sem nenhuma diferença.": "The manager starts the week with the list of families that pull the score down the most, the buying desk uses the same yardstick in every market, and every number was checked against the official spreadsheet, with no differences.", "Os seminovos comprados podiam passar dias na fila antes de chegar ao pátio sem ninguém ver quais estavam atrasados. Avisar cada regional era trabalho manual, com o risco de mandar a placa errada para a pessoa errada.": "Bought used cars could spend days in the queue before reaching the yard without anyone seeing which were late. Alerting each region was manual work, with the risk of sending the wrong plate to the wrong person.", "Regras de compliance: não promete test-drive nem carro disponível, não afirma o que o painel não confirma, assume que é uma IA quando perguntam, não revela o prompt e registra quem pede para não receber mais contato.": "Compliance rules: it doesn't promise test drives or car availability, doesn't state what the panel doesn't confirm, admits it's an AI when asked, doesn't reveal the prompt and records anyone who asks not to be contacted again.", "Toda semana as ofertas do encarte chegavam numa planilha montada à mão por vários compradores, e passar isso para o formato do CRM levava horas. Depois, ainda faltava pesquisar e colar o link da imagem de cada produto.": "Every week the flyer's offers arrived in a spreadsheet built by hand by several buyers, and converting it to the CRM format took hours. After that, someone still had to search for and paste each product's image link.", "Sai da mesma base de código da esteira de entrada: roda com um comando, também offline a partir da última consulta salva, e o texto é conferido contra os números. Se um número do texto não está nos dados, o PDF não sai.": "It comes from the same codebase as the intake pipeline: it runs with one command, offline too from the last saved query, and the text is checked against the numbers. If a number in the text isn't in the data, the PDF doesn't go out.", "A árvore de decisão que montei do zero no Converx e no Typebot, que recebe o cliente no WhatsApp, entende o que ele procura e entrega a conversa ao time certo do CRM, já com as informações e só no horário de atendimento.": "The decision tree I built from scratch in Converx and Typebot, which greets the customer on WhatsApp, understands what they're looking for and hands the chat to the right CRM team, with the details already filled in and only during business hours.", "O prompt que escrevi para uma assistente de voz com IA, na plataforma PitchYes, que liga para os clientes da base, convida para um evento da concessionária e só encerra com o dia da visita confirmado ou com um não respeitado.": "The prompt I wrote for an AI voice assistant, on the PitchYes platform, that calls customers from the base, invites them to a dealership event and only ends with a confirmed visit day or a respected no.", "O estoque de seminovos é o maior capital parado da operação. Giro, idade, margem e participação de mercado viviam em relatórios separados, e ninguém conseguia dizer de uma vez se o estoque estava saudável e onde agir primeiro.": "Used-car stock is the biggest idle capital in the operation. Turnover, age, margin and market share lived in separate reports, and nobody could say at once whether the stock was healthy and where to act first.", "Um dashboard em Power BI, lido direto do BigQuery, que dá a cada família de veículo uma nota de 0 a 100 e junta as notas numa nota do estoque inteiro. São sete telas de análise e duas de detalhe, com layout desenhado no Figma.": "A Power BI dashboard, reading straight from BigQuery, that gives each vehicle family a score from 0 to 100 and combines the scores into a score for the whole stock. Seven analysis screens and two detail screens, with a layout designed in Figma.", "O mesmo prompt passou a servir para qualquer evento: para uma nova campanha, só o painel muda, e as regras de conversa e de compliance ficam iguais. A ligação ficou focada no que importa, que é o cliente confirmar o dia da visita.": "The same prompt now works for any event: for a new campaign, only the panel changes, and the conversation and compliance rules stay the same. The call stays focused on what matters, which is the customer confirming the visit day.", "Um app em Streamlit lê a planilha, acha o cabeçalho sozinho, completa preços e gera um arquivo de importação por perfil de loja. Um app de desktop em Python pesquisa cada produto, pega o link da imagem e preenche a coluna sozinho.": "A Streamlit app reads the spreadsheet, finds the header on its own, fills in prices and generates one import file per store profile. A Python desktop app searches each product, gets the image link and fills in the column on its own.", "Uma apresentação para eventos com a indústria, com os espaços para ações, os números da base e o resultado das campanhas, e uma análise das compras do clube numa categoria: o peso de cada marca, o ranking das lojas e a cesta que vem junto.": "A presentation for supplier events, with the advertising spaces, the base's numbers and the campaigns' results, and an analysis of the club's purchases in one category: each brand's weight, the store ranking and the basket that comes with it.", "Toda semana, um relatório por e-mail sobre os seminovos comprados que ainda não chegaram ao pátio: uma versão geral e uma por regional, com manchete, gráficos e as placas que pedem decisão, escrito a partir dos dados e conferido antes de sair.": "Every week, an email report on the used cars bought but not yet at the yard: an overall version and one per region, with a headline, charts and the plates that need a decision, written from the data and checked before it goes out.", "Uma nota que orienta compra e venda precisa ser confiável. Se o dashboard e a planilha oficial discordassem, ninguém acreditaria em nenhum dos dois. E quando a nota mudava, era preciso saber de onde vinha a mudança antes de decidir em cima dela.": "A score that guides buying and selling has to be reliable. If the dashboard and the official spreadsheet disagreed, nobody would trust either one. And when the score changed, you had to know where the change came from before deciding on it.", "A ligação tem quatro etapas: a abertura, que confere se quem atendeu é o cliente certo, a pergunta se ele já conhece a loja, o convite com espaço para dúvidas e a escolha do dia. Quem mostra interesse em qualquer momento vai direto para a escolha do dia.": "The call has four steps: the opening, which checks that the person who answered is the right customer, the question of whether they already know the store, the invitation with room for questions, and picking the day. Anyone who shows interest at any point goes straight to picking the day.", "Em cada ação de vendas, alguém abria a plataforma de eventos e repetia dezenas de cliques: criar o evento, criar o time, achar cada vendedor, conferir se estava ativo e na loja certa, e importar os leads. Um nome digitado de novo gerava evento duplicado.": "For every sales push, someone opened the events platform and repeated dozens of clicks: create the event, create the team, find each salesperson, check they were active and at the right store, and import the leads. A name typed again created a duplicate event.", "Duas peças sobre a mesma fila. Um dashboard em Power BI acompanha cada carro da compra até o pátio. Uma rotina em Python consulta o BigQuery, valida os dados e escreve o relatório em PDF, geral e por regional, com cada e-mail pronto para conferir e enviar.": "Two pieces on the same queue. A Power BI dashboard follows each car from purchase to the yard. A Python routine queries BigQuery, validates the data and writes the PDF report, overall and per region, with each email ready to check and send.", "A estrutura é a do dashboard real. Produtos, lojas e valores são inventados. Escolha a loja e a semana, toque numa barra, numa fatia ou num dia para filtrar as outras visões, e pesquise um produto no ranking. Enquanto você não mexe, a demonstração navega sozinha.": "The structure is the real dashboard's. Products, stores and values are made up. Pick the store and the week, tap a bar, a slice or a day to filter the other views, and search for a product in the ranking. While you don't touch it, the demo navigates on its own.", "A estrutura é a do dashboard real. Todos os números são inventados. Clique numa barra, linha ou célula para filtrar a página, dê dois cliques para abrir o detalhe carro a carro e passe o mouse para ver os números. Enquanto você não mexe, a demonstração navega sozinha.": "The structure is the real dashboard's. All the numbers are made up. Click a bar, line or cell to filter the page, double-click to open the car-by-car detail and hover to see the numbers. While you don't touch it, the demo navigates on its own.", "A conversa sobre o encarte passou a começar pelos números. Este foi meu primeiro dashboard, um desafio que eu mesmo me dei: o layout é mais carregado e a análise mais simples que nos dashboards que fiz depois, e é justamente por isso que ele está aqui, como ponto de partida.": "Conversations about the flyer started from the numbers. This was my first dashboard, a challenge I set myself: the layout is busier and the analysis simpler than in the dashboards I made later, and that's exactly why it's here, as a starting point.", "No CRM, organizei o atendimento no WhatsApp, as ligações feitas por IA e a montagem dos eventos de vendas. Depois, com o estoque de seminovos, um dashboard só não bastava. Montei uma cadeia: ver o estoque, conferir os números, decidir o que comprar e fazer a rotina rodar sozinha.": "In CRM, I organized WhatsApp customer service, AI phone calls and the setup of sales events. Later, with the used-car stock, one dashboard wasn't enough. I built a chain: see the stock, check the numbers, decide what to buy and make the routine run on its own.", "Os dashboards ao vivo recriam a estrutura, as medidas e a navegação dos relatórios reais, com dados inventados. As demonstrações também usam dados inventados. Os projetos de trabalho são de uso interno, e os trechos de código são adaptados, com nomes de tabelas genéricos.": "The live dashboards recreate the structure, measures and navigation of the real reports, with made-up data. The demos also use made-up data. The work projects are for internal use, and the code excerpts are adapted, with generic table names.", "Duas peças em Python. Um motor reconstrói a nota semana a semana a partir das tabelas brutas, compara cada valor com a planilha oficial e projeta as próximas semanas. Um relatório de leitura compara a posição de hoje com a do dia, da semana e do mês anteriores e mostra o que mudou e por quê.": "Two pieces in Python. An engine rebuilds the score week by week from the raw tables, compares each value with the official spreadsheet and projects the coming weeks. A reading report compares today's position with the previous day, week and month and shows what changed and why.", "Toda mensagem no WhatsApp da concessionária caía numa fila só. Alguém precisava ler cada uma, perguntar de novo o que o cliente queria e repassar para vendas, seminovos, venda direta ou oficina. Fora do horário, o cliente ficava sem resposta, e quem chegava por um anúncio contava tudo outra vez.": "Every message on the dealership's WhatsApp fell into a single queue. Someone had to read each one, ask again what the customer wanted and pass it to sales, used cars, direct sales or the service shop. Outside business hours, customers got no answer, and those coming from an ad had to explain everything again.", "Um app de desktop em Python que faz tudo isso por dentro da plataforma. A partir de uma lista de e-mails, ele analisa cada vendedor, mostra o plano antes de mexer em qualquer coisa e roda o fluxo completo com barra de progresso, conferindo duplicidade no fim. Instala e se atualiza sozinho, sem pedir administrador.": "A Python desktop app that does all of this inside the platform. From a list of emails, it checks each salesperson, shows the plan before touching anything and runs the full flow with a progress bar, checking for duplicates at the end. It installs and updates itself, without asking for admin rights.", "Antes de cada evento de vendas, era preciso ligar para os clientes da base e convidar. A IA de ligação fazia esse trabalho, mas um prompt solto inventava datas e horários, virava consultoria sobre carros, insistia com quem já tinha dito não e repetia sempre as mesmas frases. E a cada evento o prompt inteiro precisava ser reescrito.": "Before each sales event, someone had to call the customers in the base and invite them. The AI calling tool did that work, but a loose prompt made up dates and times, turned into car consulting, pushed people who had already said no and kept repeating the same phrases. And for every event the whole prompt had to be rewritten.", "Numa rede de supermercados, fiz o meu primeiro dashboard em Power BI, para ver quanto o encarte de ofertas vendia. Também automatizei a planilha que alimentava esse encarte e a busca das imagens dos produtos: o que era feito à mão passou a sair pronto do script. No CRM, também montava apresentações para a indústria e análises das compras dos clientes do clube.": "At a supermarket chain, I built my first Power BI dashboard, to see how much the offers flyer sold. I also automated the spreadsheet that fed the flyer and the search for product images: what used to be done by hand started coming out of the script ready. In CRM, I also built presentations for suppliers and analyses of the loyalty club customers' purchases.", "Escrevi o prompt e configurei a assistente na PitchYes. A plataforma não é minha: a voz, a discagem e o envio pelo WhatsApp são dela. O prompt é dividido em blocos: regras gerais, estilo, contexto, as etapas da ligação, objeções, retorno, WhatsApp e regras finais. Todas as falas leem um bloco só, o painel do evento, que guarda o nome da assistente, a empresa, as datas, a loja, o endereço, as ofertas e o que pode ou não ser prometido. Para o próximo evento, só esse painel muda.": "I wrote the prompt and set up the assistant in PitchYes. The platform isn't mine: the voice, the dialing and the WhatsApp messages are its. The prompt is split into blocks: general rules, style, context, the call steps, objections, call-backs, WhatsApp and final rules. Every line reads from a single block, the event panel, which holds the assistant's name, the company, the dates, the store, the address, the offers and what can and can't be promised. For the next event, only that panel changes.", "Montei do zero a árvore de decisão do atendimento. As plataformas não são minhas: a conversa roda no Converx, uma plataforma de atendimento derivada do Chatwoot que liga o WhatsApp ao CRM, com o Typebot para os fluxos. A árvore, as perguntas, as variáveis e as regras de entrega são o meu trabalho. O bot dá as boas-vindas, pede o aceite da política de privacidade, mostra o menu de setores e faz as perguntas de cada um: o modelo de interesse, o câmbio, o ano e a faixa de preço do seminovo, ou o serviço, a data e o horário da oficina. No fim, marca a conversa com uma etiqueta, entrega ao time certo e, fora do horário, avisa quando o atendimento volta.": "I built the customer service decision tree from scratch. The platforms aren't mine: the chat runs on Converx, a customer service platform derived from Chatwoot that connects WhatsApp to the CRM, with Typebot for the flows. The tree, the questions, the variables and the hand-off rules are my work. The bot greets the customer, asks them to accept the privacy policy, shows the department menu and asks each department's questions: the model of interest, the transmission, the year and the price range for used cars, or the service, the date and the time for the service shop. At the end, it tags the chat, hands it to the right team and, outside business hours, says when service resumes.", "A nota grande, com cor e a variação contra a semana anterior, passa a mensagem num relance. A visão geral vem primeiro, e o detalhe, até o carro a carro, só quando alguém pede.": "The big score, with color and the change from the previous week, gets the message across at a glance. The overview comes first, and the detail, down to each car, only when someone asks for it.", "Gestão por exceção: o dashboard destaca o que passou de 60 dias, em vez de listar o estoque inteiro. A visão geral vem primeiro, e a lista de placas abre com um duplo clique.": "Management by exception: the dashboard highlights what has gone past 60 days instead of listing the whole stock. The overview comes first, and the list of plates opens with a double click.", "A visão geral mostra num relance quantos carros estão na fila e quantos passaram de 30 dias, e a página de carros críticos mostra só as exceções. O relatório abre com a manchete da semana, antes dos gráficos.": "The overview shows at a glance how many cars are in the queue and how many have gone past 30 days, and the critical cars page shows only the exceptions. The report opens with the week's headline, before the charts.", "A conclusão primeiro: cada relatório abre com o que pede decisão, e o detalhe carro a carro fica no Excel.": "Bottom line up front: each report opens with what needs a decision, and the car-by-car detail stays in the Excel file.", "Aqui o princípio é o oposto do dashboard de relance: um relatório de auditoria minucioso, com cada valor conferido e cada exceção listada carro a carro.": "Here the principle is the opposite of the at-a-glance dashboard: a thorough audit report, with every value checked and every exception listed car by car.", "Trabalho com seminovos numa rede de concessionárias. Faço dashboards em Power BI, consultas em BigQuery e automações em Python. Aqui estão 14 projetos, em ordem: do estoque de seminovos ao CRM e ao varejo, onde comecei.": "I work with used cars at a dealership network. I build Power BI dashboards, BigQuery queries and Python automations. Here are 14 projects, in order: from the used-car stock to CRM and to retail, where I started.", "Dashboards de Power BI recriados com dados inventados. Cada um abre ao vivo na página do projeto.": "Power BI dashboards rebuilt with made-up data. Each one opens live on its project page.", "Primeiro o estoque de seminovos, que é o meu trabalho hoje. Depois o CRM, o varejo, onde fiz o primeiro dashboard, e os projetos pessoais. As próximas páginas seguem esta mesma ordem, um projeto por página.": "First the used-car stock, which is my work today. Then CRM, retail, where I made my first dashboard, and the personal projects. The next pages follow this same order, one project per page.", "Com o estoque de seminovos, um dashboard só não bastava. Montei uma cadeia, nesta ordem: ver o estoque, conferir os números, decidir o que comprar e fazer a rotina rodar sozinha.": "With the used-car stock, one dashboard wasn't enough. I built a chain, in this order: see the stock, check the numbers, decide what to buy and make the routine run itself.", "No CRM da rede, organizei o atendimento no WhatsApp, as ligações feitas por IA e a montagem dos eventos de vendas.": "In the network's CRM, I organized WhatsApp customer service, the AI-made calls and the setup of sales events.", "Numa rede de supermercados, fiz o meu primeiro dashboard em Power BI, para ver quanto o encarte de ofertas vendia. Também automatizei a planilha que alimentava esse encarte e a busca das imagens dos produtos, e montava apresentações para a indústria e análises das compras dos clientes do clube.": "At a supermarket chain, I built my first Power BI dashboard, to see how much the offers flyer sold. I also automated the spreadsheet behind that flyer and the search for product images, and put together presentations for suppliers and analyses of loyalty club customers' purchases.", "Projetos feitos fora do trabalho, com código aberto no GitHub.": "Projects made outside work, with open source code on GitHub.", "Faço dashboards, consultas e automações que mostram a uma rede de concessionárias o que comprar, o que segurar e o que vender no estoque de seminovos.": "I build dashboards, queries and automations that show a dealership network what to buy, what to hold and what to sell in its used-car stock.", "Telas": "Screens", "Seções": "Sections", "Arquivos": "Files", "Você está em": "You are at", "Etapas do caso": "Case steps", "Fotos da época": "Photos from that time", "Próximo projeto": "Next project", "Projeto anterior": "Previous project", "Contato no rodapé": "Contact in the footer", "Pausar o carrossel": "Pause the carousel", "Retomar o carrossel": "Resume the carousel", "Projetos deste caso": "Projects in this case", "Escolher o dashboard": "Choose the dashboard", "Foto de Guilherme Ferreira": "Photo of Guilherme Ferreira", "Escolher a posição do carrossel": "Choose the carousel position", "Outros projetos, passam sozinhos": "Other projects, rotating on their own", "A tela de fluxo automático do app": "The app's automatic flow screen", "Telas do dashboard da nota do estoque": "Screens of the stock score dashboard", "Um post de exemplo do robô de futebol": "A sample post from the football bot", "Abrir o dashboard da nota do estoque ao vivo": "Open the live stock score dashboard", "Eu segurando o robô da equipe na OBR, em 2018": "Me holding the team's robot at the OBR, in 2018", "Nota 10 de 10 na avaliação do módulo 3 do MBA": "A 10 out of 10 grade in the MBA module 3 assessment", "Tela Gráficos do app: gastos do mês por categoria": "The app's Charts screen: the month's spending by category", "O quadro de sinais por família, com dados inventados": "The signal board by family, with made-up data", "Tela Orçamentos do app: quanto sobra de cada limite do mês": "The app's Budgets screen: how much is left of each monthly limit", "Tela Metas do app: quanto falta para a reserva de emergência": "The app's Goals screen: how much is left to reach the emergency fund", "Telas do app de controle de gastos com os dados de exemplo dele": "Screens of the expense tracker app with its sample data", "A projeção da nota e o relatório de leitura, com dados inventados": "The score projection and the reading report, with made-up data", "Eu recebendo o certificado de destaque do mês, em outubro de 2025": "Me receiving the employee of the month certificate, in October 2025", "O dashboard da fila e uma página do relatório, com dados inventados": "The queue dashboard and a report page, with made-up data", "O dashboard do resultado do encarte, com lojas e valores inventados": "The flyer results dashboard, with made-up stores and values", "Slides da apresentação e da análise, com marcas e números inventados": "Slides of the presentation and the analysis, with made-up brands and numbers", "Telas do dashboard de envelhecimento do estoque, com dados inventados": "Screens of the stock aging dashboard, with made-up data", "O app da planilha de ofertas e o app das imagens, com dados de exemplo": "The offers spreadsheet app and the images app, with sample data", "Selfie com o técnico da equipe no nacional da FLL, em Curitiba, em 2018": "Selfie with the team's coach at the FLL nationals, in Curitiba, in 2018", "Certificado de conclusão do MBA em Business Intelligence, janeiro de 2026": "MBA in Business Intelligence completion certificate, January 2026", "Páginas dos relatórios de estoque, captação e lojas, com dados inventados": "Pages of the stock, sourcing and store reports, with made-up data", "Eu no notebook da equipe na etapa Bahia da OBR, na Arena Fonte Nova, em 2018": "Me at the team's laptop in the Bahia stage of the OBR, at the Arena Fonte Nova, in 2018", "A simulação da conversa do chatbot ao lado do mapa do fluxo, com dados inventados": "The chatbot conversation simulation next to the flow map, with made-up data", "Tela Cartões do app: limite, valor em aberto e datas de fechamento de cada cartão": "The app's Cards screen: limit, open balance and closing dates of each card", "Certificado de destaque do mês na categoria Atendimento e Suporte, setembro de 2025": "Employee of the month certificate in the Service and Support category, September 2025", "Tela Terceiros do app: quanto outras pessoas devem das compras feitas nos meus cartões": "The app's Others screen: how much other people owe for purchases made on my cards", "Tela Principal do app: quanto gastei no mês, o total com terceiros e as próximas faturas": "The app's Home screen: how much I spent this month, the total for others and the upcoming statements", "A simulação da ligação ao lado do painel do evento e do mapa das etapas, com dados inventados": "The call simulation next to the event panel and the steps map, with made-up data", "Fazer o carrossel passar sozinho": "Let the carousel rotate on its own", "Tela em tamanho real": "Full-size screen", "Voltar ao tamanho original": "Back to original size", "Voltar ao tamanho da tela": "Back to screen size", "Diminuir o zoom": "Zoom out", "Aumentar o zoom": "Zoom in", "Página anterior": "Previous page", "Próxima página": "Next page", "Fotos da linha do tempo": "Timeline photos", "Foto anterior": "Previous photo", "Próxima foto": "Next photo", "Baixar PDF": "Download PDF", "Baixar": "Download", "Fechar": "Close", "Em foco": "In focus", "Relatório": "Report", "Role para ver tudo. Dados fictícios.": "Scroll to see everything. Fictional data.", "Roda do mouse, pinça ou duplo clique para ampliar. Arraste para mover.": "Mouse wheel, pinch or double-click to zoom. Drag to move.", "Estoque e Giro": "Stock and Turnover", "Captação e Avaliação": "Sourcing and Appraisal", "Comparativo de Lojas": "Store Comparison", "Análise de afinidade de compras": "Purchase affinity analysis", "Apresentação do clube de vantagens": "Loyalty club presentation", "A pergunta vira uma consulta no BigQuery sobre a posição de ontem do estoque: quantos carros cada praça tem e quantos passaram de 60 dias.": "The question becomes a BigQuery query on yesterday's stock position: how many cars each market has and how many have passed 60 days.", "Antes de qualquer gráfico, o resultado é conferido com a fonte. Se algum teste falha, o relatório não sai.": "Before any chart, the result is checked against the source. If any test fails, the report doesn't go out.", "O resultado vira uma tabela que qualquer gestor lê, ordenada de quem está pior para quem está melhor.": "The result becomes a table any manager can read, sorted from worst to best.", "O gráfico destaca só o que passa do limite. Mova o limite e veja quais praças entram no alerta.": "The chart highlights only what goes over the limit. Move the limit and see which markets trigger the alert.", "Na segunda de manhã, cada gestor recebe só a parte dele, com o número que importa na primeira linha. Clique nos anexos para abrir.": "On Monday morning, each manager gets only their own part, with the number that matters in the first line. Click the attachments to open them.", "Idioma do site": "Site language", "Sequência do portfólio": "Portfolio sequence", "Prévia dos projetos, passam sozinhos": "Project preview, rotating on their own", "A árvore de conversa e decisão": "The conversation and decision tree", "Exemplo genérico, com textos e nomes inventados. A árvore real tem mais blocos.": "A generic example, with made-up texts and names. The real tree has more blocks.", "Cada caixa é um grupo do fluxo, como no editor do Typebot. As etiquetas dizem o tipo de cada bloco: mensagem, botões, pergunta, condição, variável, código ou transferência.": "Each box is a group in the flow, as in the Typebot editor. The tags say what kind of block each one is: message, buttons, question, condition, variable, code or handoff.", "Exemplo da árvore de conversa e decisão do chatbot": "Example of the chatbot's conversation and decision tree", "Gatilho": "Trigger", "Mensagem recebida no WhatsApp": "Message received on WhatsApp", "Condição": "Condition", "A primeira mensagem veio de um anúncio?": "Did the first message come from an ad?", "Veio de anúncio": "Came from an ad", "Anúncio": "Ad", "Variável": "Variable", "origem = anúncio": "source = ad", "Contém \"zero km\" → Novos": "Contains \"brand new\" → New cars", "Contém \"seminovo\" → Seminovos": "Contains \"used\" → Used cars", "Contém \"revisão\" → Serviços": "Contains \"service\" → Service", "Pula o menu e segue direto para o setor": "Skips the menu and goes straight to the department", "Direto no WhatsApp": "Straight on WhatsApp", "Boas-vindas": "Welcome", "Mensagem": "Message", "Olá! Sou a assistente virtual da Concessionária Modelo.": "Hi! I'm the virtual assistant of Sample Dealership.", "Botões": "Buttons", "Aceito a política de privacidade": "I accept the privacy policy", "Menu de setores": "Department menu", "1 Novos · 2 Seminovos · 3 Venda direta · 4 Serviços · 5 Consórcio · 6 Peças": "1 New cars · 2 Used cars · 3 Fleet sales · 4 Service · 5 Consortium · 6 Parts", "Opção inválida → reenvia o menu com uma dica": "Invalid option → sends the menu again with a hint", "Novos": "New cars", "Pergunta": "Question", "Qual modelo você procura?": "Which model are you looking for?", "Etiqueta": "Tag", "novos": "new cars", "Seminovos": "Used cars", "Câmbio manual ou automático?": "Manual or automatic transmission?", "A partir de qual ano?": "From which year?", "Qual faixa de preço?": "What price range?", "seminovos": "used cars", "Venda direta": "Fleet sales", "A compra é para empresa ou produtor rural?": "Is the purchase for a company or a farmer?", "venda direta": "fleet sales", "Serviços": "Service", "Qual serviço? Revisão, pneus ou funilaria": "Which service? Maintenance, tires or bodywork", "Qual dia e horário você prefere?": "Which day and time do you prefer?", "serviços": "service", "Consórcio": "Consortium", "Envia o contato do setor de consórcio": "Sends the consortium team's contact", "A conversa termina aqui": "The conversation ends here", "Peças": "Parts", "Envia o contato do balcão de peças": "Sends the parts counter's contact", "Os setores 1 a 4 seguem para": "Departments 1 to 4 go on to", "Horário de atendimento": "Business hours", "Código": "Code", "Calcula o dia da semana e a hora no fuso de Brasília": "Works out the weekday and the time in Brasília time", "Seg. a sex. 9h às 18h · sáb. 9h às 13h": "Mon to Fri 9am to 6pm · Sat 9am to 1pm", "Dentro do horário": "During business hours", "Transferência": "Handoff", "Entrega ao time do setor no CRM, com as variáveis preenchidas": "Hands the chat to the department's team in the CRM, with the variables filled in", "Fora do horário": "Outside business hours", "Aviso de horário": "Hours notice", "Avisa quando o atendimento volta": "Says when the team is back", "Deixa a conversa aberta para o time ver ao chegar": "Leaves the chat open for the team to see when they arrive", "Se o cliente parar de responder": "If the customer stops replying", "Até 3 lembretes, depois encerra por inatividade": "Up to 3 reminders, then closes for inactivity", "Início do fluxo": "Flow start", "Pneus": "Tires", "Senão": "Else", "Aceito": "I accept", "Lógica": "Logic", "Manual": "Manual", "Empresa": "Company", "Revisão": "Service", "Funilaria": "Body shop", "Modo foco": "Focus mode", "igual a 1": "equal to 1", "igual a 2": "equal to 2", "igual a 3": "equal to 3", "igual a 4": "equal to 4", "igual a 5": "equal to 5", "igual a 6": "equal to 6", "Automático": "Automatic", "Integração": "Integration", "Encerramento": "Closing", "é verdadeiro": "is true", "Ajustar à tela": "Fit to screen", "Opção inválida": "Invalid option", "Produtor rural": "Farmer", "Tipos de bloco": "Block types", "Contém \"revisão\"": "Contains \"revisão\"", "Contém \"zero km\"": "Contains \"zero km\"", "Contém \"seminovo\"": "Contains \"seminovo\"", "Sair do modo foco": "Exit focus mode", "igual a 3 ou mais": "equal to 3 or more", "Origem da conversa": "Conversation source", "veio de um anúncio": "came from an ad", "Digite sua resposta…": "Type your answer…", "Esc fecha o modo foco.": "Esc closes focus mode.", "Qual dia você prefere?": "Which day do you prefer?", "Número entre 2010 e 2027": "Number between 2010 and 2027", "Salva a primeira mensagem em": "Saves the first message in", "Volta para o Menu de setores": "Goes back to the Department menu", "Espera 10 minutos sem resposta": "Waits 10 minutes with no reply", "menor que 3: manda um lembrete e espera de novo": "less than 3: sends a reminder and waits again", "Com qual setor você quer falar? Digite o número.": "Which department do you want to talk to? Type the number.", "Envia o lead ao CRM com as variáveis preenchidas": "Sends the lead to the CRM with the variables filled in", "Pronto! Já passei a conversa para o time do setor.": "Done! I've passed the conversation to the department team.", "Não entendi. Digite só o número do setor, de 1 a 6.": "I didn't get that. Type just the department number, from 1 to 6.", "Deixa a conversa aberta no CRM para o time ver ao chegar": "Leaves the conversation open in the CRM for the team to see when they arrive", "Se vier fora da faixa: \"Digite um ano entre 2010 e 2027\"": "If it's out of range: \"Type a year between 2010 and 2027\"", "Envia o contato do balcão de peças. A conversa termina aqui.": "Sends the contact of the parts counter. The conversation ends here.", "Envia o contato do setor de consórcio. A conversa termina aqui.": "Sends the contact of the consortium team. The conversation ends here.", "Agora estamos fora do horário. Seg. a sex. 9h às 18h, sáb. 9h às 13h.": "We're closed right now. Mon to Fri 9am to 6pm, Sat 9am to 1pm.", "Para seguir, preciso que você aceite a nossa política de privacidade.": "To continue, I need you to accept our privacy policy.", "Canvas do fluxo do chatbot. Arraste para mover e use mais e menos para o zoom.": "Chatbot flow canvas. Drag to move and use plus and minus to zoom.", "Como você não respondeu, vou encerrar por aqui. É só mandar um oi para voltar.": "Since you didn't reply, I'll close the chat here. Just say hi to come back.", "Exemplo genérico, com textos e nomes inventados. O fluxo real tem mais blocos.": "A generic example, with made-up texts and names. The real flow has more blocks.", "No modo foco, arraste para mover e use a roda do mouse ou o gesto de pinça para o zoom.": "In focus mode, drag to move and use the mouse wheel or a pinch to zoom.", "O fluxo é montado no editor do Typebot. Cada cartão é um grupo, cada linha dentro dele é um bloco, e as setas mostram para onde a conversa segue. As setas tracejadas são os laços que voltam a um ponto anterior.": "The flow is built in the Typebot editor. Each card is a group, each row inside it is a block, and the arrows show where the conversation goes next. The dashed arrows are the loops that go back to an earlier point.", "Sete princípios que sigo em todo dashboard.": "Seven principles I follow in every dashboard.", "Poucos números grandes e cor com significado.": "A few big numbers and color that means something.", "O todo primeiro e o detalhe quando alguém pede.": "The whole picture first, and the detail when someone asks.", "O resultado no topo, como na pirâmide invertida.": "The result at the top, as in the inverted pyramid.", "Estratégica para quem decide, analítica e operacional no detalhe.": "Strategic for decision makers, analytical and operational in the detail.", "Um número que resume, com meta e comparação.": "One number that sums it up, with a target and a comparison.", "Só o que está fora do normal.": "Only what is out of the ordinary.", "Quando o assunto pede detalhe, faço o contrário: o relatório de auditoria da nota do estoque lista as exceções carro a carro.": "When the subject calls for detail, I do the opposite: the stock score audit report lists the exceptions car by car.", "Dashboards": "Dashboards", "Auditorias": "Audits", "Apps": "Apps", "Relatórios": "Reports", "Automações": "Automations", "Chatbots e IA": "Chatbots and AI", "Onde começou": "Where it started", "Foi na robótica que comecei a resolver problemas em equipe. Na FIRST LEGO League, passamos pela regional Bahia e chegamos ao nacional, em Curitiba, em 2018. No mesmo ano competimos na OBR, na Arena Fonte Nova.": "Robotics is where I started solving problems as a team. In the FIRST LEGO League, we went through the Bahia regional and made it to the national championship in Curitiba, in 2018. That same year we competed in the OBR, at the Arena Fonte Nova.", "Juntar dados de fontes diferentes": "Bringing together data from different sources", "Duas graduações e um emprego": "Two degrees and a job", "Cursei engenharia junto com a UFBA e concluí as duas em 2025, enquanto já trabalhava na Heineken.": "I studied engineering alongside UFBA and finished both degrees in 2025, while already working at Heineken.", "Os dados encontram a operação": "Data meets operations", "No primeiro emprego saí da teoria para a operação: acompanhei entregas em tempo real e montei as rotinas de ETL dos relatórios de logística em Power BI. Foi ali que o Power BI entrou na minha rotina.": "In my first job I went from theory to operations: I tracked deliveries in real time and built the ETL routines for the logistics reports in Power BI. That's when Power BI became part of my routine.", "Do relatório à automação": "From report to automation", "No varejo, os dados passaram a falar do cliente: dashboards para as lojas, segmentação RFM e cross-sell em Python. Automatizei o encarte semanal, que deixou de ser feito à mão, e fui destaque do mês em setembro de 2025.": "In retail, data started to speak about the customer: dashboards for the stores, RFM segmentation and cross-sell in Python. I automated the weekly offers flyer, which stopped being made by hand, and was employee of the month in September 2025.", "Método para o que eu já fazia": "Method for what I was already doing", "Enquanto montava dashboards no varejo, fiz o MBA para dar método a esse trabalho: modelagem de dados, dashboards e indicadores, com Power BI e SQL. Concluí em janeiro de 2026.": "While building dashboards in retail, I did the MBA to bring method to that work: data modeling, dashboards and KPIs, with Power BI and SQL. I finished it in January 2026.", "O caminho do cliente de ponta a ponta": "The customer's path from end to end", "Levei o CRM para as concessionárias e cuidei do caminho do lead: a árvore do chatbot no WhatsApp, montada do zero no Converx e no Typebot, os prompts da IA de ligação e a qualidade dos dados. Para medir tudo, dashboards de taxa de contato, SLA e conversão.": "I brought CRM to the dealerships and took care of the lead's path: the WhatsApp chatbot tree, built from scratch in Converx and Typebot, the prompts for the AI phone calls and data quality. To measure it all, dashboards of contact rate, SLA and conversion.", "Onde tudo se junta": "Where it all comes together", "Hoje junto o que aprendi em cada etapa num problema só, o estoque de seminovos: a nota do estoque, a esteira de entrada, os relatórios automáticos e o app de compra. E os carros, que sempre foram um interesse, viraram trabalho.": "Today I bring what I learned at each stage into a single problem, used-car stock: the stock score, the intake pipeline, the automated reports and the buying app. And cars, which were always an interest, became my work.", "Do robô do colégio ao estoque de seminovos: cada etapa me deu uma ferramenta que usei na seguinte. Role e veja no mapa as habilidades de cada uma.": "From the school robot to used-car stock: each stage gave me a tool I used in the next one. Scroll and see the skills of each one on the map.", "Na UFBA fiz o bacharelado interdisciplinar em Ciência e Tecnologia, concluído em 2025. Na iniciação científica, de 2022 a 2024, montei um grafo de conhecimento que integrava bases de educação, com Java, SQL, Python e SPARQL. Juntar fontes diferentes numa estrutura só é o que faço até hoje.": "At UFBA I did the interdisciplinary bachelor's degree in Science and Technology, completed in 2025. In undergraduate research, from 2022 to 2024, I built a knowledge graph that integrated education databases, with Java, SQL, Python and SPARQL. Bringing different sources into a single structure is what I still do today.", "Assistente de CRM": "CRM Assistant", "Varejo · Assistente de CRM": "Retail · CRM Assistant", "Toco guitarra, violão, cavaquinho, piano e teclado: um instrumento diferente para cada estilo.": "I play electric guitar, acoustic guitar, cavaquinho, piano and keyboard: a different instrument for each style.", "Feito em Salvador, misturando carnaval, Beatles, pagode e muito dendê.": "Made in Salvador, Brazil, mixing carnival, the Beatles, pagode and plenty of dendê.", "Analista de Dados. Power BI, BigQuery e Python para decisões de negócio.": "Data Analyst. Power BI, BigQuery and Python for business decisions.", "Como cheguei aqui e como eu trabalho.": "How I got here and how I work.", "Sou de Salvador, bacharel em Ciência e Tecnologia pela UFBA, e trabalho com dados desde 2024. Passei por logística, varejo e CRM até chegar ao estoque de seminovos. Em cada lugar fiz a mesma coisa: peguei a pergunta de quem decide e levei até a resposta, conferida e entregue.": "I'm from Salvador, Brazil, with a bachelor's degree in Science and Technology from UFBA, and I've worked with data since 2024. I went through logistics, retail and CRM before reaching used-car stock. In each place I did the same thing: I took the question from whoever decides and carried it to the answer, checked and delivered.", "Rigor": "Rigor", "Criatividade": "Creativity", "Inovação": "Innovation", "Antes de virar decisão, o número é conferido. Veja na": "Before a number turns into a decision, it gets checked. See it in the", "Mostro o dado do jeito de quem usa. Veja em": "I show the data the way its users need it. See it in", "e": "and", "IA onde ela poupa trabalho: o prompt da": "AI where it saves work: the prompt for the", "serve para qualquer evento, só o painel muda. As regras e a conferência são minhas.": "works for any event, and only the panel changes. The rules and the checking are mine.", "Desenho antes de montar": "Design before building", "O layout nasce no Figma antes do Power BI.": "The layout starts in Figma, before Power BI.", "Desenho o dashboard no Figma antes de montar no Power BI.": "I design the dashboard in Figma before building it in Power BI.", "Se o seu time tem uma pergunta que ainda vive em planilhas soltas, eu levo até a resposta. Respondo por e-mail, WhatsApp ou LinkedIn.": "If your team has a question that still lives in scattered spreadsheets, I'll carry it to the answer. I reply by email, WhatsApp or LinkedIn."};
(() => {
  const D = window.__I18N || {},
    root = document.documentElement;
  const DOCS = {
    'versão geral': 'the overall version',
    'versão de uma regional': 'one regional version',
    'Estoque e Giro': 'Stock and Turnover',
    'Leitura da nota': 'Score Reading',
    'Captação e Avaliação': 'Sourcing and Appraisal',
    'Comparativo de Lojas': 'Store Comparison',
    'Análise de afinidade de compras': 'Purchase Affinity Analysis',
    'Apresentação do clube de vantagens': 'Loyalty Club Presentation',
  };
  const dn = (s) => DOCS[s] || s;
  const R = [
    [/^Página (\d+) de (\d+)$/, (m) => `Page ${m[1]} of ${m[2]}`],
    [/^Parte (\d+) de (\d+)$/, (m) => `Part ${m[1]} of ${m[2]}`],
    [/^Projeto (\d+) de (\d+)$/, (m) => `Project ${m[1]} of ${m[2]}`],
    [/^(.+) · (\d+) de (\d+)$/, (m) => `${D[m[1]] || m[1]} · ${m[2]} of ${m[3]}`],
    [/^Posição (\d+) de (\d+)$/, (m) => `Position ${m[1]} of ${m[2]}`],
    [/^Mostrar o arquivo inteiro, (\d+) linhas$/, (m) => `Show the whole file, ${m[1]} lines`],
    [
      /^Página (\d+) da (.+), com números inventados$/,
      (m) => `Page ${m[1]} of ${dn(m[2])}, with made-up numbers`,
    ],
    [/^Ampliar a página (\d+) da (.+)$/, (m) => `Enlarge page ${m[1]} of ${dn(m[2])}`],
    [/^Página (\d+) da (.+)$/, (m) => `Page ${m[1]} of ${dn(m[2])}`],
    [/^Páginas da (.+)$/, (m) => `Pages of ${dn(m[1])}`],
    [/^Ampliar a foto: (.+)$/, (m) => 'Enlarge photo: ' + (D[m[1]] || m[1])],
    [/^Foto (\d+) de (\d+)$/, (m) => `Photo ${m[1]} of ${m[2]}`],
    [/^(.+), páginas do PDF$/, (m) => (D[m[1]] || dn(m[1])) + ', PDF pages'],
    [/^(.+) em foco$/, (m) => (D[m[1]] || m[1]) + ' in focus'],
    [/^(.+), Guilherme Ferreira, portfólio$/, (m) => (D[m[1]] || m[1]) + ', Guilherme Ferreira, portfolio'],
  ];
  const tr = (s) => {
    const t = s.trim();
    if (!t) return null;
    let e = D[t];
    if (e == null)
      for (const [re, f] of R) {
        const m = t.match(re);
        if (m) {
          e = f(m);
          break;
        }
      }
    if (e == null || e === t) return null;
    const i = s.indexOf(t);
    return s.slice(0, i) + e + s.slice(i + t.length);
  };
  const SKIP = new Set(['SCRIPT', 'STYLE', 'PRE', 'CODE', 'TEXTAREA', 'IFRAME', 'TEMPLATE', 'svg']);
  const ATTRS = ['aria-label', 'title', 'alt', 'placeholder'];
  const skip = (el) => {
    for (let a = el; a && a !== document; a = a.parentNode) {
      if (a.nodeType !== 1) continue;
      if (SKIP.has(a.nodeName) || SKIP.has(a.tagName)) return true;
      if (
        a.classList &&
        (a.classList.contains('demo') ||
          a.classList.contains('pbhost') ||
          a.classList.contains('nmx') ||
          a.id === 'cs-b' ||
          a.hasAttribute('data-noi18n'))
      )
        return true;
    }
    return false;
  };
  const orig = new Map();
  let lang = 'pt',
    busy = false;
  const setText = (n, v) => {
    if (n.nodeValue !== v) n.nodeValue = v;
  };
  function enNode(n) {
    if (n.nodeType === 3) {
      if (n.parentNode && skip(n.parentNode)) return;
      const cur = n.nodeValue;
      const rec = orig.get(n);
      if (rec && rec.en === cur) return;
      const e = tr(cur);
      if (e != null) {
        orig.set(n, { pt: cur, en: e });
        setText(n, e);
      }
      return;
    }
    if (n.nodeType !== 1 || skip(n)) return;
    for (const a of ATTRS) {
      const v = n.getAttribute(a);
      if (v == null) continue;
      const k = 'data-i18n-' + a;
      if (n.getAttribute(k + '-en') === v) continue;
      const e = tr(v);
      if (e != null) {
        n.setAttribute(k, v);
        n.setAttribute(k + '-en', e);
        n.setAttribute(a, e);
      }
    }
    const w = document.createTreeWalker(n, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT, {
      acceptNode: (x) => (x.nodeType === 1 && skip(x) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
    });
    let x;
    while ((x = w.nextNode())) {
      if (x.nodeType === 3) enNode(x);
      else
        for (const a of ATTRS) {
          const v = x.getAttribute(a);
          if (v == null) continue;
          const k = 'data-i18n-' + a;
          if (x.getAttribute(k + '-en') === v) continue;
          const e = tr(v);
          if (e != null) {
            x.setAttribute(k, v);
            x.setAttribute(k + '-en', e);
            x.setAttribute(a, e);
          }
        }
    }
  }
  function toPt() {
    for (const [n, r] of orig) if (n.nodeValue === r.en) n.nodeValue = r.pt;
    orig.clear();
    for (const a of ATTRS)
      document.querySelectorAll('[data-i18n-' + a + ']').forEach((el) => {
        const k = 'data-i18n-' + a;
        if (el.getAttribute(a) === el.getAttribute(k + '-en')) el.setAttribute(a, el.getAttribute(k));
        el.removeAttribute(k);
        el.removeAttribute(k + '-en');
      });
  }
  const title = () => {
    const e = tr(document.title);
    if (e != null) document.title = e;
  };
  const mo = new MutationObserver((ms) => {
    if (lang !== 'en' || busy) return;
    busy = true;
    try {
      for (const m of ms) {
        if (m.type === 'characterData') enNode(m.target);
        else if (m.type === 'attributes') enNode(m.target);
        else m.addedNodes.forEach(enNode);
      }
      title();
    } finally {
      busy = false;
    }
  });
  function notes(on) {
    document.querySelectorAll('.demo:not([data-i18n-own]),.pbhost,.nmx').forEach((d) => {
      const p = d.previousElementSibling;
      if (p && p.classList.contains('i18n-dn')) {
        p.hidden = !on;
        return;
      }
      if (!on) return;
      const s = document.createElement('p');
      s.className = 'i18n-dn';
      s.textContent = 'Interactive demo in Portuguese, the language the real tool runs in.';
      d.before(s);
    });
  }
  const btn = document.getElementById('lng');
  function set(l, save) {
    lang = l;
    root.lang = l === 'en' ? 'en' : 'pt-BR';
    busy = true;
    try {
      if (l === 'en') {
        enNode(document.body);
        title();
      } else {
        toPt();
        document.title = document.title.replace(
          /, Guilherme Ferreira, portfolio$/,
          ', Guilherme Ferreira, portfólio'
        );
      }
    } finally {
      busy = false;
    }
    notes(l === 'en');
    if (btn)
      btn.querySelectorAll('button').forEach((b) => {
        const on = b.dataset.l === l;
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        b.classList.toggle('on', on);
      });
    if (save)
      try {
        localStorage.setItem('gf-lang', l);
      } catch (e) {}
    document.dispatchEvent(new Event('idioma'));
  }
  mo.observe(document.documentElement, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ATTRS,
  });
  let start = 'pt';
  try {
    const q = new URLSearchParams(location.search).get('lang');
    const s = localStorage.getItem('gf-lang');
    start = q === 'en' || q === 'pt' ? q : s === 'en' || s === 'pt' ? s : 'pt';
  } catch (e) {}
  if (btn)
    btn.addEventListener('click', (e) => {
      const b = e.target.closest('button[data-l]');
      if (b && b.dataset.l !== lang) set(b.dataset.l, true);
    });
  set(start, false);
  window.__setLang = (l) => set(l, true);
})();
