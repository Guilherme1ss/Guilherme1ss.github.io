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
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', drawGraph);
  document.addEventListener('tema', drawGraph);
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
