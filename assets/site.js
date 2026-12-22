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
const TITLE = ' - Guilherme Ferreira';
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
  /* a aba segue o padrão "Nome da página - Guilherme Ferreira", com o nome como está no menu (Início, Sobre mim,
     Projetos, Contato); só as páginas que não estão no menu, como a de cada projeto, usam o título principal delas */
  const mn = $$('.bar nav a').find((a) => a.getAttribute('href').slice(2) === h && !a.classList.contains('hplan'));
  document.title = (mn || h1).textContent.trim() + TITLE;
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
/* fundo: rede neural com pulsos de dados, números que chegam e minigráficos ao vivo (números aleatórios) */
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
      pit: ['pole', 'pole'],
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
                (lb[2] ? '' : ' ' + Math.round(g.val).toLocaleString(en ? 'en-US' : 'pt-BR')),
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
   Início abre, e cada palavra reage quando é tocada. As palavras começam cifradas, com símbolos
   no lugar das letras, e cada uma é descriptografada quando o ponto pousa nela. Roda mesmo com "reduzir movimento" ligado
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
    hop = null,
    esperando = false;

  /* Palavra cifrada: o texto real continua no lugar (não muda a largura nem o que o leitor de tela
     lê), só recortado; os símbolos ficam por cima, um em cada letra. Há poucas letras no meio, para o
     texto continuar parecendo cifrado e não uma palavra errada. Símbolo mais largo que a letra
     encolhe para caber, e letra estreita só recebe símbolo estreito. */
  const LARGOS = [...'!@#$%&*?{}[]()<>/\\=+XKZRkxz'],
    FINOS = [...'!*?{}[]()/\\'],
    cifras = new Map();
  const embaralhar = (c) =>
    c.letras.forEach((l) => {
      const s = l.de[Math.floor(Math.random() * l.de.length)];
      l.el.dataset.s = s;
      const cabe = Math.min(1, (l.larg * 1.05) / c.medidas[s]);
      l.el.style.transform = `scale(${l.de === FINOS ? Math.max(0.8, cabe) : cabe})`;
    });
  let trocou = 0;
  const trocar = () => {
    const t = performance.now();
    if (t - trocou < 55) return;
    trocou = t;
    cifras.forEach(embaralhar);
  };
  const cifrar = (w) => {
    if (cifras.has(w)) return;
    const texto = w.textContent,
      real = document.createElement('span'),
      capa = document.createElement('span'),
      f = fs(),
      est = getComputedStyle(w),
      lapis = document.createElement('canvas').getContext('2d'),
      medidas = {},
      faixa = document.createRange();
    lapis.font = `${est.fontWeight} ${est.fontSize} ${est.fontFamily}`;
    LARGOS.forEach((s) => (medidas[s] = lapis.measureText(s).width));
    real.className = 'hwr';
    real.textContent = texto;
    capa.className = 'hwc';
    capa.setAttribute('aria-hidden', 'true');
    w.replaceChildren(real, capa);
    const r0 = real.getBoundingClientRect();
    const letras = [...texto].map((ch, i) => {
      faixa.setStart(real.firstChild, i);
      faixa.setEnd(real.firstChild, i + 1);
      const r = faixa.getBoundingClientRect(),
        el = document.createElement('i');
      el.style.left = r.left - r0.left + 'px';
      el.style.width = r.width + 'px';
      return { el, larg: r.width, fim: r.right - r0.left, de: r.width < f * 0.42 ? FINOS : LARGOS };
    });
    capa.append(...letras.map((l) => l.el));
    const c = { texto, real, letras, medidas, larg: r0.width };
    embaralhar(c);
    if (!cifras.size) G.ticker.add(trocar);
    cifras.set(w, c);
    revelar(w, 0);
  };
  /* k vai de 0 (tudo cifrado) a 1 (tudo legível), da esquerda para a direita */
  const revelar = (w, k) => {
    const c = cifras.get(w);
    if (!c) return;
    const n = Math.floor(k * c.letras.length);
    c.letras.forEach((l, i) => (l.el.hidden = i < n));
    c.real.style.clipPath = n ? `inset(-0.3em ${c.larg - c.letras[n - 1].fim}px -0.3em -0.3em)` : 'inset(0 100% 0 0)';
  };
  const abrir = (w) => {
    const c = cifras.get(w);
    if (!c) return;
    cifras.delete(w);
    w.textContent = c.texto;
    if (!cifras.size) G.ticker.remove(trocar);
  };
  const decifrar = (tl, w, at) => {
    const p = { k: 0 };
    tl.to(
      p,
      {
        k: 1,
        duration: 0.36,
        ease: 'none',
        onStart: () => cifrar(w),
        onUpdate: () => revelar(w, p.k),
        onComplete: () => abrir(w),
      },
      at
    );
  };
  /* antes de o ponto entrar: ele escondido e o título inteiro cifrado */
  const esconder = () => {
    if (!split || split.words.length < 2) return;
    esperando = true;
    G.set(ball, { opacity: 0 });
    split.words.forEach(cifrar);
  };

  const reset = () => {
    [intro, hop].forEach((t) => t && t.kill());
    intro = hop = null;
    if (!vivo) return;
    [...cifras.keys()].forEach(abrir);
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
    else if (esperando) esconder();
  };

  /* lugar de pouso em cima de cada palavra, medido a partir do lugar do ponto */
  const ALTA = /[A-ZÀ-Ýbdfhiklt0-9áàâãéêíóôõú]/;
  const fs = () => parseFloat(getComputedStyle(h1).fontSize);
  const base = () => {
    const r = dot.getBoundingClientRect();
    return { cx: r.left + r.width / 2, top: r.top };
  };
  const spot = (w, b0, f, cifrada) => {
    const r = w.getBoundingClientRect(),
      alta = cifrada || ALTA.test(w.textContent);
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
    esperando = false;
    const ws = split.words,
      f = fs(),
      b0 = base();
    if (ws.length < 2) return;
    const pts = ws.map((w) => spot(w, b0, f, true));
    pts.push({ x: 0, y: 0 });
    ws.forEach(cifrar);
    G.set(dot, { x: pts[0].x });
    G.set(ball, { y: pts[0].y - f * 1.6, opacity: 0, transformOrigin: '50% 85%' });
    const tl = (intro = G.timeline({ delay: 0.35, onComplete: () => (intro = null) }));
    tl.to(ball, { opacity: 1, duration: 0.3, ease: 'none' }, 0)
      .to(ball, { y: pts[0].y, duration: 0.5, ease: 'power2.in' }, 0);
    let at = pouso(tl, 0.5, f, ws[0]);
    decifrar(tl, ws[0], at);
    for (let i = 1; i < pts.length; i++) {
      at = pulo(tl, pts[i - 1], pts[i], at, f, ws[i]);
      if (ws[i]) decifrar(tl, ws[i], at);
    }
    tl.to(ball, { scaleX: 1.12, scaleY: 0.9, duration: 0.12, ease: 'sine.inOut', yoyo: true, repeat: 1 }, at + 0.3);
  };

  /* toque numa palavra: o ponto vai até ela, a palavra pula e se decifra de novo, e o ponto volta para o lugar */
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
    decifrar(tl, w, at);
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
    if (rota === '' && antes !== '') {
      /* Ao voltar para o Início, o Chrome remonta o título que estava escondido e pode perder os
         espaços entre as palavras separadas. Por isso o título é separado de novo, já visível. */
      void h1.offsetWidth;
      render();
      esconder();
      go();
    } else if (rota !== '') {
      armado = esperando = false;
      reset();
    }
  });
  if (h1.offsetParent !== null) {
    armado = true;
    esconder();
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
      /* aceita um prefixo (como o "~" de "~2.000") e o separador de milhar do idioma */
      const m = b.textContent.trim().match(/^(\D*?)(\d{1,3}(?:([.,])\d{3})+|\d+)(.*)$/);
      return m ? { b, alvo: +m[2].replace(/[.,]/g, ''), pre: m[1], sep: m[3] || '', resto: m[4] } : null;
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
  const txt = (n, v) => n.pre + (n.sep ? String(v).replace(/\B(?=(\d{3})+(?!\d))/g, n.sep) : v) + n.resto;
  const fim = () => nums.forEach((n) => (n.b.textContent = txt(n, n.alvo)));
  const zera = () => nums.forEach((n) => (n.b.textContent = txt(n, 0)));
  const conta = () => {
    cancelAnimationFrame(raf);
    zera();
    const t0 = performance.now();
    const passo = (t) => {
      /* o primeiro quadro pode trazer uma hora anterior a t0; sem o limite em 0 a conta dava número negativo */
      const p = Math.min(Math.max(0, (t - t0) / DUR), 1),
        e = 1 - Math.pow(1 - p, 3);
      nums.forEach((n) => (n.b.textContent = txt(n, Math.round(n.alvo * e))));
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
/* botão Voltar no topo das páginas de projeto: leva de volta à última página fora dos projetos
   (Início, Sobre mim ou Projetos); quem abre um projeto direto pelo link volta para Projetos */
let voltarPara = 'projetos';
document.addEventListener('route', (e) => {
  const h = e.detail;
  if (/^p\/|^financas$/.test(h)) {
    $$('a[data-volta]').forEach((a) => a.setAttribute('href', '#/' + voltarPara));
  } else if (h !== '404') {
    voltarPara = h;
  }
});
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
/* carrossel de outros projetos: passa sozinho um card por vez, pausa no mouse, no foco e no toque */
{
  const q = (s, r = document) => r.querySelector(s);
  const t = q('#oca-t');
  if (t) {
    const box = q('#oca'),
      dots = q('#oca-dots');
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
    const last = () => Math.max(0, cards().length - per());
    const pages = () => last() + 1;
    const cur = () => Math.min(Math.round(t.scrollLeft / step()), last());
    function go(i, smooth = true) {
      const n = pages();
      i = ((i % n) + n) % n;
      t.scrollTo({
        left: i * step(),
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
        if (calm.matches) paused = true;
      });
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
    pp = pl && pl.querySelector('.ptp'),
    fx = document.querySelector('.ptfx'),
    fs = fx && fx.querySelector('.ptfs'),
    wh = fx && fx.querySelector('.ptwh');
  if (a && pl && pp && fs && wh) {
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      hov = matchMedia('(hover:hover)').matches,
      TAU = Math.PI * 2,
      R = 34,
      f1 = (n) => n.toFixed(2);
    /* o portal é um desenho em SVG, posicionado pela própria página. Antes ele era desenhado em canvas, e com zoom
       de 75% o Chrome no Windows mostrava uma segunda cópia do canvas, maior e deslocada, ao lado do balão */
    function rim() {
      let d = '';
      for (let i = 0; i <= 120; i++) {
        const q = (i / 120) * TAU,
          r = R * (1 + 0.045 * Math.sin(5 * q) + 0.03 * Math.sin(9 * q) + 0.015 * Math.sin(17 * q));
        d += (i ? 'L' : 'M') + f1(r * Math.cos(q)) + ' ' + f1(r * Math.sin(q));
      }
      return d + 'Z';
    }
    function arm(k) {
      let d = 'M0 0';
      for (let j = 1; j <= 40; j++) {
        const u = j / 40,
          q = (k * TAU) / 6 + 3.4 * Math.log(1 + u * 4);
        d += 'L' + f1(R * u * Math.cos(q)) + ' ' + f1(R * u * Math.sin(q));
      }
      return d;
    }
    function desenho(id) {
      const g = (n) => n + id,
        rd = rim();
      let arms = '',
        sp = '';
      for (let k = 0; k < 6; k++) {
        const d = arm(k);
        arms +=
          '<path d="' + d + '" stroke-width="4.4" stroke-opacity=".55"/><path d="' + d + '" stroke-width="1.2"/>';
      }
      for (let i = 0; i < 14; i++) {
        const q = (i / 14) * TAU + Math.sin(i * 7.3),
          r = R * (0.9 + 0.12 * Math.abs(Math.sin(i * 3.1)));
        sp +=
          '<circle cx="' + f1(r * Math.cos(q)) + '" cy="' + f1(r * Math.sin(q)) + '" r="' + f1(0.8 + (i % 3) * 0.35) +
          '" style="animation-delay:-' + f1((i * 0.37) % 1.4) + 's"/>';
      }
      return (
        '<defs>' +
        '<radialGradient id="' + g('pth') + '" r="50%"><stop offset=".68" stop-color="#7EF050" stop-opacity=".45"/><stop offset="1" stop-color="#7EF050" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + g('ptc') + '" cx="0" cy="0" r="' + R + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EBFFD6"/><stop offset=".18" stop-color="#AEE68E"/><stop offset=".5" stop-color="#10460E"/><stop offset=".82" stop-color="#3CBE28"/><stop offset="1" stop-color="#7EF050"/></radialGradient>' +
        '<radialGradient id="' + g('pta') + '" cx="0" cy="0" r="' + R + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EBFFD6" stop-opacity=".9"/><stop offset=".55" stop-color="#B4F793" stop-opacity=".55"/><stop offset="1" stop-color="#7EF050" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + g('ptn') + '" cx="0" cy="0" r="' + f1(R * 0.32) + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EBFFD6" stop-opacity=".95"/><stop offset="1" stop-color="#EBFFD6" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + g('ptw') + '" cx="0" cy="0" r="' + R + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FAFCFF"/><stop offset=".55" stop-color="#C6E8DC"/><stop offset="1" stop-color="#BEE8D2"/></radialGradient>' +
        '<clipPath id="' + g('ptk') + '"><path d="' + rd + '"/></clipPath>' +
        '</defs>' +
        '<g class="pto">' +
        '<circle r="49" fill="url(#' + g('pth') + ')"/>' +
        '<g class="ptr"><path d="' + rd + '" fill="url(#' + g('ptc') + ')"/>' +
        '<g clip-path="url(#' + g('ptk') + ')"><g class="pts" fill="none" stroke="url(#' + g('pta') + ')" stroke-linecap="round" stroke-linejoin="round">' + arms + '</g>' +
        '<circle r="' + f1(R * 0.32) + '" fill="url(#' + g('ptn') + ')"/></g>' +
        '<path class="ptwz" d="' + rd + '" fill="url(#' + g('ptw') + ')" opacity="0"/>' +
        '<path d="' + rd + '" fill="none" stroke="#7EF050" stroke-opacity=".35" stroke-width="3.2"/>' +
        '<path d="' + rd + '" fill="none" stroke="#D7FFBE" stroke-opacity=".9" stroke-width="1.5"/></g>' +
        '<g class="ptsp" fill="#E1FFC8">' + sp + '</g>' +
        '</g>'
      );
    }
    pp.innerHTML = desenho('p');
    fs.innerHTML = desenho('f');
    const wz = fs.querySelector('.ptwz');
    let t = 0,
      going = 0,
      t0 = 0;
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
      place();
      if (!pl.classList.contains('on')) {
        void pl.offsetWidth;
        pl.classList.add('on');
        t0 = performance.now();
      }
    }
    function hide() {
      if (going) return;
      t = setTimeout(() => pl.classList.remove('on'), 120);
    }
    function reset() {
      going = 0;
      fx.classList.remove('go');
      pl.classList.remove('on', 'go', 'out');
      wh.style.opacity = 0;
      wz.setAttribute('opacity', 0);
    }
    function go() {
      going = 1;
      /* o portal grande nasce exatamente onde está o do balão, com o mesmo tamanho, e o do balão some no mesmo instante:
         assim existe um portal só na tela, em qualquer zoom */
      const q = pp.getBoundingClientRect(),
        s0 = q.width || 72,
        cx = q.width ? q.left + q.width / 2 : innerWidth - 60,
        cy = q.width ? q.top + q.height / 2 : 60,
        W = innerWidth,
        H = innerHeight,
        r0 = (s0 * R) / 100,
        D = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)),
        GT = 1.6,
        WT = 0.4;
      function size(f) {
        const s = (s0 * (r0 + (D * 1.25 - r0) * f * f * f * f)) / r0;
        fs.style.width = fs.style.height = s + 'px';
        fs.style.left = cx - s / 2 + 'px';
        fs.style.top = cy - s / 2 + 'px';
      }
      size(0);
      fx.classList.add('go');
      pl.classList.add('go');
      const s1 = performance.now();
      function fr(now) {
        const e = (now - s1) / 1000,
          f = Math.min(1, e / GT);
        if (f > 0.42) pl.classList.add('out');
        size(f);
        wz.setAttribute('opacity', f1(Math.min(1, f * 1.15) * 0.6));
        if (f >= 1) {
          const wf = Math.min(1, (e - GT) / WT);
          wh.style.opacity = wf;
          if (wf >= 1) {
            location.href = a.href;
            setTimeout(reset, 900);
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
      if (pl.classList.contains('on') && !going) place();
    });
    addEventListener(
      'scroll',
      () => {
        if (!going) pl.classList.remove('on');
      },
      { passive: true }
    );
    /* ao voltar para o site pelo botão Voltar, a página pode vir da memória do navegador ainda com o portal na tela */
    addEventListener('pageshow', (e) => {
      if (e.persisted) reset();
    });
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
/* troca de idioma: um estalo de dedos aparece logo abaixo do botão PT | EN, e no celular à direita do EN (emoji Fluent, da Microsoft, licença MIT) */
{
  const L = document.getElementById('lng');
  if (L) {
    const PNG =
      'data:image/png;base64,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';
    const celular = matchMedia('(max-width: 640px)');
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
        const en = L.querySelector('button[data-l="en"]');
        if (en && celular.matches) {
          const q = en.getBoundingClientRect();
          el.style.left = q.right + 10 + 'px';
          el.style.top = q.top + q.height / 2 - 18 + 'px';
        } else {
          el.style.left = r.left + r.width / 2 - 18 + 'px';
          el.style.top = r.bottom + 6 + 'px';
        }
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
/* menu do celular: o botão de três tracinhos abre e fecha as seções */
{
  const bar = document.querySelector('.bar'),
    tog = bar && bar.querySelector('.mtog');
  if (tog) {
    const set = (on) => {
      bar.classList.toggle('aberto', on);
      tog.setAttribute('aria-expanded', on ? 'true' : 'false');
      tog.setAttribute('aria-label', on ? 'Fechar menu' : 'Abrir menu');
    };
    tog.addEventListener('click', () => set(!bar.classList.contains('aberto')));
    /* o modo planilha fica de fora: o portal nasce no próprio botão, e fechar o menu escondia o botão antes da animação */
    bar.querySelector('#mnu nav').addEventListener('click', (e) => {
      if (e.target.closest('a:not(.hplan)')) set(false);
    });
    /* ao voltar da planilha pelo botão Voltar, a página pode vir da memória do navegador com o menu ainda aberto */
    addEventListener('pageshow', (e) => {
      if (e.persisted) set(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && bar.classList.contains('aberto')) {
        set(false);
        tog.focus();
      }
    });
    addEventListener('hashchange', () => set(false));
    matchMedia('(min-width: 641px)').addEventListener('change', (e) => {
      if (e.matches) set(false);
    });
  }
}
/* pós-créditos: a música da abertura começa junto com o nome. O arquivo vem do data-musica da .postcred.
   A cena fica parada (sem a classe go) até a música tocar de verdade, para o nome aparecer no primeiro som.
   A música só toca enquanto o texto sobe: quando ele termina (fim da animação do .pcc), o som some em FADE ms e para.
   Navegador só deixa tocar som depois de um clique ou tecla; se ele bloquear, a cena segue sem som e o botão fica em "Ligar o som". */
{
  const pc = document.querySelector('.postcred'),
    bt = pc && pc.querySelector('.pcsom'),
    src = pc && pc.dataset.musica;
  if (pc && bt && src) {
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      ATRASO = 400,
      ESPERA = 1500,
      FADE = 3000,
      crawl = pc.querySelector('.pcc');
    let au = null,
      t0 = 0,
      tm = 0,
      te = 0,
      tf = 0,
      ti = 0,
      vez = 0;
    /* quanto tempo (ms) depois do início da cena o texto termina de subir: atraso + duração da animação do .pcc */
    const fimDoTexto = () => {
      if (!crawl) return Infinity;
      const cs = getComputedStyle(crawl),
        ms = (v) => parseFloat(v) * (/ms$/.test(v) ? 1 : 1000);
      const d = ms(cs.animationDelay.split(',')[0]) + ms(cs.animationDuration.split(',')[0]);
      return d > 0 ? d : Infinity;
    };
    const somePorFade = () => {
      if (!au || au.paused) return;
      const v0 = au.volume,
        ini = Date.now();
      clearInterval(ti);
      ti = setInterval(() => {
        const k = Math.min(1, (Date.now() - ini) / FADE);
        au.volume = Math.max(0, v0 * (1 - k));
        if (k >= 1) {
          clearInterval(ti);
          au.pause();
          au.volume = 1;
          marca(false);
        }
      }, 50);
    };
    const agendaFade = () => {
      clearTimeout(tf);
      const falta = fimDoTexto() - FADE - (Date.now() - t0);
      if (falta !== Infinity) tf = setTimeout(somePorFade, Math.max(0, falta));
    };
    const quer = () => {
      try {
        return localStorage.getItem('pcsom') !== '0';
      } catch (e) {
        return true;
      }
    };
    const guarda = (v) => {
      try {
        localStorage.setItem('pcsom', v ? '1' : '0');
      } catch (e) {}
    };
    const marca = (v) => bt.setAttribute('aria-pressed', v ? 'true' : 'false');
    const audio = () => {
      if (!au) {
        au = new Audio(src);
        au.preload = 'auto';
        au.load();
        au.addEventListener('ended', () => marca(false));
      }
      return au;
    };
    const solta = () => {
      clearTimeout(te);
      if (pc.classList.contains('play') && !pc.classList.contains('go')) {
        t0 = Date.now();
        pc.classList.add('go');
        agendaFade();
      }
    };
    const tocar = (doInicio) => {
      const a = audio();
      if (doInicio) a.currentTime = 0;
      else {
        const s = (Date.now() - t0) / 1000;
        if ((a.duration && s >= a.duration) || s * 1000 >= fimDoTexto() - FADE) return marca(false);
        if (s > 0) a.currentTime = s;
      }
      clearInterval(ti);
      a.volume = 1;
      const p = a.play();
      marca(true);
      if (p && p.catch)
        p.catch(() => {
          marca(false);
          solta();
        });
    };
    const parar = () => {
      clearTimeout(tm);
      clearTimeout(te);
      clearTimeout(tf);
      clearInterval(ti);
      if (au) {
        au.pause();
        au.volume = 1;
        au.currentTime = 0;
      }
      marca(false);
    };
    if ('IntersectionObserver' in window) {
      const alvo = pc.previousElementSibling && pc.previousElementSibling.classList.contains('descent') ? pc.previousElementSibling : pc;
      const io = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting)) {
            if (!rm && quer()) audio();
            io.disconnect();
          }
        },
        { rootMargin: '0px 0px 900px 0px' }
      );
      io.observe(alvo);
    }
    let tocando = false;
    new MutationObserver(() => {
      const on = pc.classList.contains('play');
      if (on === tocando) return;
      tocando = on;
      parar();
      pc.classList.remove('go');
      if (!on) return;
      const v = ++vez;
      if (rm || !quer()) {
        tm = setTimeout(solta, ATRASO);
        return;
      }
      const a = audio();
      const ok = () => {
        a.removeEventListener('playing', ok);
        if (v === vez) solta();
      };
      a.addEventListener('playing', ok);
      tm = setTimeout(() => tocar(true), ATRASO);
      te = setTimeout(solta, ATRASO + ESPERA);
    }).observe(pc, { attributes: true, attributeFilter: ['class'] });
    const rb = pc.querySelector('.pcrep');
    rb && rb.addEventListener('click', () => (tocando = false));
    bt.addEventListener('click', () => {
      if (bt.getAttribute('aria-pressed') === 'true') {
        guarda(false);
        if (au) au.pause();
        marca(false);
      } else {
        guarda(true);
        if (pc.classList.contains('go')) tocar(false);
        else tocar(true);
      }
    });
  }
}
/* pós-créditos: o nome começa 2,4 vezes maior; em telas estreitas a fonte diminui para o nome caber inteiro */
{ const pc=document.querySelector('.postcred'), tl=pc&&pc.querySelector('.pctl'), cena=pc&&pc.querySelector('.pcs');
  if (tl && cena) { const ESCALA=2.4;
    const ajusta=()=>{ tl.style.fontSize=''; const w=tl.offsetWidth,h=tl.offsetHeight,fx=pc.classList.contains('fx'),W=fx?innerWidth:cena.clientWidth,H=fx?innerHeight:cena.clientHeight;
      if(!w||!h||!W||!H)return; const f=Math.min(1,(0.9*W)/(w*ESCALA),(0.8*H)/(h*ESCALA));
      if(f<1) tl.style.fontSize=(parseFloat(getComputedStyle(tl).fontSize)*f).toFixed(2)+'px'; };
    new MutationObserver(ajusta).observe(pc,{attributes:true,attributeFilter:['class']});
    addEventListener('resize',ajusta);
    /* a fonte do título é carregada já de início, para a medida usar a fonte certa */
    if(document.fonts){ document.fonts.addEventListener('loadingdone',ajusta); document.fonts.load('1em '+getComputedStyle(tl).fontFamily,tl.textContent).then(ajusta,()=>{}); }
    ajusta(); } }
/* Rolagem suave da roda do mouse: cada giro define um destino e a página desliza até ele.
   Fica nativa no toque, no trackpad (passos pequenos), no teclado, na barra de rolagem,
   dentro de caixas com rolagem própria e com "reduzir movimento" ligado. */
(() => {
  const calmo = matchMedia('(prefers-reduced-motion: reduce)');
  const raiz = document.documentElement;
  let alvo = 0,
    atual = 0,
    quadro = 0,
    antes = 0;
  const parar = () => {
    cancelAnimationFrame(quadro);
    quadro = 0;
  };
  const passo = (t) => {
    /* outra coisa moveu a página (troca de rota, barra, teclado): larga o destino antigo */
    if (Math.abs(scrollY - atual) > 2) return parar();
    const k = 1 - Math.exp(-Math.min(Math.max(t - antes, 8), 50) / 90);
    antes = t;
    atual += (alvo - atual) * k;
    if (Math.abs(alvo - atual) < 0.5) atual = alvo;
    scrollTo({ top: atual, behavior: 'instant' });
    quadro = atual === alvo ? 0 : requestAnimationFrame(passo);
  };
  const rolaPorDentro = (el, dy) => {
    for (; el && el !== document.body && el !== raiz; el = el.parentElement) {
      if (el.scrollHeight <= el.clientHeight + 1) continue;
      const s = getComputedStyle(el);
      if (!/auto|scroll/.test(s.overflowY)) continue;
      if (s.overscrollBehaviorY !== 'auto') return true;
      if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
    }
    return false;
  };
  const travada = () => [raiz, document.body].some((el) => getComputedStyle(el).overflowY === 'hidden');
  addEventListener(
    'wheel',
    (e) => {
      const dy = e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? innerHeight : 1);
      if (
        e.defaultPrevented ||
        !e.cancelable ||
        e.ctrlKey ||
        e.shiftKey ||
        calmo.matches ||
        Math.abs(dy) < 40 ||
        Math.abs(e.deltaX) > Math.abs(dy) ||
        travada() ||
        rolaPorDentro(e.target, dy)
      )
        return parar();
      e.preventDefault();
      if (!quadro) alvo = atual = scrollY;
      alvo = Math.max(0, Math.min(raiz.scrollHeight - raiz.clientHeight, alvo + dy));
      if (!quadro) {
        antes = performance.now();
        quadro = requestAnimationFrame(passo);
      }
    },
    { passive: false }
  );
  ['pointerdown', 'keydown', 'hashchange'].forEach((ev) => addEventListener(ev, parar, { passive: true }));
})();
/* Barra de rolagem da página, só com mouse: aparece crescendo ao rolar ou com o mouse na borda
   e implode pouco depois. Arrastar move a página; clicar fora do puxador pula uma tela. */
(() => {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const TOLERANCIA = 400;
  const raiz = document.documentElement;
  const barra = document.createElement('div');
  const puxador = barra.appendChild(document.createElement('i'));
  barra.className = 'barra';
  barra.setAttribute('aria-hidden', 'true');
  document.body.appendChild(barra);
  raiz.classList.add('barra-propria');
  let espera = 0,
    pega = null,
    sobre = false,
    altura = 0;
  const sobra = () => raiz.scrollHeight - raiz.clientHeight;
  /* some de vez em página curta ou travada por uma janela aberta */
  const desenhar = () => {
    const travada = [raiz, document.body].some((el) => getComputedStyle(el).overflowY === 'hidden');
    barra.hidden = travada || sobra() <= 0;
    if (barra.hidden) return;
    const tela = barra.clientHeight;
    /* metade do tamanho proporcional, para a linha ficar curta */
    altura = Math.max(32, (tela * tela) / raiz.scrollHeight / 2);
    puxador.style.height = altura + 'px';
    puxador.style.transform = `translateY(${(scrollY / sobra()) * (tela - altura)}px)`;
  };
  const mostrar = () => {
    desenhar();
    barra.classList.add('visivel');
    clearTimeout(espera);
    espera = setTimeout(() => {
      if (!sobre && pega === null) barra.classList.remove('visivel');
    }, TOLERANCIA);
  };
  addEventListener('scroll', mostrar, { passive: true });
  addEventListener('resize', desenhar);
  new ResizeObserver(desenhar).observe(document.body);
  new MutationObserver(desenhar).observe(document.body, { attributeFilter: ['style', 'class'] });
  addEventListener(
    'pointermove',
    (e) => {
      if (e.clientX > raiz.clientWidth - 24) mostrar();
    },
    { passive: true }
  );
  barra.addEventListener('pointerenter', () => {
    sobre = true;
    mostrar();
  });
  barra.addEventListener('pointerleave', () => {
    sobre = false;
    mostrar();
  });
  barra.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    const r = puxador.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom) {
      scrollBy({ top: Math.sign(e.clientY - r.top) * innerHeight * 0.9, behavior: 'smooth' });
      return;
    }
    pega = e.clientY - r.top;
    barra.setPointerCapture(e.pointerId);
    barra.classList.add('arrastando');
  });
  barra.addEventListener('pointermove', (e) => {
    if (pega === null) return;
    const curso = barra.clientHeight - altura;
    scrollTo({ top: ((e.clientY - pega) / curso) * sobra(), behavior: 'instant' });
  });
  const soltar = () => {
    pega = null;
    barra.classList.remove('arrastando');
    mostrar();
  };
  barra.addEventListener('lostpointercapture', soltar);
  desenhar();
})();


window.__I18N={"Metas": "Goals", "Carros": "Cars", "Caso 1": "Case 1", "Caso 2": "Case 2", "Caso 3": "Case 3", "Copiar": "Copy", "E-mail": "Email", "No CRM": "In CRM", "Quando": "When", "Tabela": "Table", "Voltar": "Back", "Avançar": "Next", "Cartões": "Cards", "Contato": "Contact", "Futebol": "Football", "Gráfico": "Chart", "Idiomas": "Languages", "Negócio": "Business", "Pessoal": "Personal", "Próximo": "Next", "Páginas": "Pages", "ao vivo": "live", "API do X": "X API", "Anterior": "Previous", "As telas": "The screens", "Consulta": "Query", "Gráficos": "Charts", "O código": "The code", "Projetos": "Projects", "Quem usa": "Who uses it", "Trabalho": "Work", "A análise": "The analysis", "Automação": "Automation", "Principal": "Home", "Sobre mim": "About me", "Terceiros": "Others", "Dados e BI": "Data and BI", "Interesses": "Interests", "O problema": "The problem", "O que muda": "What changes", "Orçamentos": "Budgets", "Abrir o app": "Open the app", "CRM e leads": "CRM and leads", "Conferência": "Cross-check", "Em paralelo": "In parallel", "O dashboard": "The dashboard", "O relatório": "The report", "O resultado": "The result", "Rode o robô": "Run the bot", "Falar comigo": "Get in touch", "Git e GitHub": "Git and GitHub", "O que eu fiz": "What I did", "PDF e e-mail": "PDF and email", "Ver os casos": "See the cases", "Versão geral": "Overall version", "A conferência": "The cross-check", "App de compra": "Buying app", "Como funciona": "How it works", "IA de ligação": "AI phone calls", "Trabalho · IA": "Work · AI", "Ver no GitHub": "View on GitHub", "Ver o projeto": "View project", "A apresentação": "The presentation", "App de eventos": "Events app", "Automação e IA": "Automation and AI", "Carros parados": "Slow-moving cars", "Estoque e giro": "Stock and turnover", "Jovem Aprendiz": "Young Apprentice", "Linha do tempo": "Timeline", "Página Inicial": "Home page", "SQL e BigQuery": "SQL and BigQuery", "pandas e NumPy": "pandas and NumPy", "Dados fictícios": "Fictional data", "Leitura da nota": "Score reading", "Monte um evento": "Build an event", "Nota do estoque": "Stock score", "Não repete post": "Never repeats a post", "O app de compra": "The buying app", "Outros projetos": "Other projects", "Por curiosidade": "Out of curiosity", "Projeto pessoal": "Personal project", "Sobre o projeto": "About the project", "Explorar ao vivo": "Explore it live", "Simule a ligação": "Simulate the call", "Vamos conversar?": "Shall we talk?", "Dados e validação": "Data and validation", "Do dado à decisão": "From data to decision", "O que eu construí": "What I built", "Projetos pessoais": "Personal projects", "Todos os projetos": "All projects", "Converse com o bot": "Chat with the bot", "Dashboards ao vivo": "Live dashboards", "Escolha uma semana": "Pick a week", "Esteira de entrada": "Intake pipeline", "Fora do expediente": "Outside work", "Abrir em tela cheia": "Open full screen", "Chatbot no WhatsApp": "WhatsApp chatbot", "Conferência da nota": "Score cross-check", "O prompt em blocos": "The prompt in blocks", "Robótica no colégio": "Robotics in school", "2025 · CRM no varejo": "2025 · Retail CRM", "Captação e avaliação": "Sourcing and appraisal", "Ciência e Tecnologia": "Science and Technology", "Claude e IA aplicada": "Claude and applied AI", "Comparativo de lojas": "Store comparison", "Dashboard do encarte": "Flyer dashboard", "Estoque de seminovos": "Used-car stock", "Idiomas e interesses": "Languages and interests", "O dashboard ao vivo": "The live dashboard", "O primeiro dashboard": "The first dashboard", "Pesquisa e modelagem": "Research and modeling", "engenharia de prompt": "prompt engineering", "Analista de CRM Pleno": "CRM Analyst (mid-level)", "Automação das ofertas": "Offers automation", "Projetos dessa época:": "Projects from this period:", "Pular para o conteúdo": "Skip to content", "De onde vêm as ofertas": "Where the offers come from", "Números da base do CRM": "CRM base numbers", "O relatório de leitura": "The reading report", "O relatório de verdade": "The real report", "O resultado do encarte": "The flyer's result", "Onde essa base começou": "Where this foundation started", "Planejamento comercial": "Commercial planning", "Relatórios para gestão": "Reports for management", "Ver o código no GitHub": "View the code on GitHub", "Versão de uma regional": "One regional version", "3 abas · abrir a prévia": "3 tabs · open the preview", "5 abas · abrir a prévia": "5 tabs · open the preview", "72 abas · abrir a prévia": "72 tabs · open the preview", "Automação de relatórios": "Report automation", "Automação de tela (RPA)": "Screen automation (RPA)", "Carregando o dashboard…": "Loading the dashboard…", "Como a nota é conferida": "How the score is checked", "JavaScript e TypeScript": "JavaScript and TypeScript", "Login com senha em hash": "Login with hashed passwords", "Monte a nota você mesmo": "Build the score yourself", "Regra clara e ajustável": "A clear, adjustable rule", "Rode a busca de imagens": "Run the image search", "Análises e apresentações": "Analyses and presentations", "Do dashboard ao processo": "From dashboard to process", "Engenharia da Computação": "Computer Engineering", "Relatórios para a gestão": "Reports for management", "UniAmérica · 2025 a 2026": "UniAmérica · 2025 to 2026", "Ver todos os 14 projetos": "See all 14 projects", "Abrir o dashboard ao vivo": "Open the live dashboard", "Ago. 2025 · CRM no varejo": "Aug. 2025 · Retail CRM", "De onde vinham as ofertas": "Where the offers came from", "Duplo clique abre a placa": "Double-click opens the plate", "Envelhecimento do estoque": "Stock aging", "Instala sem administrador": "Installs without admin rights", "O dashboard e o relatório": "The dashboard and the report", "Veja a esteira de entrada": "See the intake pipeline", "© 2026 Guilherme Ferreira": "© 2026 Guilherme Ferreira", "Controle de gastos pessoal": "Personal expense tracker", "Minha trajetória com dados": "My journey with data", "O dashboard diário da fila": "The daily queue dashboard", "2025 a 2026 · CRM no varejo": "2025 to 2026 · Retail CRM", "Agendado duas vezes por dia": "Scheduled twice a day", "Dez. 2025 · projeto pessoal": "Dec. 2025 · personal project", "Dez. 2026 · projeto pessoal": "Dec. 2026 · personal project", "Do trabalho e de fora dele.": "From work and beyond.", "Finanças pessoais e mercado": "Personal finance and markets", "Nota do estoque de 0 a 100": "Stock score from 0 to 100", "O dashboard que ele confere": "The dashboard it checks", "O projeto e o passo a passo": "The project, step by step", "Projete as próximas semanas": "Project the coming weeks", "Relatório de estoque e giro": "Stock and turnover report", "Simule uma compra parcelada": "Simulate an installment purchase", "Veja o dashboard do encarte": "See the flyer dashboard", "Duplicidade corrigida no fim": "Duplicates fixed at the end", "MBA em Business Intelligence": "MBA in Business Intelligence", "O app da planilha de ofertas": "The offers spreadsheet app", "UFBA · mar. 2022 a fev. 2025": "UFBA · Mar. 2022 to Feb. 2025", "Explorar o dashboard completo": "Explore the full dashboard", "Lista atualizada toda segunda": "List refreshed every Monday", "Um arquivo por perfil de loja": "One file per store profile", "Ver o dashboard e o relatório": "See the dashboard and the report", "Apresentações para a indústria": "Presentations for suppliers", "O relatório de leitura da nota": "The score reading report", "O relatório semanal por e-mail": "The weekly email report", "casos do problema ao resultado": "cases from problem to result", "Exceções listadas carro a carro": "Exceptions listed car by car", "Mude os cortes e veja os sinais": "Change the cutoffs and see the signals", "O que veio depois na mesma base": "What came next on the same foundation", "Versão geral e uma por regional": "An overall version and one per region", "Grupo NewChase · desde nov. 2026 · promoção interna": "Grupo NewChase · since Nov. 2026 · internal promotion", "Mapa de calor e evolução semanal": "Heat map and weekly trend", "Processe uma planilha de ofertas": "Process an offers spreadsheet", "A análise de afinidade de compras": "The purchase affinity analysis", "Grupo NewChase · mar. a nov. 2026": "Grupo NewChase · Mar. to Nov. 2026", "PDF e Excel com os mesmos números": "PDF and Excel with the same numbers", "Plano conferido antes de executar": "Plan checked before running", "Relatório de captação e avaliação": "Sourcing and appraisal report", "Veja a leitura da nota do estoque": "See the stock score reading", "Analista de Planejamento Comercial": "Commercial Planning Analyst", "Inglês avançado e espanhol básico.": "Advanced English and basic Spanish.", "Meu primeiro dashboard em Power BI": "My first Power BI dashboard", "Nada sai sem passar pela validação": "Nothing goes out without passing validation", "Nov. 2026 · Planejamento comercial": "Nov. 2026 · Commercial planning", "UniAmérica · fev. 2022 a jul. 2025": "UniAmérica · Feb. 2022 to Jul. 2025", "2026 · CRM e atendimento ao cliente": "2026 · CRM and customer service", "Nov. 2026 · CRM e eventos de vendas": "Nov. 2026 · CRM and sales events", "Painel único com os dados do evento": "A single panel with the event data", "Saber o que comprar e o que segurar": "Knowing what to buy and what to hold", "Uma tabela soma as lojas por praça.": "A table adds up the stores by market.", "Veja o dashboard da nota do estoque": "See the stock score dashboard", "A apresentação do clube de vantagens": "The loyalty club presentation", "A cesta que vem junto com cada marca": "The basket that comes with each brand", "Power BI, Power Query, BigQuery, SQL": "Power BI, Power Query, BigQuery, SQL", "Projeção de Monte Carlo com backtest": "Monte Carlo projection with backtest", "Três casos do problema ao resultado": "Three cases from problem to result", "Resumo que abre no celular sem login": "A summary that opens on the phone with no login", "Guilherme Ferreira · Analista de Dados": "Guilherme Ferreira · Data Analyst", "Resumo semanal em HTML para o celular": "Weekly HTML summary for the phone", "Veja a conferência e a leitura da nota": "See the cross-check and the score reading", "Venda por produto, loja, dia e horário": "Sales by product, store, day and hour", "A conferência contra a planilha oficial": "The cross-check against the official spreadsheet", "O app que busca as imagens dos produtos": "The app that finds the product images", "Simule a execução da esteira de entrada": "Simulate a run of the intake pipeline", "Conferência e leitura da nota do estoque": "Stock score cross-check and reading", "No celular, gire a tela para ver melhor.": "On a phone, turn it sideways for a better view.", "PitchYes (plataforma de ligações com IA)": "PitchYes (AI calling platform)", "Ver a trajetória e o mapa de habilidades": "See the career path and the skills map", "App de compra guiado pela nota do estoque": "Buying app guided by the stock score", "Dashboard de vendas do encarte de ofertas": "Sales dashboard for the offers flyer", "Nov. a dez. 2026 · Planejamento comercial": "Nov. to Dec. 2026 · Commercial planning", "Out. a nov. 2026 · Planejamento comercial": "Oct. to Nov. 2026 · Commercial planning", "Python, requests, BeautifulSoup, API do X": "Python, requests, BeautifulSoup, X API", "Senhas guardadas em hash, nunca em texto.": "Passwords stored as hashes, never as plain text.", "Veja quanto o encarte vendeu no dashboard": "See how much the flyer sold in the dashboard", "Apresentação para eventos com fornecedores": "Presentation for supplier events", "Cada sinal vem com o motivo em uma frase.": "Each signal comes with its reason in one sentence.", "Respondo por e-mail, WhatsApp ou LinkedIn.": "I reply by email, WhatsApp or LinkedIn.", "Feito por vontade própria para me desafiar": "Made on my own initiative to challenge myself", "Heineken, logística · mar. 2024 a fev. 2025": "Heineken, logistics · Mar. 2024 to Feb. 2025", "Menu com seis setores e perguntas por setor": "A menu with six departments and questions for each", "Mesma base de código, relatórios diferentes": "Same codebase, different reports", "Quatro etapas do \"alô\" à visita confirmada": "Four steps from \"hello\" to a confirmed visit", "Regras documentadas e versionadas no GitHub": "Rules documented and versioned on GitHub", "Robô que posta estatísticas de futebol no X": "A bot that posts football stats on X", "Veja como a planilha de ofertas é preparada": "See how the offers spreadsheet is prepared", "Ver a fila de compra e avisar cada regional": "See the purchase queue and alert each region", "As compras acima da FIPE aparecem uma a uma.": "Purchases above the FIPE price table show up one by one.", "Automação da planilha e das imagens de ofertas": "Automating the offers spreadsheet and images", "Todos os valores comparados, nenhuma diferença": "Every value compared, no differences", "JavaScript, PWA, IndexedDB. Feito com o Claude.": "JavaScript, PWA, IndexedDB. Built with Claude.", "Veja os relatórios de estoque, captação e lojas": "See the stock, sourcing and store reports", "Achar os carros parados antes que virem prejuízo": "Find slow-moving cars before they become a loss", "Filtros, destaque cruzado e detalhe carro a carro": "Filters, cross-highlighting and car-by-car detail", "Planilha montada à mão, arquivo pronto para o CRM": "Hand-built spreadsheet, a file ready for the CRM", "Um duplo clique numa loja abre a lista de placas.": "Double-clicking a store opens its list of plates.", "Uma versão em Excel atende quem não usa Power BI.": "An Excel version serves those who don't use Power BI.", "A página de lojas compara a espera entre as lojas.": "The stores page compares the wait across stores.", "App que automatiza a montagem de eventos de vendas": "An app that automates setting up sales events", "Apresentação e análise de compras para a indústria": "Presentation and purchase analysis for suppliers", "Números inventados, sem relação com valores reais.": "Made-up numbers, unrelated to real values.", "Objeções e regras de compliance escritas no prompt": "Objections and compliance rules written into the prompt", "Entrega ao time certo só no horário de atendimento": "Handed to the right team only during business hours", "Imagens buscadas sozinhas com resumo do que falhou": "Images found automatically with a summary of what failed", "O ranking das lojas mostra onde a marca vende mais.": "The store ranking shows where the brand sells most.", "Relatórios automáticos de estoque, captação e lojas": "Automated stock, sourcing and store reports", "Anúncios de redes sociais roteados por palavra-chave": "Social media ads routed by keyword", "Fluxos de chatbot no WhatsApp para uma concessionária": "WhatsApp chatbot flows for a car dealership", "Trechos adaptados do código, que é público no GitHub.": "Adapted excerpts of the code, which is public on GitHub.", "Dashboard completo para explorar com dados inventados": "A full dashboard to explore with made-up data", "Os dados ficam só no aparelho: nada vai para servidor.": "The data stays on the device: nothing goes to a server.", "Rede de concessionárias · CRM e planejamento comercial": "Dealership network · CRM and commercial planning", "Converx (plataforma de atendimento baseada no Chatwoot)": "Converx (customer service platform based on Chatwoot)", "Novo Mix, rede de supermercados · jul. 2025 a fev. 2026": "Novo Mix, supermarket chain · Jul. 2025 to Feb. 2026", "Os cortes são parâmetros fáceis de ajustar com a área.": "The cutoffs are parameters that are easy to tune with the team.", "Cada número vem com a variação contra a semana anterior.": "Each number comes with the change from the previous week.", "Esteira de entrada: dashboard diário e relatório semanal": "Intake pipeline: daily dashboard and weekly report", "Python, BigQuery, SQL, pandas, Playwright, openpyxl, HTML": "Python, BigQuery, SQL, pandas, Playwright, openpyxl, HTML", "Atualização automática pelas versões publicadas no GitHub.": "Automatic updates from the releases published on GitHub.", "Lê os arquivos exportados do BigQuery e agrega por semana.": "Reads the files exported from BigQuery and aggregates by week.", "O ranking mostra os produtos do encarte que mais venderam.": "The ranking shows the flyer's best-selling products.", "Transformo dados de estoque em decisões de compra e venda.": "I turn stock data into buying and selling decisions.", "Um cache guarda o último post e compara antes de publicar.": "A cache keeps the last post and compares before publishing.", "O fluxo mostra quantos carros entram e saem da fila por dia.": "The flow shows how many cars enter and leave the queue each day.", "Trechos adaptados do código do app, que é público no GitHub.": "Adapted excerpts of the app's code, which is public on GitHub.", "Power BI, Power Query, BigQuery, Python, pandas, PDF e e-mail": "Power BI, Power Query, BigQuery, Python, pandas, PDF and email", "Cada caso junta os projetos que resolveram um problema da área.": "Each case brings together the projects that solved a problem for the team.", "Para onde o número vai": "Where the number is heading", "Gestão por exceção": "Management by exception", "O que fugiu do esperado ganha destaque para agir onde precisa.": "What is off track gets highlighted, so action goes where it is needed.", "Relatórios automáticos": "Automated reports", "Ver o relatório de auditoria": "See the audit report", "Princípios de design": "Design principles", "Ver os seis princípios": "See the six principles", "Início": "Home", "Começar": "Start", "projetos": "projects", "Os projetos em ordem": "The projects in order", "Desde nov. 2026": "Since Nov. 2026", "Mar. a nov. 2026": "Mar. to Nov. 2026", "Rede de concessionárias · Planejamento comercial": "Dealership network · Commercial planning", "Rede de concessionárias · CRM": "Dealership network · CRM", "Varejo, o primeiro dashboard": "Retail, the first dashboard", "Quem eu sou": "Who I am", "Principais projetos": "Main projects", "Os que mais mostram o meu trabalho. Clique para abrir ou veja todos em Projetos.": "The ones that best show my work. Click to open one or see them all in Projects.", "Transformo dados de estoque em": "I turn stock data into", "decisões de compra e venda": "buying and selling decisions", "Aqui estão 14 projetos em ordem, do estoque ao varejo, onde comecei.": "Here are 14 projects in order, from stock to retail, where I started.", "Varejo": "Retail", "Quer ver meu currículo?": "Want to see my résumé?", "Manda uma mensagem que eu envio.": "Send me a message and I'll share it.", "Fora do trabalho": "Outside work", "Do que eu gosto quando não estou mexendo com dados e onde isso já virou projeto.": "What I enjoy when I'm not working with data and where it has already turned into a project.", "Música": "Music", "Jogos": "Games", "Cinema": "Movies", "Cultura geek": "Geek culture", "Aviação": "Aviation", "Robótica": "Robotics", "Virou projeto: um robô de estatísticas do Vitória.": "It became a project: a stats bot for the Vitória football club.", "Mercado financeiro": "Financial markets", "Virou projeto: o meu app de controle de gastos.": "It became a project: my personal expense tracker app.", "Design": "Design", "Erro 404": "Error 404", "Rota não encontrada": "Route not found", "Este voo não consta no plano. Vamos voltar para a base.": "This flight isn't in the flight plan. Let's head back to base.", "Voo GF404": "Flight GF404", "Destino desconhecido": "Destination unknown", "Status: retornando": "Status: returning", "Voltar para a base": "Back to base", "Ver os projetos": "See the projects", "Bandeirada! Você chegou ao fim deste projeto.": "Chequered flag! You've reached the end of this project.", "Cena pós-créditos": "Post-credits scene", "O próximo projeto já está em construção.": "The next project is already under construction.", "Rever a cena": "Replay the scene", "Ligar o som": "Turn sound on", "Desligar o som": "Turn sound off", "Episódio XV": "Episode XV", "Uma nova consulta": "A New Query", "Depois de diversos projetos, o estoque vive um raro período de paz. Os dashboards estão no ar, os relatórios chegam sozinhos toda semana e as planilhas rebeldes foram domadas.": "After many projects, the stock enjoys a rare period of peace. The dashboards are live, the reports arrive on their own every week and the rebel spreadsheets have been tamed.", "Mas a paz nos dados nunca dura muito. Nas sombras das bases, colunas duplicadas e datas fora de formato se reúnem em segredo, enquanto uma nova pergunta da diretoria surge no horizonte.": "But peace in data never lasts long. In the shadows of the databases, duplicate columns and badly formatted dates gather in secret, while a new question from the board rises on the horizon.", "Armado com Python, Power BI e BigQuery, e fiel aos pilares das suas entregas, Guilherme Ferreira volta à sala de controle para transformar o caos em resposta.": "Armed with Python, Power BI and BigQuery, and true to the pillars of his work, Guilherme Ferreira returns to the control room to turn chaos into an answer.", "O próximo projeto já está em construção...": "The next project is already under construction...", "Ver em modo planilha": "View as spreadsheet", "Privacidade": "Privacy", "Modo planilha": "Spreadsheet view", "Talvez esta página exista em outra dimensão. Enquanto isso, ↑↑↓↓←→←→BA (ou 5 toques no nome lá em cima) libera um voo de bônus.": "Maybe this page exists in another dimension. Meanwhile, ↑↑↓↓←→←→BA (or 5 taps on the name up top) unlocks a bonus flight.", "Créditos": "Credits", "Ideia, dados e código": "Idea, data and code", "Ferramentas": "Tools", "Python, Power BI, BigQuery, SQL e Excel": "Python, Power BI, BigQuery, SQL and Excel", "Projetos neste site": "Projects on this site", "Diversos": "Many", "Números": "Numbers", "Todos inventados, como manda o figurino": "All made up, as it should be", "Trilha sonora": "Soundtrack", "Beatles e pagode": "Beatles and pagode", "Gravado em": "Filmed in", "Salvador, Bahia": "Salvador, Bahia, Brazil", "Nenhuma planilha foi ferida durante a produção deste site.": "No spreadsheets were harmed in the making of this site.", "Ainda aqui?": "Still here?", "O site já acabou... ou não?": "The site is over... or is it?", "Quase lá...": "Almost there...", "Silêncio, vai começar.": "Quiet, it's about to start.", "Abrir portal para a dimensão planilha": "Open portal to the spreadsheet dimension", "Para a melhor experiência, abra este site no computador.": "For the best experience, open this site on a computer.", "Fechar aviso": "Close notice", "Há pouco tempo, num banco de dados muito, muito distante....": "Not so long ago, in a database far, far away....", "Cada loja é comparada com a mediana do grupo em cada indicador.": "Each store is compared with the group median on every indicator.", "Equipe Love Tec, Escola SESI Reitor Miguel Calmon · 2017 a 2018": "Love Tec team, SESI Reitor Miguel Calmon School · 2017 to 2018", "Clicar numa loja, num dia ou numa barra filtra as outras visões.": "Clicking a store, a day or a bar filters the other views.", "Qualquer número abre até o carro pelo chassi com dois cliques.": "Any number drills down to the car by chassis number in two clicks.", "Dinheiro sempre em centavos inteiros, sem erro de arredondamento.": "Money is always kept in whole cents, with no rounding errors.", "Python, Playwright, requests, BeautifulSoup, Tkinter, PyInstaller": "Python, Playwright, requests, BeautifulSoup, Tkinter, PyInstaller", "A semana inteira em uma tela de celular, sem login e sem servidor.": "The whole week on one phone screen, with no login and no server.", "Roda às 9h e às 22h, com log e modo de teste que só mostra o texto.": "Runs at 9 a.m. and 10 p.m., with a log and a test mode that only shows the text.", "O resultado é um arquivo só, fácil de mandar por e-mail ou mensagem.": "The result is a single file, easy to send by email or message.", "Python, pandas, Streamlit, openpyxl, JSON, Tkinter, PyAutoGUI, PyInstaller": "Python, pandas, Streamlit, openpyxl, JSON, Tkinter, PyAutoGUI, PyInstaller", "Prompt de IA de ligação que convida clientes para um evento de vendas": "AI phone-call prompt that invites customers to a sales event", "Testa cenários, como vender primeiro os carros parados há mais tempo.": "It tests scenarios, such as selling the longest-standing cars first.", "A página de carros críticos lista as placas que esperam há mais tempo.": "The critical cars page lists the plates that have waited the longest.", "Os carros acima de 180 dias aparecem um a um com o valor que prendem.": "Cars over 180 days show up one by one with the money they tie up.", "Trechos adaptados do projeto com nomes de tabelas e campos genéricos.": "Adapted excerpts of the project with generic table and field names.", "A planilha que acompanha o PDF com o detalhe por loja e carro a carro:": "The spreadsheet that comes with the PDF with store and car-by-car detail:", "As semanas que ainda não amadureceram aparecem em cinza, fora da conta.": "Weeks that haven't matured yet show in gray, left out of the count.", "A participação de cada marca vem do faturamento da categoria no período.": "Each brand's share comes from the category's revenue in the period.", "A segunda página abre a venda por loja, por dia da semana e por horário.": "The second page breaks sales down by store, day of the week and hour.", "Indicador sem amostra suficiente fica em branco, em vez de virar alerta.": "An indicator without enough sample stays blank instead of becoming an alert.", "Lê as mesmas tabelas do dashboard e refaz cada métrica semana a semana.": "It reads the same tables as the dashboard and rebuilds each metric week by week.", "Projetos pessoais feitos fora do trabalho, com código aberto no GitHub.": "Personal projects made outside work, with open source code on GitHub.", "Combina a nota da família, as vendas de 90 dias e a cobertura do estoque.": "It combines the family's score, 90-day sales and stock coverage.", "Dashboards de Power BI recriados com dados inventados. Clique para mexer.": "Power BI dashboards rebuilt with made-up data. Click to explore.", "Uma compra dividida com outra pessoa fecha no centavo parcela a parcela.": "A purchase split with another person balances to the cent installment by installment.", "Passe o mouse ou toque numa habilidade para ver os projetos ligados a ela.": "Hover over or tap a skill to see the projects linked to it.", "Um mapa de calor cruza praça e semana para mostrar onde o problema cresce.": "A heat map crosses market and week to show where the problem is growing.", "Cada valor conferido contra a planilha oficial um a um. Nenhuma diferença.": "Every value checked against the official spreadsheet one by one. No differences.", "O Excel traz o estoque carro a carro, por loja, por faixa e semana a semana.": "The Excel file has the stock car by car, by store, by bracket and week by week.", "A cobertura é o estoque dividido pela venda média diária dos últimos 90 dias.": "Coverage is the stock divided by the average daily sales of the last 90 days.", "A tela mostra o arquivo atual, quantas linhas faltam e o log de cada produto.": "The screen shows the current file, how many rows are left and the log for each product.", "Cinco faixas, de Crítico a Saudável, definem a cor e o alerta de cada visual.": "Five bands, from Critical to Healthy, set the color and the alert of each visual.", "Linha que já tem link é pulada, então dá para parar e retomar do mesmo ponto.": "Rows that already have a link are skipped, so you can stop and resume from the same point.", "Link de miniatura não entra: o item vai para a lista de falhas com o motivo.": "Thumbnail links are rejected: the item goes to the failure list with the reason.", "PitchYes (plataforma de ligações com IA), engenharia de prompt, CRM, WhatsApp": "PitchYes (AI calling platform), prompt engineering, CRM, WhatsApp", "Estar no terço pior do grupo acende um alerta; no terço melhor, é ponto forte.": "Being in the group's worst third triggers an alert; in the best third, it's a strength.", "A visão geral mostra quantos carros estão na fila e quantos passaram de 30 dias.": "The overview shows how many cars are in the queue and how many are past 30 days.", "Para a marca em foco: faturamento, cupons, clientes únicos e unidades por cupom.": "For the brand in focus: revenue, receipts, unique customers and units per receipt.", "Raspagem com requests e BeautifulSoup, com o nome do time normalizado sem acento.": "Scraping with requests and BeautifulSoup, with team names normalized without accents.", "Cada família ganha uma nota, e a nota geral pondera as notas pelo valor em estoque.": "Each family gets a score, and the overall score weights the scores by stock value.", "Preço vazio herda o da linha de cima quando o produto é da mesma família de código.": "An empty price inherits the one from the row above when the product is in the same code family.", "A posição diária vira faixas de idade por praça e loja, com a variação de sete dias.": "The daily position becomes age brackets by market and store, with the seven-day change.", "O post sai sozinho e nunca se repete: se os números não mudaram, o robô não publica.": "The post goes out on its own and never repeats: if the numbers haven't changed, the bot doesn't publish.", "Quatro pilares com peso: liquidez 35%, capital 30%, mercado 20% e rentabilidade 15%.": "Four weighted pillars: liquidity 35%, capital 30%, market 20% and profitability 15%.", "Converx (plataforma de atendimento baseada no Chatwoot), Typebot, JavaScript, JSON, WhatsApp": "Converx (customer service platform based on Chatwoot), Typebot, JavaScript, JSON, WhatsApp", "O texto aponta o que puxa cada loja para baixo e para cima, contra a mediana do grupo.": "The text points out what pulls each store down and up, against the group median.", "O resumo chega por mensagem e abre em qualquer aparelho, sem senha e sem instalar nada.": "The summary arrives by message and opens on any device, with no password and nothing to install.", "As consultas ficam em cache e a automação roda numa linha separada, sem travar a janela.": "Queries are cached and the automation runs on a separate thread, without freezing the window.", "O botão Pausar ou a barra de espaço seguram o processo, e a tecla Esc encerra a qualquer momento.": "The Pause button or the space bar holds the process, and the Esc key stops it at any time.", "A cesta reúne os itens mais comprados nos cupons que têm a marca, agrupados por categoria.": "The basket gathers the items bought most often on receipts that include the brand, grouped by category.", "O PDF é relido depois de pronto: se um número do texto não está nos dados, nada é enviado.": "The PDF is reread once it's ready: if a number in the text isn't in the data, nothing is sent.", "A apresentação fecha com o próximo passo: espaço, segmento e período definidos com a marca.": "The presentation ends with the next step: space, segment and period agreed with the brand.", "Cada regional e a diretoria, toda semana. Substituiu o aviso manual regional por regional.": "Each regional manager and the leadership, every week. It replaced the manual alert region by region.", "Cartões, faturas e parcelas fechando no centavo, com os dados guardados só no seu aparelho.": "Cards, statements and installments that balance to the cent, with the data stored only on your device.", "Loja a loja, as lojas que convertem menos da metade da média do grupo aparecem em destaque.": "Store by store, the stores that convert less than half the group average are highlighted.", "Um sistema de pontos procura qual das primeiras 20 linhas é o cabeçalho de verdade.": "A scoring system looks through the first 20 rows for the one that is the real header.", "Loja a loja, a cobertura é comparada com a meta e as lojas acima dela aparecem em destaque.": "Store by store, coverage is compared with the target and the stores above it are highlighted.", "O evento leva a data no nome, e o time ganha um número quando já existe um com o mesmo nome.": "The event carries the date in its name, and the team gets a number when one with the same name already exists.", "A proposta para a marca deixa de ser genérica: a oferta já sai com a cesta e as lojas certas.": "The pitch to the brand stops being generic: the offer already comes with the right basket and stores.", "A consulta traz a fila do dia: cada carro comprado, há quantos dias espera e em que loja está.": "The query brings the day's queue: each car bought, how many days it has waited and which store it's in.", "Antes de comprar um seminovo, o avaliador já sabe se aquela família está em alta ou encalhando.": "Before buying a used car, the appraiser already knows whether that family is selling well or getting stuck.", "Cada perfil de loja (Geral, Premium ou os dois) gera o seu arquivo, com a lista de lojas certa.": "Each store profile (General, Premium or both) generates its own file, with the right list of stores.", "Quantas avaliações viram compra, de onde vem o carro e quanto se paga em relação à tabela FIPE.": "How many appraisals turn into purchases, where the cars come from and how much is paid against the FIPE price table.", "A origem mostra de onde vem cada carro, como troca por novo, troca por seminovo e compra direta.": "The origin shows where each car comes from, such as a trade-in for a new car, a trade-in for a used car, or a direct purchase.", "Cada edição se compara com a anterior da mesma pessoa e a manchete é escrita a partir dos dados.": "Each edition compares itself with the same person's previous one, and the headline is written from the data.", "As saídas que não foram venda aparecem uma a uma com o motivo, para serem tratadas como exceção.": "Exits that weren't sales show up one by one with the reason, to be handled as exceptions.", "Cada regional recebe toda semana só a parte dela no mesmo dia, e nada sai se a validação falhar.": "Each region gets only its own part every week on the same day, and nothing goes out if validation fails.", "A conta fecha: a soma por loja, por praça, por diretor e por pilar dá exatamente a mesma variação.": "It adds up: the sum by store, by market, by director and by pillar gives exactly the same change.", "Primeiro vem uma etapa só de leitura: cada e-mail é classificado em OK, sem loja, inativo ou novo.": "First comes a read-only step: each email is classified as OK, missing store, inactive or new.", "Qual carro comprar, qual segurar, qual vender? Um número de 0 a 100 responde, família por família.": "Which car to buy, which to hold, which to sell? A number from 0 to 100 answers, family by family.", "As famílias, lojas e carros que mais puxaram a nota aparecem em ordem com o detalhe carro a carro.": "The families, stores and cars that moved the score the most are listed in order with car-by-car detail.", "Código curto vira código interno vendido por quilo; o resto é código de barras vendido por unidade.": "A short code becomes an internal code sold by the kilo; the rest are barcodes sold by the unit.", "Quantos dias de venda o estoque tem, quanto dele já passou de 90 dias e quais carros pedem decisão.": "How many days of sales the stock covers, how much of it is past 90 days and which cars need a decision.", "A validação confere data da posição, histórico, colunas e totais antes de montar qualquer documento.": "Validation checks the position date, history, columns and totals before building any document.", "Os cliques se ajustam à resolução e à escala de cada monitor para funcionar fora do meu computador.": "The clicks adapt to each monitor's resolution and scaling, so it works beyond my own computer.", "Onde o estoque está envelhecendo e quanto dele já passou do limite, por praça, loja e faixa de idade.": "Where the stock is aging and how much of it is already past the limit, by market, store and age bracket.", "A página de resumo junta total vendido, ticket médio, média de itens e clientes cadastrados no período.": "The summary page brings together total sales, average ticket, average items and registered customers in the period.", "Cada regional recebe toda semana só a parte dela no mesmo dia, e nada é enviado se a validação falhar.": "Each region gets only its own part every week on the same day, and nothing is sent if validation fails.", "A mesa passa a comprar com a mesma régua em todas as praças, e a lista se atualiza sozinha toda segunda.": "The buying desk now buys with the same yardstick in every market, and the list refreshes itself every Monday.", "Três relatórios em PDF e Excel e um resumo da semana que abre no celular, para quem não abre o Power BI.": "Three reports in PDF and Excel and a weekly summary that opens on the phone, for those who don't open Power BI.", "A captação deixa de ser só volume de avaliações: o gestor vê quanto vira compra, a que preço e onde agir.": "Sourcing stops being just a count of appraisals: the manager sees how many turn into purchases, at what price and where to act.", "A conversão só conta avaliações com 21 dias ou mais, porque a compra leva semanas para entrar no sistema.": "Conversion only counts appraisals that are 21 days old or more, because a purchase takes weeks to reach the system.", "As faixas de idade mostram quanto do estoque e do valor está em cada faixa, de até 30 dias a mais de 180.": "The age brackets show how much of the stock and its value sits in each bracket, from up to 30 days to over 180.", "Em vez de olhar um indicador por vez, o gestor vê numa página quais lojas acendem mais alertas e por quê.": "Instead of looking at one indicator at a time, the manager sees on one page which stores raise the most alerts and why.", "Um robô que lê as chances do meu time na tabela e posta sozinho duas vezes por dia, só quando algo muda.": "A bot that reads my team's odds in the league table and posts on its own twice a day, only when something changes.", "A conversa com a indústria passa a começar pelos dados do clube e pelo resultado das campanhas anteriores.": "The conversation with suppliers now starts from the club's data and the results of past campaigns.", "A variação da nota é dividida entre os carros que entraram, os que saíram e a mudança de nota das famílias.": "The change in the score is split between the cars that came in, the ones that left and the change in the families' scores.", "Um dashboard diário do envelhecimento do estoque: o que passou de 60 dias por praça, loja e faixa de idade.": "A daily dashboard of stock aging: what has passed 60 days by market, store and age bracket.", "No exemplo, a cesta vira ideias de ação: oferta combinada, notificação segmentada e proposta para a indústria.": "In the example, the basket turns into action ideas: a bundled offer, a targeted notification and a pitch to suppliers.", "Cada loja comparada com as outras em sete indicadores da avaliação à venda, com alerta no terço pior do grupo.": "Each store compared with the others on seven indicators from appraisal to sale, with an alert in the group's worst third.", "O que o cliente leva junto com cada cerveja: o peso de cada marca, onde ela vende mais e a cesta que vem junto.": "What customers buy along with each beer: each brand's weight, where it sells most and the basket that comes with it.", "Os gestores de cada praça, todo dia. Substituiu a espera pelo fechamento do mês para ver o estoque envelhecido.": "The managers of each market, every day. It replaced waiting for the month-end close to see the aged stock.", "O resultado de cada campanha compara as vendas dos produtos participantes no mês da campanha com o mês anterior.": "Each campaign's result compares the sales of the participating products in the campaign month with the previous month.", "Montar um evento deixou de ser uma tarde de cliques e virou colar a lista, conferir o plano e acompanhar a barra.": "Setting up an event stopped being an afternoon of clicks: now it's paste the list, check the plan and watch the progress bar.", "Cruza com a planilha oficial pela chave semana, família e métrica e aponta qualquer diferença acima da tolerância.": "It matches the official spreadsheet on the week, family and metric key and flags any difference above the tolerance.", "Antes de montar o documento, as validações conferem frescor, volume e totais. O que não passa bloqueia o relatório.": "Before building the document, validations check freshness, volume and totals. Whatever fails blocks the report.", "Consórcio e peças, que são atendidos por outro setor, recebem o contato desse setor e a conversa é resolvida no CRM.": "Consórcio (buying groups) and parts, handled by another department, get that department's contact and the conversation is resolved in the CRM.", "O gestor vê numa página se o estoque está do tamanho certo para o ritmo de venda e quais carros pedem decisão agora.": "On one page, the manager sees whether the stock is the right size for the sales pace and which cars need a decision now.", "No arquivo final, código ou preço faltando fica em vermelho, e quilo ou código interno fica em amarelo para conferir.": "In the final file, a missing code or price is marked red, and kilo or internal codes are marked yellow for review.", "Telas reais do app no celular com os dados de exemplo que ele mesmo carrega. Arraste para o lado para ver as outras.": "Real screens of the app on a phone with the sample data it loads itself. Swipe sideways to see the others.", "Toda mudança de regra é testada antes de chegar ao dashboard, e a projeção mostra para onde a nota vai se nada mudar.": "Every rule change is tested before it reaches the dashboard, and the projection shows where the score is heading if nothing changes.", "Os números do clube saem da base do CRM: clientes cadastrados, participação nas compras, clientes ativos e ticket médio.": "The club's numbers come from the CRM base: registered customers, share of purchases, active customers and average ticket.", "Um app de desktop que monta um evento de vendas inteiro (time, vendedores e leads) a partir de uma lista de e-mails.": "A desktop app that sets up an entire sales event (team, salespeople and leads) from a list of emails.", "Carro parado custa todo dia. O envelhecimento do estoque só aparecia no fechamento do mês, quando já era tarde para agir.": "A slow-moving car costs money every day. Stock aging only showed up at the month-end close, when it was too late to act.", "Cada valor da nota do estoque conferido contra a planilha oficial, e um relatório que explica por que a nota subiu ou caiu.": "Every value of the stock score checked against the official spreadsheet, and a report that explains why the score went up or down.", "É o arquivo que o script gera, só que com lojas, diretores e números inventados. Use as abas e os filtros como no original.": "It's the file the script generates, only with made-up stores, directors and numbers. Use the tabs and filters as in the original.", "O trabalho não é só automatizar. É também avaliar se os números fazem sentido, auditar, dar manutenção e tratar as exceções.": "The job isn't just automating. It's also judging whether the numbers make sense, auditing, maintaining and handling the exceptions.", "A projeção sorteia variações semanais do histórico recente, e um backtest mede se o valor real caiu dentro da faixa prevista.": "The projection draws weekly changes from recent history, and a backtest measures whether the real value fell within the predicted range.", "O gestor de cada praça vê no mesmo dia onde passou do limite e abre a lista de placas para agir, sem esperar o fechamento do mês.": "Each market's manager sees the same day where the limit was passed and opens the list of plates to act, without waiting for the month-end close.", "Uma nota de 0 a 100 para cada família de veículo, um app que leva essa nota para a compra e uma conferência que garante os números.": "A 0 to 100 score for each vehicle family, an app that brings that score to the buying decision and a cross-check that guarantees the numbers.", "Cada espaço para ações aparece com o que entrega: banner, carrossel, jornal de ofertas, notificação, cupons e campanhas segmentadas.": "Each advertising space shows what it delivers: banner, carousel, offers flyer, notification, coupons and targeted campaigns.", "Cada resposta vira uma variável (setor, modelo, câmbio, ano, faixa de preço, serviço, data), que o vendedor já recebe pronta no CRM.": "Each answer becomes a variable (department, model, transmission, year, price range, service, date) that the salesperson receives ready in the CRM.", "Dois apps que transformam a planilha de ofertas montada à mão no arquivo pronto para o CRM, já com o link da imagem de cada produto.": "Two apps that turn the hand-built offers spreadsheet into a file ready for the CRM, with each product's image link already in it.", "Vendedor sem a loja recebe o acesso, inativo é reativado e e-mail novo vira usuário com nome sugerido, tudo antes de entrar no time.": "A salesperson missing the store gets access, an inactive one is reactivated and a new email becomes a user with a suggested name, all before joining the team.", "Roda com um comando, também offline, e o texto é conferido contra os números: se um número do texto não está nos dados, o PDF não sai.": "It runs with one command, offline too, and the text is checked against the numbers: if a number in the text isn't in the data, the PDF doesn't go out.", "Bacharel em Ciência e Tecnologia (UFBA) e em Engenharia da Computação (UniAmérica). MBA em Business Intelligence pela UniAmérica, 2026.": "Bachelor's in Science and Technology (UFBA) and in Computer Engineering (UniAmérica). MBA in Business Intelligence from UniAmérica, 2026.", "Os seminovos comprados que ainda não chegaram ao pátio, num dashboard diário: quantos são, há quanto tempo esperam e em que loja estão.": "The used cars bought but not yet at the yard, in a daily dashboard: how many there are, how long they've waited and which store they're in.", "Por que uma marca deveria anunciar no clube de vantagens: os espaços no app e no WhatsApp, os números da base e o resultado das campanhas.": "Why a brand should advertise in the loyalty club: the spaces in the app and on WhatsApp, the base's numbers and the results of past campaigns.", "Uma apresentação do clube de vantagens para as marcas e uma análise do que o cliente leva junto com cada cerveja, as duas com dados do CRM.": "A loyalty club presentation for brands and an analysis of what customers buy along with each beer, both using CRM data.", "Opção inválida reenvia o menu com uma dica, e quem não responde recebe até três lembretes antes de a conversa ser encerrada por inatividade.": "An invalid option resends the menu with a hint, and anyone who doesn't reply gets up to three reminders before the chat is closed for inactivity.", "Meu primeiro dashboard em Power BI, feito por conta própria para me desafiar. Mais simples que os dashboards de hoje, mostra de onde eu parti.": "My first Power BI dashboard, made on my own to challenge myself. Simpler than today's dashboards, it shows where I started.", "Quando a nota muda, a explicação já vem junto: dá para auditar o número, achar a exceção e corrigir a regra antes que ela vire decisão errada.": "When the score changes, the explanation comes with it: you can audit the number, find the exception and fix the rule before it becomes a wrong decision.", "A fila deixou de ser invisível: cada loja vê no mesmo dia quais carros estão atrasados, e a mesma fila alimenta o relatório que sai por e-mail.": "The queue stopped being invisible: each store sees the same day which cars are late, and the same queue feeds the report that goes out by email.", "Carro parado custa todo dia. Sem uma visão diária, o envelhecimento do estoque só aparecia no fechamento do mês, quando já era tarde para agir.": "A slow-moving car costs money every day. Without a daily view, stock aging only showed up at the month-end close, when it was too late to act.", "Torcedor confere a tabela e as probabilidades várias vezes por dia. Eu queria um resumo automático, sem repetir post quando nada tivesse mudado.": "Fans check the table and the odds several times a day. I wanted an automatic summary that wouldn't repeat a post when nothing had changed.", "A gestão de seminovos toda semana e a mesa de compra a cada avaliação. Substituiu a leitura de relatórios separados na hora de decidir onde agir.": "Used-car management every week and the buying desk at every appraisal. It replaced reading separate reports when deciding where to act.", "A importação da semana virou alguns cliques, e os erros que antes passavam despercebidos agora aparecem pintados no arquivo antes de subir para o CRM.": "The weekly import became a few clicks, and the errors that used to slip through now show up highlighted in the file before it goes to the CRM.", "Cada setor tem a sua etiqueta e o seu time no CRM. A entrega é feita pela integração entre o Typebot e o Converx, sem ninguém repassar a conversa à mão.": "Each department has its own tag and its own team in the CRM. The hand-off is done by the integration between Typebot and Converx, with nobody passing the chat along by hand.", "Um dashboard em Power BI sobre a posição diária do estoque: quanto passou de 60 dias por praça, loja e faixa de idade e como isso evolui semana a semana.": "A Power BI dashboard on the daily stock position: how much has passed 60 days by market, store and age bracket and how it evolves week by week.", "Os números reais ficam de fora por sigilo. Telas, relatórios e demonstrações usam dados inventados, com a mesma estrutura e as mesmas regras do trabalho real.": "The real numbers are left out for confidentiality. Screens, reports and demos use made-up data, with the same structure and rules as the real work.", "App web para controlar cartões de crédito, faturas, parcelas, gastos de terceiros, orçamentos e metas. Funciona no celular e no computador e abre sem internet.": "A web app to manage credit cards, statements, installments, other people's expenses, budgets and goals. It works on phone and computer and opens offline.", "Os seminovos comprados que ainda não chegaram ao pátio: um dashboard diário para acompanhar a fila e um relatório por e-mail toda semana, geral e por regional.": "The used cars bought but not yet at the yard: a daily dashboard to follow the queue and a weekly email report, overall and per region.", "Na avaliação de compra, a decisão dependia da experiência de cada avaliador. Ele não tinha à mão como cada família estava vendendo nem quanto já havia em estoque.": "When appraising a purchase, the decision depended on each appraiser's experience. They didn't have at hand how each family was selling or how much was already in stock.", "Respostas curtas como \"sim\", \"pode\" e \"nenhuma\" são lidas no contexto da última pergunta, para a conversa sempre andar e nunca repetir uma pergunta já respondida.": "Short answers like \"yes\", \"sure\" and \"none\" are read in the context of the last question, so the chat always moves forward and never repeats a question already answered.", "Do primeiro dashboard no varejo aos dashboards, conferências e automações do estoque de uma rede de concessionárias. Clique num projeto para ver como ele funciona.": "From my first retail dashboard to the stock dashboards, cross-checks and automations of a dealership network. Click a project to see how it works.", "A coluna de imagens deixou de ser preenchida à mão: o app faz a busca sozinho e o resumo diz exatamente quais produtos ainda pedem atenção antes de subir o arquivo.": "The image column no longer has to be filled in by hand: the app does the search itself and the summary says exactly which products still need attention before the file goes up.", "Um bloco de código calcula o dia da semana e a hora no fuso de Brasília. Com isso, o bot decide se transfere a conversa na hora ou se avisa o horário de atendimento.": "A code block works out the weekday and the time in the Brasília time zone. With that, the bot decides whether to transfer the chat right away or tell the customer the business hours.", "O arquivo de ofertas do CRM pedia o link de uma imagem para cada produto. Este app de desktop pesquisa cada item, pega o link da imagem e preenche a planilha sozinho.": "The CRM offers file needed an image link for each product. This desktop app searches each item, gets the image link and fills in the spreadsheet on its own.", "Toda semana a rede lançava um encarte de ofertas, mas depois ninguém sabia direito quanto ele tinha vendido nem quais produtos, lojas e horários puxaram o resultado.": "Every week the chain launched an offers flyer, but afterwards nobody really knew how much it had sold or which products, stores and hours drove the result.", "Um dashboard em Power BI sobre a posição diária do estoque. Ele mostra quanto passou de 60 dias por praça, loja e faixa de idade e como isso evolui semana a semana.": "A Power BI dashboard on the daily stock position. It shows how much has passed 60 days by market, store and age bracket and how that evolves week by week.", "Um robô em Python que lê a classificação e as probabilidades de rebaixamento, Libertadores e Sul-Americana numa página pública, monta o texto e publica pela API do X.": "A Python bot that reads the standings and the odds of relegation, Libertadores and Sul-Americana on a public page, writes the text and posts through the X API.", "A esteira de entrada: um dashboard com os carros comprados que ainda não chegaram ao pátio e um relatório por e-mail toda semana, geral e por regional, em dois projetos.": "The intake pipeline: a dashboard with the cars bought but not yet at the yard and a weekly email report, overall and per region, in two projects.", "Mensagem que chega de um anúncio do Facebook ou do Instagram é lida por palavras-chave (\"zero km\", \"seminovo\", \"revisão\") e vai direto para o time certo, sem passar pelo menu.": "A message coming from a Facebook or Instagram ad is read for keywords (\"zero km\", \"used\", \"service\") and goes straight to the right team, skipping the menu.", "Nem todo gestor abre o Power BI. Estoque, captação e desempenho das lojas precisavam chegar prontos, com o que pede decisão em destaque e sem alguém montar cada relatório à mão.": "Not every manager opens Power BI. Stock, sourcing and store performance had to arrive ready, with what needs a decision highlighted and without someone building each report by hand.", "Em vez de números soltos, o gestor começa a semana com uma lista: as famílias que mais puxam a nota para baixo, a ação sugerida para cada uma e os carros que explicam o problema.": "Instead of loose numbers, the manager starts the week with a list: the families that pull the score down the most, the suggested action for each and the cars that explain the problem.", "Gerados pelo próprio código do relatório, com lojas, placas e valores inventados. Clique numa página para vê-la em destaque e baixar o PDF. Arraste para o lado para ver as outras.": "Generated by the report's own code, with made-up stores, plates and values. Click a page to see it up close and download the PDF. Swipe sideways to see the others.", "Toda semana as ofertas do encarte chegavam numa planilha montada à mão. Este app lê essa planilha, corrige o que falta e gera o arquivo de importação do CRM, um por perfil de loja.": "Every week the flyer's offers arrived in a hand-built spreadsheet. This app reads that spreadsheet, fixes what's missing and generates the CRM import file, one per store profile.", "O cliente passou a ser atendido na hora e a qualquer momento, e o vendedor recebe a conversa já sabendo o que o cliente procura. A triagem que era feita à mão saiu da rotina do time.": "Customers started being served right away and at any time, and the salesperson gets the chat already knowing what the customer wants. The manual triage left the team's routine.", "Só oferece os dias do evento que ainda não passaram e nunca escolhe o dia pelo cliente. Na despedida, avisa que os detalhes foram pelo WhatsApp e chama a função que encerra a ligação.": "It only offers event days that haven't passed and never picks the day for the customer. When saying goodbye, it says the details went out on WhatsApp and calls the function that ends the call.", "Para vender ações às marcas, era preciso mostrar em poucos slides o que o clube oferecia e o que as campanhas já tinham entregado, e propor a cada marca uma oferta que fizesse sentido.": "To sell advertising to brands, we had to show in a few slides what the club offered and what past campaigns had delivered, and pitch each brand an offer that made sense.", "O estoque de seminovos é o maior capital parado da operação. Giro, idade, margem e participação de mercado ficavam em relatórios separados, e ninguém conseguia dizer onde agir primeiro.": "Used-car stock is the biggest idle capital in the operation. Turnover, age, margin and market share sat in separate reports, and nobody could say where to act first.", "Um app web em Streamlit com login próprio que cruza a nota da família, as vendas dos últimos 90 dias e a cobertura do estoque e devolve um sinal: priorizar, observar, segurar ou neutro.": "A Streamlit web app with its own login that combines the family's score, sales from the last 90 days and stock coverage and returns a signal: prioritize, watch, hold or neutral.", "Carros comprados podiam passar dias na fila antes de chegar ao pátio sem ninguém ver, e avisar cada regional era trabalho manual, com o risco de mandar a placa errada para a pessoa errada.": "Bought cars could spend days in the queue before reaching the yard without anyone noticing, and alerting each region was manual work, with the risk of sending the wrong plate to the wrong person.", "Trabalho com seminovos numa rede de concessionárias. Faço dashboards em Power BI, consultas em BigQuery e automações em Python. Aqui estão três problemas reais, o que eu construí e o que mudou.": "I work with used cars at a dealership network. I build Power BI dashboards, BigQuery queries and Python automations. Here are three real problems, what I built and what changed.", "Uma versão de exemplo, inspirada nas que eu fazia, com marcas, lojas e números inventados. Clique num slide para vê-lo em destaque com zoom e baixar o PDF. Arraste para o lado para ver os outros.": "A sample version, inspired by the ones I used to make, with made-up brands, stores and numbers. Click a slide to see it up close with zoom and download the PDF. Swipe sideways to see the others.", "Gerado pelo próprio código do relatório, com lojas, carros, pessoas e valores inventados. Clique numa página para vê-la em destaque com zoom e baixar o PDF. Arraste para o lado para ver as outras.": "Generated by the report's own code, with made-up stores, cars, people and values. Click a page to see it up close with zoom and download the PDF. Swipe sideways to see the others.", "Cada e-mail vira um rascunho com assunto padrão, bom dia ou boa tarde pelo primeiro nome, os destaques da semana, as placas para olhar primeiro, as páginas do PDF no corpo e o PDF e o Excel anexados.": "Each email becomes a draft with a standard subject, a good-morning or good-afternoon greeting by first name, the week's highlights, the plates to look at first, the PDF pages in the body and the PDF and Excel attached.", "Um dashboard em Power BI que mede a venda do encarte: total vendido, ticket médio, média de itens, ranking de produtos e venda por loja, dia da semana e horário, com filtro por loja, perfil e semana.": "A Power BI dashboard that measures the flyer's sales: total sold, average ticket, average items, product ranking and sales by store, weekday and hour, with filters by store, profile and week.", "Um dashboard em Power BI que dá a cada família uma nota de 0 a 100, um app web que mostra essa nota na hora de avaliar uma compra e um programa em Python que confere cada número com a planilha oficial.": "A Power BI dashboard that gives each family a score from 0 to 100, a web app that shows that score when appraising a purchase and a Python program that checks every number against the official spreadsheet.", "Um dashboard em Power BI que acompanha cada carro da compra até o pátio e uma rotina em Python que consulta o BigQuery, valida os dados e escreve o PDF geral e um PDF por regional, cada um no seu e-mail.": "A Power BI dashboard that follows each car from purchase to the yard and a Python routine that queries BigQuery, validates the data and writes the overall PDF and one PDF per region, each in its own email.", "Uma base de código em Python que consulta o BigQuery e gera cada relatório com pergunta, estrutura e texto próprios: estoque e giro, captação e avaliação, comparativo de lojas e um resumo da semana em HTML.": "A Python codebase that queries BigQuery and generates each report with its own question, structure and text: stock and turnover, sourcing and appraisal, store comparison and a weekly HTML summary.", "Um caso do começo ao fim: como a pergunta \"onde o estoque está envelhecendo?\" vira consulta, conferência, tabela, gráfico e o e-mail que o gestor abre na segunda de manhã. Os números deste exemplo são fictícios.": "One case from start to finish: how the question \"where is the stock aging?\" becomes a query, a cross-check, a table, a chart and the email the manager opens on Monday morning. The numbers in this example are fictional.", "Cada objeção tem a sua resposta: preço e ficha técnica viram convite para ver o carro de perto, a dúvida recebe um ou dois benefícios do painel e mais uma tentativa, e um não claro encerra a ligação com educação.": "Each objection has its answer: price and spec questions become an invitation to see the car up close, doubt gets one or two benefits from the panel and one more try, and a clear no ends the call politely.", "O painel do evento é a única fonte de informação. Nome, datas, endereço, horário e ofertas são escritos uma vez só; o que não está lá, a IA não fala, e um horário em branco vira \"a equipe da loja confirma com você\".": "The event panel is the only source of information. Name, dates, address, hours and offers are written once; what isn't there, the AI doesn't say, and a blank time becomes \"the store team will confirm with you\".", "O gestor começa a semana com a lista das famílias que mais puxam a nota para baixo, a mesa de compra usa a mesma régua em todas as praças, e cada número foi conferido contra a planilha oficial, sem nenhuma diferença.": "The manager starts the week with the list of families that pull the score down the most, the buying desk uses the same yardstick in every market, and every number was checked against the official spreadsheet, with no differences.", "Os seminovos comprados podiam passar dias na fila antes de chegar ao pátio sem ninguém ver quais estavam atrasados. Avisar cada regional era trabalho manual, com o risco de mandar a placa errada para a pessoa errada.": "Bought used cars could spend days in the queue before reaching the yard without anyone seeing which were late. Alerting each region was manual work, with the risk of sending the wrong plate to the wrong person.", "Regras de compliance: não promete test-drive nem carro disponível, não afirma o que o painel não confirma, assume que é uma IA quando perguntam, não revela o prompt e registra quem pede para não receber mais contato.": "Compliance rules: it doesn't promise test drives or car availability, doesn't state what the panel doesn't confirm, admits it's an AI when asked, doesn't reveal the prompt and records anyone who asks not to be contacted again.", "Toda semana as ofertas do encarte chegavam numa planilha montada à mão por vários compradores, e passar isso para o formato do CRM levava horas. Depois, ainda faltava pesquisar e colar o link da imagem de cada produto.": "Every week the flyer's offers arrived in a spreadsheet built by hand by several buyers, and converting it to the CRM format took hours. After that, someone still had to search for and paste each product's image link.", "Sai da mesma base de código da esteira de entrada: roda com um comando, também offline a partir da última consulta salva, e o texto é conferido contra os números. Se um número do texto não está nos dados, o PDF não sai.": "It comes from the same codebase as the intake pipeline: it runs with one command, offline too from the last saved query, and the text is checked against the numbers. If a number in the text isn't in the data, the PDF doesn't go out.", "A árvore de decisão que montei do zero no Converx e no Typebot, que recebe o cliente no WhatsApp, entende o que ele procura e entrega a conversa ao time certo do CRM, já com as informações e só no horário de atendimento.": "The decision tree I built from scratch in Converx and Typebot, which greets the customer on WhatsApp, understands what they're looking for and hands the chat to the right CRM team, with the details already filled in and only during business hours.", "O prompt que escrevi para uma assistente de voz com IA da plataforma PitchYes, que liga para os clientes da base, convida para um evento da concessionária e só encerra com o dia da visita confirmado ou com um não respeitado.": "The prompt I wrote for an AI voice assistant on the PitchYes platform that calls customers from the base, invites them to a dealership event and only ends with a confirmed visit day or a respected no.", "O estoque de seminovos é o maior capital parado da operação. Giro, idade, margem e participação de mercado viviam em relatórios separados, e ninguém conseguia dizer de uma vez se o estoque estava saudável e onde agir primeiro.": "Used-car stock is the biggest idle capital in the operation. Turnover, age, margin and market share lived in separate reports, and nobody could say at once whether the stock was healthy and where to act first.", "Um dashboard em Power BI, lido direto do BigQuery, que dá a cada família de veículo uma nota de 0 a 100 e junta as notas numa nota do estoque inteiro. São sete telas de análise e duas de detalhe, com layout desenhado no Figma.": "A Power BI dashboard, reading straight from BigQuery, that gives each vehicle family a score from 0 to 100 and combines the scores into a score for the whole stock. Seven analysis screens and two detail screens, with a layout designed in Figma.", "O mesmo prompt passou a servir para qualquer evento: para uma nova campanha, só o painel muda, e as regras de conversa e de compliance ficam iguais. A ligação ficou focada no que importa, que é o cliente confirmar o dia da visita.": "The same prompt now works for any event: for a new campaign, only the panel changes, and the conversation and compliance rules stay the same. The call stays focused on what matters, which is the customer confirming the visit day.", "Um app em Streamlit lê a planilha, acha o cabeçalho sozinho, completa preços e gera um arquivo de importação por perfil de loja. Um app de desktop em Python pesquisa cada produto, pega o link da imagem e preenche a coluna sozinho.": "A Streamlit app reads the spreadsheet, finds the header on its own, fills in prices and generates one import file per store profile. A Python desktop app searches each product, gets the image link and fills in the column on its own.", "Uma apresentação para eventos com a indústria, com os espaços para ações, os números da base e o resultado das campanhas, e uma análise das compras do clube numa categoria: o peso de cada marca, o ranking das lojas e a cesta que vem junto.": "A presentation for supplier events, with the advertising spaces, the base's numbers and the campaigns' results, and an analysis of the club's purchases in one category: each brand's weight, the store ranking and the basket that comes with it.", "Toda semana, um relatório por e-mail sobre os seminovos comprados que ainda não chegaram ao pátio: uma versão geral e uma por regional, com manchete, gráficos e as placas que pedem decisão, escrito a partir dos dados e conferido antes de sair.": "Every week, an email report on the used cars bought but not yet at the yard: an overall version and one per region, with a headline, charts and the plates that need a decision, written from the data and checked before it goes out.", "Uma nota que orienta compra e venda precisa ser confiável. Se o dashboard e a planilha oficial discordassem, ninguém acreditaria em nenhum dos dois. E quando a nota mudava, era preciso saber de onde vinha a mudança antes de decidir em cima dela.": "A score that guides buying and selling has to be reliable. If the dashboard and the official spreadsheet disagreed, nobody would trust either one. And when the score changed, you had to know where the change came from before deciding on it.", "A ligação tem quatro etapas: a abertura, que confere se quem atendeu é o cliente certo, a pergunta se ele já conhece a loja, o convite com espaço para dúvidas e a escolha do dia. Quem mostra interesse em qualquer momento vai direto para a escolha do dia.": "The call has four steps: the opening, which checks that the person who answered is the right customer, the question of whether they already know the store, the invitation with room for questions, and picking the day. Anyone who shows interest at any point goes straight to picking the day.", "Em cada ação de vendas, alguém abria a plataforma de eventos e repetia dezenas de cliques: criar o evento, criar o time, achar cada vendedor, conferir se estava ativo e na loja certa, e importar os leads. Um nome digitado de novo gerava evento duplicado.": "For every sales push, someone opened the events platform and repeated dozens of clicks: create the event, create the team, find each salesperson, check they were active and at the right store, and import the leads. A name typed again created a duplicate event.", "Duas peças sobre a mesma fila. Um dashboard em Power BI acompanha cada carro da compra até o pátio. Uma rotina em Python consulta o BigQuery, valida os dados e escreve o relatório em PDF, geral e por regional, com cada e-mail pronto para conferir e enviar.": "Two pieces on the same queue. A Power BI dashboard follows each car from purchase to the yard. A Python routine queries BigQuery, validates the data and writes the PDF report, overall and per region, with each email ready to check and send.", "A estrutura é a do dashboard real. Produtos, lojas e valores são inventados. Escolha a loja e a semana, toque numa barra, numa fatia ou num dia para filtrar as outras visões, e pesquise um produto no ranking. Enquanto você não mexe, a demonstração navega sozinha.": "The structure is the real dashboard's. Products, stores and values are made up. Pick the store and the week, tap a bar, a slice or a day to filter the other views, and search for a product in the ranking. While you don't touch it, the demo navigates on its own.", "A estrutura é a do dashboard real. Todos os números são inventados. Clique numa barra, linha ou célula para filtrar a página, dê dois cliques para abrir o detalhe carro a carro e passe o mouse para ver os números. Enquanto você não mexe, a demonstração navega sozinha.": "The structure is the real dashboard's. All the numbers are made up. Click a bar, line or cell to filter the page, double-click to open the car-by-car detail and hover to see the numbers. While you don't touch it, the demo navigates on its own.", "A conversa sobre o encarte passou a começar pelos números. Este foi meu primeiro dashboard, um desafio que eu mesmo me dei: o layout é mais carregado e a análise mais simples que nos dashboards que fiz depois, e é justamente por isso que ele está aqui, como ponto de partida.": "Conversations about the flyer started from the numbers. This was my first dashboard, a challenge I set myself: the layout is busier and the analysis simpler than in the dashboards I made later, and that's exactly why it's here, as a starting point.", "No CRM, organizei o atendimento no WhatsApp, as ligações feitas por IA e a montagem dos eventos de vendas. Depois, com o estoque de seminovos, um dashboard só não bastava. Montei uma cadeia: ver o estoque, conferir os números, decidir o que comprar e fazer a rotina rodar sozinha.": "In CRM, I organized WhatsApp customer service, AI phone calls and the setup of sales events. Later, with the used-car stock, one dashboard wasn't enough. I built a chain: see the stock, check the numbers, decide what to buy and make the routine run on its own.", "Os dashboards ao vivo recriam a estrutura, as medidas e a navegação dos relatórios reais, com dados inventados. As demonstrações também usam dados inventados. Os projetos de trabalho são de uso interno, e os trechos de código são adaptados com nomes de tabelas genéricos.": "The live dashboards recreate the structure, measures and navigation of the real reports, with made-up data. The demos also use made-up data. The work projects are for internal use, and the code excerpts are adapted with generic table names.", "Duas peças em Python. Um motor reconstrói a nota semana a semana a partir das tabelas brutas, compara cada valor com a planilha oficial e projeta as próximas semanas. Um relatório de leitura compara a posição de hoje com a do dia, da semana e do mês anteriores e mostra o que mudou e por quê.": "Two pieces in Python. An engine rebuilds the score week by week from the raw tables, compares each value with the official spreadsheet and projects the coming weeks. A reading report compares today's position with the previous day, week and month and shows what changed and why.", "Toda mensagem no WhatsApp da concessionária caía numa fila só. Alguém precisava ler cada uma, perguntar de novo o que o cliente queria e repassar para vendas, seminovos, venda direta ou oficina. Fora do horário, o cliente ficava sem resposta, e quem chegava por um anúncio contava tudo outra vez.": "Every message on the dealership's WhatsApp fell into a single queue. Someone had to read each one, ask again what the customer wanted and pass it to sales, used cars, direct sales or the service shop. Outside business hours, customers got no answer, and those coming from an ad had to explain everything again.", "Um app de desktop em Python que faz tudo isso por dentro da plataforma. A partir de uma lista de e-mails, ele analisa cada vendedor, mostra o plano antes de mexer em qualquer coisa e roda o fluxo completo com barra de progresso, conferindo duplicidade no fim. Instala e se atualiza sozinho, sem pedir administrador.": "A Python desktop app that does all of this inside the platform. From a list of emails, it checks each salesperson, shows the plan before touching anything and runs the full flow with a progress bar, checking for duplicates at the end. It installs and updates itself, without asking for admin rights.", "Antes de cada evento de vendas, era preciso ligar para os clientes da base e convidar. A IA de ligação fazia esse trabalho, mas um prompt solto inventava datas e horários, virava consultoria sobre carros, insistia com quem já tinha dito não e repetia sempre as mesmas frases. E a cada evento o prompt inteiro precisava ser reescrito.": "Before each sales event, someone had to call the customers in the base and invite them. The AI calling tool did that work, but a loose prompt made up dates and times, turned into car consulting, pushed people who had already said no and kept repeating the same phrases. And for every event the whole prompt had to be rewritten.", "Numa rede de supermercados, fiz o meu primeiro dashboard em Power BI para ver quanto o encarte de ofertas vendia. Também automatizei a planilha que alimentava esse encarte e a busca das imagens dos produtos: o que era feito à mão passou a sair pronto do script. No CRM, também montava apresentações para a indústria e análises das compras dos clientes do clube.": "At a supermarket chain, I built my first Power BI dashboard to see how much the offers flyer sold. I also automated the spreadsheet that fed the flyer and the search for product images: what used to be done by hand started coming out of the script ready. In CRM, I also built presentations for suppliers and analyses of the loyalty club customers' purchases.", "Escrevi o prompt e configurei a assistente na PitchYes. A plataforma não é minha: a voz, a discagem e o envio pelo WhatsApp são dela. O prompt é dividido em blocos: regras gerais, estilo, contexto, as etapas da ligação, objeções, retorno, WhatsApp e regras finais. Todas as falas leem um bloco só, o painel do evento, que guarda o nome da assistente, a empresa, as datas, a loja, o endereço, as ofertas e o que pode ou não ser prometido. Para o próximo evento, só esse painel muda.": "I wrote the prompt and set up the assistant in PitchYes. The platform isn't mine: the voice, the dialing and the WhatsApp messages are its. The prompt is split into blocks: general rules, style, context, the call steps, objections, call-backs, WhatsApp and final rules. Every line reads from a single block, the event panel, which holds the assistant's name, the company, the dates, the store, the address, the offers and what can and can't be promised. For the next event, only that panel changes.", "Montei do zero a árvore de decisão do atendimento. As plataformas não são minhas: a conversa roda no Converx, uma plataforma de atendimento derivada do Chatwoot que liga o WhatsApp ao CRM, com o Typebot para os fluxos. A árvore, as perguntas, as variáveis e as regras de entrega são o meu trabalho. O bot dá as boas-vindas, pede o aceite da política de privacidade, mostra o menu de setores e faz as perguntas de cada um: o modelo de interesse, o câmbio, o ano e a faixa de preço do seminovo, ou o serviço, a data e o horário da oficina. No fim, marca a conversa com uma etiqueta, entrega ao time certo e, fora do horário, avisa quando o atendimento volta.": "I built the customer service decision tree from scratch. The platforms aren't mine: the chat runs on Converx, a customer service platform derived from Chatwoot that connects WhatsApp to the CRM, with Typebot for the flows. The tree, the questions, the variables and the hand-off rules are my work. The bot greets the customer, asks them to accept the privacy policy, shows the department menu and asks each department's questions: the model of interest, the transmission, the year and the price range for used cars, or the service, the date and the time for the service shop. At the end, it tags the chat, hands it to the right team and, outside business hours, says when service resumes.", "A nota grande, com cor e a variação contra a semana anterior, passa a mensagem num relance. A visão geral vem primeiro, e o detalhe até o carro a carro só quando alguém pede.": "The big score, with color and the change from the previous week, gets the message across at a glance. The overview comes first, and the detail down to each car only when someone asks for it.", "Gestão por exceção: o dashboard destaca o que passou de 60 dias, em vez de listar o estoque inteiro. A visão geral vem primeiro, e a lista de placas abre com um duplo clique.": "Management by exception: the dashboard highlights what has gone past 60 days instead of listing the whole stock. The overview comes first, and the list of plates opens with a double click.", "A visão geral mostra num relance quantos carros estão na fila e quantos passaram de 30 dias, e a página de carros críticos mostra só as exceções. O relatório abre com a manchete da semana, antes dos gráficos.": "The overview shows at a glance how many cars are in the queue and how many have gone past 30 days, and the critical cars page shows only the exceptions. The report opens with the week's headline, before the charts.", "A conclusão primeiro: cada relatório abre com o que pede decisão, e o detalhe carro a carro fica no Excel.": "Bottom line up front: each report opens with what needs a decision, and the car-by-car detail stays in the Excel file.", "Aqui o princípio é o oposto do dashboard de relance: um relatório de auditoria minucioso, com cada valor conferido e cada exceção listada carro a carro.": "Here the principle is the opposite of the at-a-glance dashboard: a thorough audit report, with every value checked and every exception listed car by car.", "Trabalho com seminovos numa rede de concessionárias. Faço dashboards em Power BI, consultas em BigQuery e automações em Python. Aqui estão 14 projetos em ordem: do estoque de seminovos ao CRM e ao varejo, onde comecei.": "I work with used cars at a dealership network. I build Power BI dashboards, BigQuery queries and Python automations. Here are 14 projects in order: from the used-car stock to CRM and to retail, where I started.", "Dashboards de Power BI recriados com dados inventados. Cada um abre ao vivo na página do projeto.": "Power BI dashboards rebuilt with made-up data. Each one opens live on its project page.", "Primeiro o estoque de seminovos, que é o meu trabalho hoje. Depois o CRM, o varejo, onde fiz o primeiro dashboard, e os projetos pessoais. As próximas páginas seguem esta mesma ordem, um projeto por página.": "First the used-car stock, which is my work today. Then CRM, retail, where I made my first dashboard, and the personal projects. The next pages follow this same order, one project per page.", "Com o estoque de seminovos, um dashboard só não bastava. Montei uma cadeia nesta ordem: ver o estoque, conferir os números, decidir o que comprar e fazer a rotina rodar sozinha.": "With the used-car stock, one dashboard wasn't enough. I built a chain in this order: see the stock, check the numbers, decide what to buy and make the routine run itself.", "No CRM da rede, organizei o atendimento no WhatsApp, as ligações feitas por IA e a montagem dos eventos de vendas.": "In the network's CRM, I organized WhatsApp customer service, the AI-made calls and the setup of sales events.", "Numa rede de supermercados, fiz o meu primeiro dashboard em Power BI para ver quanto o encarte de ofertas vendia. Também automatizei a planilha que alimentava esse encarte e a busca das imagens dos produtos, e montava apresentações para a indústria e análises das compras dos clientes do clube.": "At a supermarket chain, I built my first Power BI dashboard to see how much the offers flyer sold. I also automated the spreadsheet behind that flyer and the search for product images, and put together presentations for suppliers and analyses of loyalty club customers' purchases.", "Projetos feitos fora do trabalho, com código aberto no GitHub.": "Projects made outside work, with open source code on GitHub.", "Faço dashboards, consultas e automações que mostram a uma rede de concessionárias o que comprar, o que segurar e o que vender no estoque de seminovos.": "I build dashboards, queries and automations that show a dealership network what to buy, what to hold and what to sell in its used-car stock.", "Telas": "Screens", "Seções": "Sections", "Arquivos": "Files", "Você está em": "You are at", "Etapas do caso": "Case steps", "Fotos da época": "Photos from that time", "Próximo projeto": "Next project", "Projeto anterior": "Previous project", "Contato no rodapé": "Contact in the footer", "Projetos deste caso": "Projects in this case", "Escolher o dashboard": "Choose the dashboard", "Foto de Guilherme Ferreira": "Photo of Guilherme Ferreira", "Escolher a posição do carrossel": "Choose the carousel position", "Outros projetos que passam sozinhos": "Other projects that rotate on their own", "A tela de fluxo automático do app": "The app's automatic flow screen", "Telas do dashboard da nota do estoque": "Screens of the stock score dashboard", "Um post de exemplo do robô de futebol": "A sample post from the football bot", "Abrir o dashboard da nota do estoque ao vivo": "Open the live stock score dashboard", "Eu segurando o robô da equipe na OBR em 2018": "Me holding the team's robot at the OBR in 2018", "Nota 10 de 10 na avaliação do módulo 3 do MBA": "A 10 out of 10 grade in the MBA module 3 assessment", "Tela Gráficos do app: gastos do mês por categoria": "The app's Charts screen: the month's spending by category", "O quadro de sinais por família, com dados inventados": "The signal board by family, with made-up data", "Tela Orçamentos do app: quanto sobra de cada limite do mês": "The app's Budgets screen: how much is left of each monthly limit", "Tela Metas do app: quanto falta para a reserva de emergência": "The app's Goals screen: how much is left to reach the emergency fund", "Telas do app de controle de gastos com os dados de exemplo dele": "Screens of the expense tracker app with its sample data", "A projeção da nota e o relatório de leitura, com dados inventados": "The score projection and the reading report, with made-up data", "Eu recebendo o certificado de destaque do mês em outubro de 2025": "Me receiving the employee of the month certificate in October 2025", "O dashboard da fila e uma página do relatório, com dados inventados": "The queue dashboard and a report page, with made-up data", "O dashboard do resultado do encarte, com lojas e valores inventados": "The flyer results dashboard, with made-up stores and values", "Slides da apresentação e da análise, com marcas e números inventados": "Slides of the presentation and the analysis, with made-up brands and numbers", "Telas do dashboard de envelhecimento do estoque, com dados inventados": "Screens of the stock aging dashboard, with made-up data", "O app da planilha de ofertas e o app das imagens, com dados de exemplo": "The offers spreadsheet app and the images app, with sample data", "Selfie com o técnico da equipe no nacional da FLL (Curitiba, 2018)": "Selfie with the team's coach at the FLL nationals (Curitiba, 2018)", "Certificado de conclusão do MBA em Business Intelligence, janeiro de 2026": "MBA in Business Intelligence completion certificate, January 2026", "Páginas dos relatórios de estoque, captação e lojas, com dados inventados": "Pages of the stock, sourcing and store reports, with made-up data", "Eu no notebook da equipe na etapa Bahia da OBR (Arena Fonte Nova, 2018)": "Me at the team's laptop in the Bahia stage of the OBR (Arena Fonte Nova, 2018)", "A simulação da conversa do chatbot ao lado do mapa do fluxo, com dados inventados": "The chatbot conversation simulation next to the flow map, with made-up data", "Tela Cartões do app: limite, valor em aberto e datas de fechamento de cada cartão": "The app's Cards screen: limit, open balance and closing dates of each card", "Certificado de destaque do mês na categoria Atendimento e Suporte, setembro de 2025": "Employee of the month certificate in the Service and Support category, September 2025", "Tela Terceiros do app: quanto outras pessoas devem das compras feitas nos meus cartões": "The app's Others screen: how much other people owe for purchases made on my cards", "Tela Principal do app: quanto gastei no mês, o total com terceiros e as próximas faturas": "The app's Home screen: how much I spent this month, the total for others and the upcoming statements", "A simulação da ligação ao lado do painel do evento e do mapa das etapas, com dados inventados": "The call simulation next to the event panel and the steps map, with made-up data", "Tela em tamanho real": "Full-size screen", "Voltar ao tamanho original": "Back to original size", "Voltar ao tamanho da tela": "Back to screen size", "Diminuir o zoom": "Zoom out", "Aumentar o zoom": "Zoom in", "Página anterior": "Previous page", "Próxima página": "Next page", "Fotos da linha do tempo": "Timeline photos", "Foto anterior": "Previous photo", "Próxima foto": "Next photo", "Baixar PDF": "Download PDF", "Baixar": "Download", "Fechar": "Close", "Em foco": "In focus", "Relatório": "Report", "Role para ver tudo. Dados fictícios.": "Scroll to see everything. Fictional data.", "Roda do mouse, pinça ou duplo clique para ampliar. Arraste para mover.": "Mouse wheel, pinch or double-click to zoom. Drag to move.", "Estoque e Giro": "Stock and Turnover", "Captação e Avaliação": "Sourcing and Appraisal", "Comparativo de Lojas": "Store Comparison", "Análise de afinidade de compras": "Purchase affinity analysis", "Apresentação do clube de vantagens": "Loyalty club presentation", "A pergunta vira uma consulta no BigQuery sobre a posição de ontem do estoque: quantos carros cada praça tem e quantos passaram de 60 dias.": "The question becomes a BigQuery query on yesterday's stock position: how many cars each market has and how many have passed 60 days.", "Antes de qualquer gráfico, o resultado é conferido com a fonte. Se algum teste falha, o relatório não sai.": "Before any chart, the result is checked against the source. If any test fails, the report doesn't go out.", "O resultado vira uma tabela que qualquer gestor lê, ordenada de quem está pior para quem está melhor.": "The result becomes a table any manager can read, sorted from worst to best.", "O gráfico destaca só o que passa do limite. Mova o limite e veja quais praças entram no alerta.": "The chart highlights only what goes over the limit. Move the limit and see which markets trigger the alert.", "Na segunda de manhã, cada gestor recebe só a parte dele, com o número que importa na primeira linha. Clique nos anexos para abrir.": "On Monday morning, each manager gets only their own part, with the number that matters in the first line. Click the attachments to open them.", "Idioma do site": "Site language", "Sequência do portfólio": "Portfolio sequence", "Principais projetos que passam sozinhos": "Main projects that rotate on their own", "A árvore de conversa e decisão": "The conversation and decision tree", "Exemplo genérico, com textos e nomes inventados. A árvore real tem mais blocos.": "A generic example, with made-up texts and names. The real tree has more blocks.", "Cada caixa é um grupo do fluxo, como no editor do Typebot. As etiquetas dizem o tipo de cada bloco: mensagem, botões, pergunta, condição, variável, código ou transferência.": "Each box is a group in the flow, as in the Typebot editor. The tags say what kind of block each one is: message, buttons, question, condition, variable, code or handoff.", "Exemplo da árvore de conversa e decisão do chatbot": "Example of the chatbot's conversation and decision tree", "Gatilho": "Trigger", "Mensagem recebida no WhatsApp": "Message received on WhatsApp", "Condição": "Condition", "A primeira mensagem veio de um anúncio?": "Did the first message come from an ad?", "Veio de anúncio": "Came from an ad", "Anúncio": "Ad", "Variável": "Variable", "origem = anúncio": "source = ad", "Contém \"zero km\" → Novos": "Contains \"brand new\" → New cars", "Contém \"seminovo\" → Seminovos": "Contains \"used\" → Used cars", "Contém \"revisão\" → Serviços": "Contains \"service\" → Service", "Pula o menu e segue direto para o setor": "Skips the menu and goes straight to the department", "Direto no WhatsApp": "Straight on WhatsApp", "Boas-vindas": "Welcome", "Mensagem": "Message", "Olá! Sou a assistente virtual da Concessionária Modelo.": "Hi! I'm the virtual assistant of Sample Dealership.", "Botões": "Buttons", "Aceito a política de privacidade": "I accept the privacy policy", "Menu de setores": "Department menu", "1 Novos · 2 Seminovos · 3 Venda direta · 4 Serviços · 5 Consórcio · 6 Peças": "1 New cars · 2 Used cars · 3 Fleet sales · 4 Service · 5 Consortium · 6 Parts", "Opção inválida → reenvia o menu com uma dica": "Invalid option → sends the menu again with a hint", "Novos": "New cars", "Pergunta": "Question", "Qual modelo você procura?": "Which model are you looking for?", "Etiqueta": "Tag", "novos": "new cars", "Seminovos": "Used cars", "Câmbio manual ou automático?": "Manual or automatic transmission?", "A partir de qual ano?": "From which year?", "Qual faixa de preço?": "What price range?", "seminovos": "used cars", "Venda direta": "Fleet sales", "A compra é para empresa ou produtor rural?": "Is the purchase for a company or a farmer?", "venda direta": "fleet sales", "Serviços": "Service", "Qual serviço? Revisão, pneus ou funilaria": "Which service? Maintenance, tires or bodywork", "Qual dia e horário você prefere?": "Which day and time do you prefer?", "serviços": "service", "Consórcio": "Consortium", "Envia o contato do setor de consórcio": "Sends the consortium team's contact", "A conversa termina aqui": "The conversation ends here", "Peças": "Parts", "Envia o contato do balcão de peças": "Sends the parts counter's contact", "Os setores 1 a 4 seguem para": "Departments 1 to 4 go on to", "Horário de atendimento": "Business hours", "Código": "Code", "Calcula o dia da semana e a hora no fuso de Brasília": "Works out the weekday and the time in Brasília time", "Seg. a sex. 9h às 18h · sáb. 9h às 13h": "Mon to Fri 9am to 6pm · Sat 9am to 1pm", "Dentro do horário": "During business hours", "Transferência": "Handoff", "Entrega ao time do setor no CRM, com as variáveis preenchidas": "Hands the chat to the department's team in the CRM, with the variables filled in", "Fora do horário": "Outside business hours", "Aviso de horário": "Hours notice", "Avisa quando o atendimento volta": "Says when the team is back", "Deixa a conversa aberta para o time ver ao chegar": "Leaves the chat open for the team to see when they arrive", "Se o cliente parar de responder": "If the customer stops replying", "Até 3 lembretes, depois encerra por inatividade": "Up to 3 reminders, then closes for inactivity", "Início do fluxo": "Flow start", "Pneus": "Tires", "Senão": "Else", "Aceito": "I accept", "Lógica": "Logic", "Manual": "Manual", "Empresa": "Company", "Revisão": "Service", "Funilaria": "Body shop", "Modo foco": "Focus mode", "igual a 1": "equal to 1", "igual a 2": "equal to 2", "igual a 3": "equal to 3", "igual a 4": "equal to 4", "igual a 5": "equal to 5", "igual a 6": "equal to 6", "Automático": "Automatic", "Integração": "Integration", "Encerramento": "Closing", "é verdadeiro": "is true", "Ajustar à tela": "Fit to screen", "Opção inválida": "Invalid option", "Produtor rural": "Farmer", "Tipos de bloco": "Block types", "Contém \"revisão\"": "Contains \"revisão\"", "Contém \"zero km\"": "Contains \"zero km\"", "Contém \"seminovo\"": "Contains \"seminovo\"", "Sair do modo foco": "Exit focus mode", "igual a 3 ou mais": "equal to 3 or more", "Origem da conversa": "Conversation source", "veio de um anúncio": "came from an ad", "Digite sua resposta…": "Type your answer…", "Esc fecha o modo foco.": "Esc closes focus mode.", "Qual dia você prefere?": "Which day do you prefer?", "Número entre 2010 e 2027": "Number between 2010 and 2027", "Salva a primeira mensagem em": "Saves the first message in", "Volta para o Menu de setores": "Goes back to the Department menu", "Espera 10 minutos sem resposta": "Waits 10 minutes with no reply", "menor que 3: manda um lembrete e espera de novo": "less than 3: sends a reminder and waits again", "Com qual setor você quer falar? Digite o número.": "Which department do you want to talk to? Type the number.", "Envia o lead ao CRM com as variáveis preenchidas": "Sends the lead to the CRM with the variables filled in", "Pronto! Já passei a conversa para o time do setor.": "Done! I've passed the conversation to the department team.", "Não entendi. Digite só o número do setor, de 1 a 6.": "I didn't get that. Type just the department number, from 1 to 6.", "Deixa a conversa aberta no CRM para o time ver ao chegar": "Leaves the conversation open in the CRM for the team to see when they arrive", "Se vier fora da faixa: \"Digite um ano entre 2010 e 2027\"": "If it's out of range: \"Type a year between 2010 and 2027\"", "Envia o contato do balcão de peças. A conversa termina aqui.": "Sends the contact of the parts counter. The conversation ends here.", "Envia o contato do setor de consórcio. A conversa termina aqui.": "Sends the contact of the consortium team. The conversation ends here.", "Agora estamos fora do horário. Seg. a sex. 9h às 18h, sáb. 9h às 13h.": "We're closed right now. Mon to Fri 9am to 6pm, Sat 9am to 1pm.", "Para seguir, preciso que você aceite a nossa política de privacidade.": "To continue, I need you to accept our privacy policy.", "Canvas do fluxo do chatbot. Arraste para mover e use mais e menos para o zoom.": "Chatbot flow canvas. Drag to move and use plus and minus to zoom.", "Como você não respondeu, vou encerrar por aqui. É só mandar um oi para voltar.": "Since you didn't reply, I'll close the chat here. Just say hi to come back.", "Exemplo genérico, com textos e nomes inventados. O fluxo real tem mais blocos.": "A generic example, with made-up texts and names. The real flow has more blocks.", "No modo foco, arraste para mover e use a roda do mouse ou o gesto de pinça para o zoom.": "In focus mode, drag to move and use the mouse wheel or a pinch to zoom.", "O fluxo é montado no editor do Typebot. Cada cartão é um grupo, cada linha dentro dele é um bloco, e as setas mostram para onde a conversa segue. As setas tracejadas são os laços que voltam a um ponto anterior.": "The flow is built in the Typebot editor. Each card is a group, each row inside it is a block, and the arrows show where the conversation goes next. The dashed arrows are the loops that go back to an earlier point.", "Além do valor de hoje, a projeção mostra onde ele chega no ritmo atual.": "Beyond today's value, the projection shows where it lands at the current pace.", "Dashboards": "Dashboards", "Auditorias": "Audits", "Apps": "Apps", "Relatórios": "Reports", "Automações": "Automations", "Chatbots e IA": "Chatbots and AI", "Onde começou": "Where it started", "Foi na robótica que comecei a resolver problemas em equipe. Na FIRST LEGO League, passamos pela regional Bahia e chegamos ao nacional em Curitiba, em 2018. No mesmo ano competimos na OBR, na Arena Fonte Nova.": "Robotics is where I started solving problems as a team. In the FIRST LEGO League, we went through the Bahia regional and made it to the national championship in Curitiba, in 2018. That same year we competed in the OBR, at the Arena Fonte Nova.", "Juntar dados de fontes diferentes": "Bringing together data from different sources", "Duas graduações e um emprego": "Two degrees and a job", "Cursei engenharia junto com a UFBA e concluí as duas em 2025, enquanto já trabalhava na Heineken.": "I studied engineering alongside UFBA and finished both degrees in 2025, while already working at Heineken.", "Os dados encontram a operação": "Data meets operations", "No primeiro emprego saí da teoria para a operação: acompanhei entregas em tempo real e montei as rotinas de ETL dos relatórios de logística em Power BI. Foi ali que o Power BI entrou na minha rotina.": "In my first job I went from theory to operations: I tracked deliveries in real time and built the ETL routines for the logistics reports in Power BI. That's when Power BI became part of my routine.", "Do relatório à automação": "From report to automation", "No varejo, os dados passaram a falar do cliente: dashboards para as lojas, segmentação RFM e cross-sell em Python. Automatizei o encarte semanal, que deixou de ser feito à mão, e fui destaque do mês em setembro de 2025.": "In retail, data started to speak about the customer: dashboards for the stores, RFM segmentation and cross-sell in Python. I automated the weekly offers flyer, which stopped being made by hand, and was employee of the month in September 2025.", "Método para o que eu já fazia": "Method for what I was already doing", "Enquanto montava dashboards no varejo, fiz o MBA para dar método a esse trabalho: modelagem de dados, dashboards e indicadores, com Power BI e SQL. Concluí em janeiro de 2026.": "While building dashboards in retail, I did the MBA to bring method to that work: data modeling, dashboards and KPIs, with Power BI and SQL. I finished it in January 2026.", "O caminho do cliente de ponta a ponta": "The customer's path from end to end", "Levei o CRM para as concessionárias e cuidei do caminho do lead: a árvore do chatbot no WhatsApp (montada do zero no Converx e no Typebot), os prompts da IA de ligação e a qualidade dos dados. Para medir tudo, dashboards de taxa de contato, SLA e conversão.": "I brought CRM to the dealerships and took care of the lead's path: the WhatsApp chatbot tree (built from scratch in Converx and Typebot), the prompts for the AI phone calls and data quality. To measure it all, dashboards of contact rate, SLA and conversion.", "Onde tudo se junta": "Where it all comes together", "Fui promovido do CRM para o planejamento comercial no mesmo grupo. Hoje junto o que aprendi em cada etapa num problema só, o estoque de seminovos: a nota do estoque, a esteira de entrada, os relatórios automáticos e o app de compra. E os carros, que sempre foram um interesse, viraram trabalho.": "I was promoted from CRM to commercial planning within the same group. Today I bring what I learned at each stage into a single problem, used-car stock: the stock score, the intake pipeline, the automated reports and the buying app. And cars, which were always an interest, became my work.", "Do robô do colégio ao estoque de seminovos: cada etapa me deu uma ferramenta que usei na seguinte. Role e veja no mapa as habilidades de cada uma.": "From the school robot to used-car stock: each stage gave me a tool I used in the next one. Scroll and see the skills of each one on the map.", "Na UFBA fiz o bacharelado interdisciplinar em Ciência e Tecnologia, concluído em 2025. Na iniciação científica (2022 a 2024), montei um grafo de conhecimento que integrava bases de educação, com Java, SQL, Python e SPARQL. Juntar fontes diferentes numa estrutura só é o que faço até hoje.": "At UFBA I did the interdisciplinary bachelor's degree in Science and Technology, completed in 2025. In undergraduate research (2022 to 2024), I built a knowledge graph that integrated education databases, with Java, SQL, Python and SPARQL. Bringing different sources into a single structure is what I still do today.", "Assistente de CRM": "CRM Assistant", "Varejo · Assistente de CRM": "Retail · CRM Assistant", "Toco guitarra, violão, cavaquinho, piano e teclado: um instrumento diferente para cada estilo.": "I play electric guitar, acoustic guitar, cavaquinho, piano and keyboard: a different instrument for each style.", "Feito em Salvador, misturando carnaval, Beatles, pagode e muito dendê.": "Made in Salvador, Brazil, mixing carnival, the Beatles, pagode and plenty of dendê.", "Analista de Dados. Power BI, BigQuery e Python para decisões de negócio.": "Data Analyst. Power BI, BigQuery and Python for business decisions.", "Como cheguei aqui e como eu trabalho.": "How I got here and how I work.", "Sou de Salvador, bacharel em Ciência e Tecnologia pela UFBA, e trabalho com dados desde 2024. Passei por logística, varejo e CRM até chegar ao estoque de seminovos. Em cada lugar fiz a mesma coisa: peguei a pergunta de quem decide e levei até a resposta, conferida e entregue.": "I'm from Salvador, Brazil, with a bachelor's degree in Science and Technology from UFBA, and I've worked with data since 2024. I went through logistics, retail and CRM before reaching used-car stock. In each place I did the same thing: I took the question from whoever decides and carried it to the answer, checked and delivered.", "Desenho o dashboard no Figma antes de montar no Power BI.": "I design the dashboard in Figma before building it in Power BI.", "Trabalho com dados e planejamento comercial e posso agregar ao seu time as soluções que entrego hoje, trazendo a resposta que a gestão precisa.": "I work with data and commercial planning, and I can bring to your team the solutions I deliver today, giving management the answers it needs.", "Abrir menu": "Open menu", "Fechar menu": "Close menu", "Os pilares das minhas entregas": "The pillars of my work", "Os pilares que sigo em todo dashboard, relatório e automação.": "The pillars I follow in every dashboard, report and automation.", "A mensagem num relance": "The message at a glance", "Poucos números grandes, cor com significado e um indicador com meta e comparação que resume tudo.": "A few big numbers, color that means something and one indicator, with a target and a comparison, that sums it all up.", "Do resumo ao detalhe": "From summary to detail", "Estratégico para quem decide, analítico e operacional no detalhe, com cenários e simulações quando o assunto pede.": "Strategic for decision makers, analytical and operational in the detail, with scenarios and simulations when the subject calls for it.", "Habilidades e conhecimentos": "Skills and knowledge", "35h+/mês": "35h+/month", "de trabalho manual eliminadas com automação, com até 80% menos tempo em cada processo": "of manual work cut with automation, up to 80% less time per process", "conversas por mês atendidas e encaminhadas pelo chatbot que montei": "conversations a month handled and routed by the chatbot I built", "Com grandes bases de dados vêm grandes responsabilidades. Por isso, os números internos dos relatórios e dashboards são inventados.": "With great databases comes great responsibility. That's why the numbers inside the reports and dashboards are made up.", "~2.000": "~2,000", "Promoção interna": "Internal promotion", "Power Query (M)": "Power Query (M)", "Aberto a oportunidades": "Open to opportunities", "Em dados, BI, CRM e planejamento comercial, onde o número muda a decisão.": "In data, BI, CRM and commercial planning, where the numbers change the decision.", "Salvador e Região Metropolitana (Camaçari, Simões Filho e Lauro de Freitas) ou remoto.": "Salvador and the Metropolitan Region (Camaçari, Simões Filho and Lauro de Freitas), or remote.", "Você está aqui": "You are here"};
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
    [/^(.+) - Guilherme Ferreira$/, (m) => (D[m[1]] || m[1]) + ' - Guilherme Ferreira'],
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
        document.title = document.title.replace(/^(.+) - Guilherme Ferreira$/, (_, n) => {
          const pt = Object.keys(D).find((k) => D[k] === n);
          return (pt || n) + ' - Guilherme Ferreira';
        });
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
