/* Motor das réplicas: desenha as páginas exportadas do relatório e recalcula cada visual
   sobre a base fictícia, com filtros, filtro cruzado, drill, tooltips e tour automático. */
const PBIX = (() => {
  const PT = 96 / 72,
    NS = 'http://www.w3.org/2000/svg';
  const { nf } = PBIM;
  const esc = (s) =>
    String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const isNum = (v) => typeof v === 'number' && isFinite(v);
  const PAL = ['#4A90E2', '#1C1C1C', '#12A46B', '#D4A21A', '#D9434E', '#8E6FD8', '#6E737A'];
  const OPS = [(a, b) => a === b, (a, b) => a > b, (a, b) => a >= b, (a, b) => a < b, (a, b) => a <= b];
  const RANK = { 'Rank impacto': 1, 'Rank Placa': -1 };
  const ALIAS = { diretor: 'diretoria', diretoria: 'diretor' };

  /* ---------- formatos ---------- */
  const kind = (n) => {
    if (/^%|% |%\)|^Limite 60|pct_|share_|margem_pct|aderencia|^Giro 7|^giro$/.test(n)) return 'pct';
    if (
      /R\$|^valor$|^margem$|^Custo|Lucro|Valor do carro|Custo Total$/.test(n) &&
      !/texto|\(texto\)|\(mi\)/i.test(n)
    )
      return 'cur';
    if (
      /Índice|Nota|^indice$|^liquidez$|^capital$|^mercado$|^rentabilidade$|Impacto|Dias Médios|Mediana|Aging médio|aging_medio|Dias para Girar|Δ Índice$/.test(
        n
      )
    )
      return 'd1';
    return 'int';
  };
  function fmt(name, v, o = {}) {
    if (v == null || v === '') return '';
    if (typeof v === 'string') return v;
    if (typeof v === 'object') return '';
    if (!isNum(v)) return String(v);
    const k = kind(name),
      du = o.du,
      pr = o.pr;
    if (k === 'pct') return nf(v * 100, pr ?? 1) + '%';
    let x = v,
      suf = '';
    const unit = du > 1 ? du : o.auto && Math.abs(v) >= 1e6 && k === 'cur' ? 1e6 : 1;
    if (unit >= 1e9) {
      x = v / 1e9;
      suf = ' bi';
    } else if (unit >= 1e6) {
      x = v / 1e6;
      suf = ' Mi';
    } else if (unit >= 1e3) {
      x = v / 1e3;
      suf = ' mil';
    }
    const d = pr ?? (unit > 1 ? (k === 'cur' ? 1 : 1) : k === 'd1' ? 1 : 0);
    return (k === 'cur' ? 'R$ ' : '') + nf(x, d) + suf;
  }
  const fmt0 = fmt;
  fmt = (name, v, o) => {
    const r = fmt0(name, v, o);
    return typeof r === 'string' ? r.replace(/^-(R\$ )?(0(,0+)?)(%| Mi| mil| bi)?$/, '$1$2$4') : r;
  };
  const colFmt = (f, v) => (f === 'data' && isNum(v) ? PBI.ddmmyyyy(v) : fmt(f, v));

  /* ---------- CSS ---------- */
  const CSS = `
.pbx{position:relative;font-family:"Segoe UI",system-ui,-apple-system,sans-serif}
.pbx-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:0 0 10px}
.pbx-tab{font:500 13px/1 Inter,system-ui,sans-serif;border:1px solid #D0D3D8;background:#fff;color:#3A3F45;border-radius:999px;padding:7px 12px;cursor:pointer}
.pbx-tab[aria-current=page]{background:#1C1C1C;color:#fff;border-color:#1C1C1C}
.pbx-tab.ghost{border-style:dashed}
.pbx-sp{flex:1}
.pbx-tab.zm{border-color:#121212;font-weight:600}
@media(max-width:640px){.pbx-tab.zm{order:-1}.pbx-bar{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}.pbx-tab{flex:0 0 auto;white-space:nowrap}.pbx-sp{flex:0 0 4px}}
.pbx-live{font:500 12px/1 Inter,system-ui,sans-serif;color:#6E737A;display:flex;align-items:center;gap:6px}
.pbx-live i{width:8px;height:8px;border-radius:50%;background:#12A46B;display:inline-block;animation:pbxp 1.4s infinite}
@keyframes pbxp{50%{opacity:.25}}
.pbx-wrap.zoomed{overflow-x:auto;-webkit-overflow-scrolling:touch}
.pbx-wrap{position:relative;overflow:hidden;overscroll-behavior-x:contain;border-radius:10px;box-shadow:0 1px 3px rgba(0,0,0,.08),0 8px 30px rgba(0,0,0,.06)}
.pbx-cv{position:absolute;left:0;top:0;transform-origin:0 0}
.pbx .pbi{position:relative;font-family:"Segoe UI",system-ui,sans-serif;color:#252423;line-height:1.25;overflow:hidden;letter-spacing:0;font-size:12px;text-align:left}
.pbx .pbi .v{position:absolute;overflow:hidden;box-sizing:border-box}
.pbx .pbi .ttl{position:absolute;left:0;right:0;top:0;padding:0 8px;display:flex;align-items:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pbx .pbi .tb p{margin:0}
.pbx .pbi .btn{all:initial;box-sizing:border-box;position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-align:center;font-family:"Segoe UI",system-ui,sans-serif;line-height:1.15;white-space:nowrap;overflow:hidden;padding:0 4px}
.pbx .pbi .btn:hover{background:inherit}
.pbx .pb-nav{cursor:pointer}
.pbx .pb-nav:hover{filter:brightness(.97);outline:2px solid rgba(74,144,226,.35);outline-offset:-2px}
.pbx .pb-logo{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#9AA0A6;font-size:11px;letter-spacing:.08em;text-transform:uppercase}
.pbx .pb-dv{overflow:hidden}
.pbx .pc{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;padding:0 4px;box-sizing:border-box}
.pbx .pc .val{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pbx .pc .val.w{white-space:normal}
.pbx .pc .lab{color:#6E737A;font-size:11px;margin-top:2px}
.pbx .ptw{position:absolute;inset:0;overflow:auto;scrollbar-width:thin}
.pbx table.pt{border-collapse:collapse;width:100%;table-layout:fixed}
.pbx table.pt th{position:sticky;top:0;z-index:1;font-weight:600;padding:4px 6px;cursor:pointer;user-select:none;vertical-align:bottom}
.pbx table.pt td{padding:3px 6px;vertical-align:middle;overflow:hidden;text-overflow:ellipsis}
.pbx table.pt td.n,.pbx table.pt th.n{text-align:right}
.pbx table.pt tr.r{cursor:pointer}
.pbx table.pt tr.r:hover td{box-shadow:inset 0 0 0 999px rgba(74,144,226,.08)}
.pbx table.pt tr.sel td{box-shadow:inset 0 0 0 999px rgba(74,144,226,.16)}
.pbx table.pt tr.dim td{opacity:.45}
.pbx table.pt tr.tot td{font-weight:700;border-top:1px solid #8C8C8C}
.pbx .sl{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;gap:6px;padding:0 8px;cursor:pointer;border:1px solid #D0D3D8;border-radius:4px;background:#fff;box-sizing:border-box}
.pbx .sl span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pbx .sl.on{border-color:#4A90E2;box-shadow:0 0 0 1px #4A90E2}
.pbx .sl input{border:0;outline:0;width:100%;font:inherit;background:transparent}
.pbx-pop{position:absolute;z-index:30;background:#fff;border:1px solid #D0D3D8;border-radius:6px;box-shadow:0 8px 24px rgba(0,0,0,.14);font:13px/1.3 "Segoe UI",system-ui,sans-serif;color:#252423;width:240px;max-height:320px;display:flex;flex-direction:column}
.pbx-pop input[type=search]{margin:8px;padding:6px 8px;border:1px solid #D0D3D8;border-radius:4px;font:inherit}
.pbx-pop ul{list-style:none;margin:0;padding:0 0 6px;overflow:auto}
.pbx-pop li{display:flex;gap:8px;align-items:center;padding:5px 10px;cursor:pointer}
.pbx-pop li:hover{background:#F0F1F3}
.pbx-pop li b{width:14px;height:14px;border:1.5px solid #8C8C8C;border-radius:3px;flex:none;display:grid;place-items:center;font-size:10px;color:#fff}
.pbx-pop li.on b{background:#1C1C1C;border-color:#1C1C1C}
.pbx-tip{position:absolute;z-index:40;pointer-events:none;background:#fff;border:1px solid #D0D3D8;border-radius:6px;box-shadow:0 6px 20px rgba(0,0,0,.14);padding:8px 10px;font:12px/1.4 "Segoe UI",system-ui,sans-serif;color:#252423;max-width:280px;display:none}
.pbx-tip h6{margin:0 0 4px;font-size:12px;font-weight:700}
.pbx-tip div{display:flex;justify-content:space-between;gap:16px}
.pbx-tip div span:first-child{color:#6E737A}
.pbx-tip em{display:block;margin-top:6px;color:#4A90E2;font-style:normal;font-size:11px}
.pbx svg .mk{cursor:pointer;transition:opacity .25s}
.pbx svg .mk.dim{opacity:.3}
.pbx svg text{font-family:"Segoe UI",system-ui,sans-serif}
.pbx svg .gr{transition:transform .5s cubic-bezier(.2,.7,.2,1)}
.pbx-ov{position:absolute;inset:0;z-index:35;background:rgba(20,20,20,.45);display:flex;align-items:center;justify-content:center}
.pbx-ov>div{background:#fff;border-radius:10px;max-width:560px;padding:22px 26px;font:14px/1.55 Inter,system-ui,sans-serif;color:#1C1C1C;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.pbx-ov h4{margin:0 0 8px;font-size:17px}
.pbx-ov button{margin-top:12px}
.pbx-ring{position:absolute;z-index:20;pointer-events:none;border:2px solid #4A90E2;border-radius:8px;box-shadow:0 0 0 4px rgba(74,144,226,.18);transition:all .45s cubic-bezier(.2,.7,.2,1);opacity:0}
.pbx-cur{position:absolute;left:0;top:0;width:22px;height:22px;margin:-3px 0 0 -4px;z-index:45;pointer-events:none;opacity:0;transition:transform .65s cubic-bezier(.35,.7,.2,1),opacity .3s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}
.pbx-cur svg{width:22px;height:22px;display:block}
.pbx-cur::before{content:"";position:absolute;left:-10px;top:-10px;width:28px;height:28px;border-radius:50%;background:rgba(74,144,226,.35);transform:scale(0);opacity:0}
.pbx-cur.tap::before{animation:pbxtap .55s ease-out}
@keyframes pbxtap{0%{transform:scale(.3);opacity:1}100%{transform:scale(1.4);opacity:0}}
.pbx-flash{animation:pbxf .6s ease-out}
@keyframes pbxf{from{opacity:.35}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.pbx *{animation:none!important;transition:none!important}}
`;
  let cssOn = false;
  const addCss = (doc) => {
    if (cssOn) return;
    cssOn = true;
    const s = doc.createElement('style');
    s.textContent = CSS;
    doc.head.appendChild(s);
  };

  /* ---------- relatório ---------- */
  function Report(root, key, spec, opts = {}) {
    const doc = root.ownerDocument,
      win = doc.defaultView || {};
    addCss(doc);
    const lib = PBIM[key];
    const pages = spec.pages,
      byId = Object.fromEntries(pages.map((p) => [p.id, p]));
    const S = { page: null, sel: {}, xf: null, drill: {}, hist: [], tour: null, search: '' };
    const famObj = key === 'saude' ? PBI.saude.fam : null;

    root.classList.add('pbx');
    root.innerHTML = `<div class="pbx-bar"></div><div class="pbx-wrap"><div class="pbx-cv"></div><div class="pbx-ring"></div><div class="pbx-tip"></div></div><div class="pbx-cur" aria-hidden="true"><svg viewBox="0 0 22 22"><path d="M4 2.5l13.5 9-6.2 1.1-3.6 5.9z" fill="#1C1C1C" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg></div>`;
    const bar = root.querySelector('.pbx-bar'),
      wrap = root.querySelector('.pbx-wrap'),
      cv = root.querySelector('.pbx-cv'),
      tip = root.querySelector('.pbx-tip'),
      ring = root.querySelector('.pbx-ring'),
      cur = root.querySelector('.pbx-cur');
    const curTo = (node) => {
      if (!node || !node.getBoundingClientRect) return;
      const a = node.getBoundingClientRect(),
        b = root.getBoundingClientRect();
      if (!a.width && !a.height) return;
      cur.style.opacity = 1;
      cur.style.transform = `translate(${(a.left - b.left + Math.min(a.width / 2, 40)).toFixed(1)}px,${(a.top - b.top + a.height / 2).toFixed(1)}px)`;
    };
    const tap = () => {
      cur.classList.remove('tap');
      void cur.offsetWidth;
      cur.classList.add('tap');
    };

    /* valor de um campo numa linha */
    function getv(r, f) {
      let v = r[f];
      if (v === undefined && ALIAS[f]) v = r[ALIAS[f]];
      if (v === undefined && famObj && r.familia && famObj[r.familia]) v = famObj[r.familia][f];
      return v;
    }
    const activeFilters = (skip) => {
      const out = [];
      for (const [f, set] of Object.entries(S.sel)) if (f !== skip && set && set.size) out.push({ f, set });
      const pg = byId[S.page];
      if (pg && pg.hidden)
        for (const [f, v] of Object.entries(S.drill))
          if (f !== skip) out.push({ f, set: new Set([String(v)]) });
      return out;
    };
    const rowPass = (fl) => (r) => {
      for (const x of fl) {
        const v = getv(r, x.f);
        if (v !== undefined && !x.set.has(String(v))) return false;
      }
      if (S.search && r.Busca !== undefined && !r.Busca.includes(S.search)) return false;
      return true;
    };
    const objPass = (fl, o) => fl.every((x) => o[x.f] === undefined || x.set.has(String(o[x.f])));
    const IDX = {};
    const index = (k, f) => {
      const key2 = k + '|' + f;
      if (!IDX[key2]) {
        const m = new Map();
        for (const r of lib.facts[k] || []) {
          const id = r[f];
          if (id === undefined) continue;
          if (!m.has(id)) m.set(id, []);
          m.get(id).push(r);
        }
        IDX[key2] = m;
      }
      return IDX[key2];
    };
    function ctx(pred, p, mem, up, rec, uf) {
      const cache = {};
      const src = (k) =>
        uf && rec && (lib.facts[k] || [])[0] && lib.facts[k][0][uf] !== undefined
          ? index(k, uf).get(rec[uf]) || []
          : lib.facts[k] || [];
      return {
        f: pred,
        p: p || {},
        mem,
        up,
        rec,
        G: up && up.G,
        Q: (k) => cache[k] || (cache[k] = src(k).filter(pred)),
      };
    }
    function meas(ent, c) {
      const fn = lib.M[ent.f];
      try {
        if (fn) {
          const v = fn(c);
          return v === false ? null : v;
        }
        /* coluna agregada (Soma de ...) */
        const vals = [];
        for (const k of Object.keys(lib.facts))
          for (const r of c.Q(k)) {
            const v = getv(r, ent.f);
            if (isNum(v)) vals.push([r.familia, v]);
          }
        if (!vals.length) return null;
        if (famObj && famObj[vals[0][0]] && famObj[vals[0][0]][ent.f] !== undefined) {
          const seen = {};
          for (const [fa, v] of vals) seen[fa] = v;
          return Object.values(seen).reduce((s, x) => s + x, 0);
        }
        return vals.reduce((s, x) => s + x[1], 0);
      } catch (e) {
        return null;
      }
    }
    function colorOf(m, c, v, x) {
      const fn = lib.C[m];
      try {
        return fn ? fn(c, v, x || {}) : null;
      } catch (e) {
        return null;
      }
    }
    const lv = (o, c) => (o && typeof o === 'object' && o.m ? colorOf(o.m, c) : o);

    /* membros de um campo de agrupamento */
    function members(ent, base, fl) {
      const k = ent.e + '.' + ent.f,
        gen = lib.vdims[k];
      let out;
      if (gen) out = gen(base).filter((m) => !m.obj || objPass(fl, m.obj));
      else {
        const seen = new Map();
        for (const fk of Object.keys(lib.facts))
          for (const r of base.Q(fk)) {
            const v = getv(r, ent.f);
            if (v !== undefined && v !== null && v !== '' && !seen.has(String(v))) seen.set(String(v), v);
          }
        out = [...seen.values()].map((v) => ({ k: v, lab: colFmt(ent.f, v), v }));
      }
      const ord = lib.order[ent.f];
      if (ord && !gen) out.sort((a, b) => ord.indexOf(String(a.k)) - ord.indexOf(String(b.k)));
      else if (!gen)
        out.sort((a, b) =>
          isNum(a.k) && isNum(b.k) ? a.k - b.k : String(a.lab).localeCompare(String(b.lab), 'pt-BR')
        );
      return out;
    }
    const memPred = (ent, m) => {
      if (m.sel) return m.sel;
      if (m.p) return null;
      const s = String(m.k),
        f = ent.f;
      return (r) => {
        const v = getv(r, f);
        return v === undefined || String(v) === s;
      };
    };
    const and = (a, b) => (!b ? a : (r) => a(r) && b(r));

    /* contexto base de um visual: filtros da página, do visual e do filtro cruzado */
    function baseCtx(v, extra) {
      const fl = activeFilters();
      let pred = rowPass(fl);
      for (const x of v.flt || [])
        if (x.k === 'in') {
          const set = new Set(x.v.map(String));
          pred = and(pred, (r) => {
            const q = getv(r, x.f);
            return q === undefined || set.has(String(q));
          });
        }
      if (S.xf && S.xf.vi !== v.i && S.xf.f) {
        const xf = S.xf;
        pred = and(pred, (r) => {
          const q = getv(r, xf.f);
          return q === undefined || String(q) === xf.k;
        });
      }
      if (extra) pred = and(pred, extra);
      const c = ctx(pred, S.xf && S.xf.vi !== v.i && S.xf.p ? S.xf.p : null);
      c.G = ctx(rowPass(fl));
      return { c, fl };
    }
    /* grupos de um visual para um campo */
    function groups(v, ent, b, opt = {}) {
      let ms = members(ent, b.c, b.fl);
      const res = ms.map((m) => {
        const mp = memPred(ent, m);
        const pred = and(b.c.f, mp);
        const c = ctx(pred, { ...b.c.p, ...(m.p || {}) }, m, b.c);
        return { m, c, k: String(m.k), lab: m.lab };
      });
      return res;
    }
    function applyMeasureFilters(v, gs) {
      for (const x of v.flt || []) {
        if (x.k !== 'cmp') continue;
        if (x.m) {
          if (!lib.M[x.f]) continue;
          if (RANK[x.f] && x.op === 4) {
            const vals = gs.map((g) => [g, meas({ f: x.f }, g.c)]).filter((a) => isNum(a[1]));
            vals.sort((a, b) => RANK[x.f] * (a[1] - b[1]));
            const keep = new Set(vals.slice(0, x.v).map((a) => a[0]));
            gs = gs.filter((g) => keep.has(g));
          } else
            gs = gs.filter((g) => {
              const q = meas({ f: x.f }, g.c);
              return q == null ? false : OPS[x.op](Number(q), x.v);
            });
        } else {
          gs = gs.filter((g) => {
            const o = g.m.obj || g.m.rec || (famObj && famObj[g.k]) || null;
            const q = o ? o[x.f] : undefined;
            return q === undefined ? true : OPS[x.op](Number(q), x.v);
          });
        }
      }
      return gs;
    }
    const roleM = (v, ...roles) => roles.flatMap((r) => (v.r[r] || []).filter((x) => x.m));
    const roleC = (v, ...roles) => roles.flatMap((r) => (v.r[r] || []).filter((x) => !x.m));
    const sortSpec = (v) => (v.sort || [])[0];

    /* ---------- tooltip ---------- */
    function showTip(ev, title, rows, hint) {
      if (S.tour && !ev.isTrusted && ev.type !== 'tour') return;
      tip.innerHTML =
        `<h6>${esc(title)}</h6>` +
        rows.map(([a, b]) => `<div><span>${esc(a)}</span><span>${esc(b)}</span></div>`).join('') +
        (hint ? `<em>${esc(hint)}</em>` : '');
      tip.style.display = 'block';
      const wr = wrap.getBoundingClientRect ? wrap.getBoundingClientRect() : { left: 0, top: 0, width: 800 };
      let x = (ev.clientX || 0) - wr.left + (wrap.scrollLeft || 0) + 14,
        y = (ev.clientY || 0) - wr.top + 14;
      if (x - (wrap.scrollLeft || 0) + 290 > wr.width) x = Math.max(4, x - 300);
      tip.style.left = x + 'px';
      tip.style.top = y + 'px';
    }
    const hideTip = () => {
      tip.style.display = 'none';
    };
    const drillPage = () => pages.find((p) => p.hidden && p.id === lib.drill);
    const canDrill = (f) => {
      const p = drillPage();
      return p && p.drill.includes(f) && p.id !== S.page;
    };

    function pick(v, ent, g) {
      if (!ent || (g.m.p && !g.m.sel)) {
        if (g && g.m.p) {
          S.xf = S.xf && S.xf.vi === v.i && S.xf.k === g.k ? null : { vi: v.i, k: g.k, p: g.m.p };
          renderAll();
        }
        return;
      }
      S.xf = S.xf && S.xf.vi === v.i && S.xf.k === g.k ? null : { vi: v.i, f: ent.f, k: g.k };
      renderAll();
    }
    function drill(ent, g, extra) {
      const p = drillPage();
      if (!p || !canDrill(ent.f)) return;
      S.drill = {};
      if (S.xf && S.xf.f && p.drill.includes(S.xf.f)) S.drill[S.xf.f] = S.xf.k;
      S.drill[ent.f] = g.k;
      for (const [f, k] of extra || []) if (p.drill.includes(f)) S.drill[f] = k;
      go(p.id, true);
    }

    /* ---------- card ---------- */
    function card(el, v) {
      const m = roleM(v, 'Values', 'Fields')[0] || (v.r.Values || [])[0];
      if (!m) return;
      const b = baseCtx(v);
      const val = meas(m, b.c);
      const L = v.o.labels || {};
      const fs = (L.fontSize || 27) * PT;
      const col = lv(L.color, b.c) || '#252423';
      const txt =
        typeof val === 'string'
          ? val
          : fmt(m.f, val, { du: L.labelDisplayUnits, pr: L.labelPrecision, auto: !L.labelDisplayUnits });
      const align =
        (v.o.labels && v.o.labels.alignment) || (v.o.general && v.o.general.alignment) || 'center';
      const ww = typeof val === 'string' && val.length > 22;
      const cat = v.o.categoryLabels || {};
      el.innerHTML = `<div class="pc" style="align-items:${align === 'left' ? 'flex-start' : align === 'right' ? 'flex-end' : 'center'};text-align:${align}"><div class="val${ww ? ' w' : ''}" style="font-size:${fs.toFixed(1)}px;color:${col};font-weight:${L.bold ? 700 : 400};font-family:${L.fontFamily ? esc(L.fontFamily) : 'inherit'}">${esc(txt || (val == null ? '(Em branco)' : ''))}</div>${cat.show === true || (cat.show !== false && !ww && !v.o.labels) ? `<div class="lab">${esc(m.d || m.f)}</div>` : ''}</div>`;
      if (val == null) el.querySelector('.val').style.color = '#B0B4BA';
      if (S.tourFlash) el.querySelector('.val').classList.add('pbx-flash');
    }

    /* ---------- tabela ---------- */
    function table(el, v) {
      const ents = v.r.Values || [];
      const cols = ents.filter((x) => !x.m),
        ms = ents.filter((x) => x.m);
      const b = baseCtx(v);
      const uniq = cols.find((x) => lib.uniq[x.f]);
      let gs;
      if (!cols.length) gs = [{ c: b.c, m: {}, k: '', vals: {} }];
      else if (uniq) {
        const fk = Object.keys(lib.facts).find((k) => lib.ent[uniq.e] === k) || Object.keys(lib.facts)[0];
        let rows = b.c.Q(fk);
        if (lib.lastOnly === fk && rows.length) {
          const mx = Math.max(...rows.map((r) => r.data));
          rows = rows.filter((r) => r.data === mx);
        }
        const seen = new Set();
        gs = [];
        for (const r of rows) {
          const id = r[uniq.f];
          if (seen.has(id)) continue;
          seen.add(id);
          const pr = (q) => q[uniq.f] === undefined || q[uniq.f] === id;
          gs.push({
            c: ctx(and(b.c.f, pr), b.c.p, { k: id, rec: r }, b.c, r, uniq.f),
            m: { k: id, rec: r },
            k: String(id),
            rec: r,
          });
        }
        for (const x of v.flt || [])
          if (x.k === 'cmp' && !x.m)
            gs = gs.filter((g) => {
              const q = getv(g.rec, x.f);
              return q === undefined || OPS[x.op](Number(q), x.v);
            });
      } else {
        const g0 = groups(v, cols[0], b);
        gs = [];
        for (const g of g0) {
          if (cols.length === 1) {
            gs.push(g);
            continue;
          }
          /* demais colunas: atributos do membro (dimensão) ou valores distintos dentro do grupo */
          const o = g.m.obj || (famObj && cols[0].f === 'familia' ? famObj[g.k] : null);
          const rest = cols.slice(1);
          if (o && rest.every((x) => o[x.f] !== undefined)) {
            g.vals = Object.fromEntries(rest.map((x) => [x.f, o[x.f]]));
            gs.push(g);
            continue;
          }
          const tuples = new Map();
          for (const fk of Object.keys(lib.facts))
            for (const r of g.c.Q(fk)) {
              const t = rest.map((x) => getv(r, x.f));
              if (t.some((q) => q === undefined)) continue;
              const tk = t.join('\u0001');
              if (!tuples.has(tk)) tuples.set(tk, t);
            }
          if (!tuples.size && o) {
            g.vals = Object.fromEntries(rest.map((x) => [x.f, o[x.f]]));
            gs.push(g);
            continue;
          }
          for (const t of tuples.values()) {
            let pred = g.c.f;
            rest.forEach((x, j) => {
              const s = String(t[j]);
              pred = and(pred, (r) => {
                const q = getv(r, x.f);
                return q === undefined || String(q) === s;
              });
            });
            gs.push({
              ...g,
              c: ctx(pred, g.c.p, g.m, b.c),
              vals: Object.fromEntries(rest.map((x, j) => [x.f, t[j]])),
            });
          }
        }
        gs = applyMeasureFilters(v, gs);
      }
      if (uniq) gs = applyMeasureFilters(v, gs);
      for (const g of gs) {
        g.vals = g.vals || {};
        for (const x of cols)
          if (g.vals[x.f] === undefined)
            g.vals[x.f] = g.rec
              ? getv(g.rec, x.f)
              : x === cols[0]
                ? g.m.v !== undefined
                  ? g.m.v
                  : g.m.lab
                : g.m.obj
                  ? g.m.obj[x.f]
                  : undefined;
        for (const x of ms) g.vals[x.f] = meas(x, g.c);
      }
      if (ms.length && cols.length)
        gs = gs.filter((g) => ms.some((x) => g.vals[x.f] != null && g.vals[x.f] !== ''));
      /* ordenação */
      const ss = S['sort' + v.i] || sortSpec(v);
      if (ss) {
        const dir = ss.dir === 'Descending' ? -1 : 1;
        gs.sort((a, b2) => {
          const x = a.vals[ss.f],
            y = b2.vals[ss.f];
          if (x == null) return 1;
          if (y == null) return -1;
          return (
            dir *
            (isNum(x) && isNum(y) ? x - y : String(x).localeCompare(String(y), 'pt-BR', { numeric: true }))
          );
        });
      }
      const o = v.o,
        H = o.columnHeaders || {},
        V = o.values || {},
        G = o.grid || {};
      const pad = G.rowPadding != null ? G.rowPadding : 3;
      const fsV = (V.fontSize || G.textSize || 9) * PT,
        fsH = (H.fontSize || 9) * PT;
      const totals = o.total
        ? o.total.totals !== false
        : ms.length > 0 && cols.length > 0 && !uniq && gs.length > 1;
      const cf = v.cf || {};
      const W = v.W || 400;
      const sumW = ents.reduce((s, x) => s + ((v.w || {})[x.f] || 0), 0);
      const anyW = Object.keys(v.w || {}).length > 0;
      const width = (x) => (anyW ? (((v.w[x.f] || 60) / Math.max(sumW, 1)) * 100).toFixed(2) + '%' : '');
      const isNumCol = (x, gsv) => gsv.some((g) => isNum(g.vals[x.f]));
      const numc = Object.fromEntries(ents.map((x) => [x.f, isNumCol(x, gs)]));
      const img = ms.find((x) => x.f === 'SVG Velocímetro');
      if (img && gs.length) {
        el.innerHTML = gauge(gs[0].vals[img.f], G.imageWidth || 135, G.imageHeight || 72);
        return;
      }
      const hdrHid = !!(H.fontColor && H.backColor && H.fontColor === H.backColor),
        hdrShow = true;
      let h = `<div class="ptw"><table class="pt" style="font-size:${fsV.toFixed(1)}px">`;
      if (hdrShow)
        h +=
          '<thead><tr>' +
          ents
            .map((x) => {
              const c2 = (cf[x.f] || {})['columnHeaders.fontColor'] || H.fontColor || '#6E737A';
              const s2 = S['sort' + v.i] || sortSpec(v);
              const ar = s2 && s2.f === x.f ? (s2.dir === 'Descending' ? ' ↓' : ' ↑') : '';
              return `<th data-f="${esc(x.f)}" class="${numc[x.f] ? 'n' : ''}" style="width:${width(x)};font-size:${fsH.toFixed(1)}px;color:${c2};background:${hdrHid ? 'transparent' : H.backColor || '#fff'};text-align:${H.alignment ? H.alignment.toLowerCase() : ''};font-weight:${H.bold === false ? 400 : 600};white-space:${H.wordWrap ? 'normal' : 'nowrap'};padding:${hdrHid ? pad : 4}px 6px;border-bottom:${hdrHid ? '0' : '1px solid #D0D3D8'}${hdrHid ? ';pointer-events:none' : ''}">${esc(x.d != null ? x.d : x.f)}${ar}</th>`;
            })
            .join('') +
          '</tr></thead>';
      else h += '<colgroup>' + ents.map((x) => `<col style="width:${width(x)}">`).join('') + '</colgroup>';
      h += '<tbody>';
      const maxes = {};
      for (const x of ms) maxes[x.f] = Math.max(0, ...gs.map((g) => (isNum(g.vals[x.f]) ? g.vals[x.f] : 0)));
      const selK = S.xf && S.xf.vi === v.i ? S.xf.k : null;
      const lim = S['lim' + v.i] || 120;
      gs.slice(0, lim).forEach((g, ri) => {
        const bg0 = ri % 2 ? V.backColorSecondary || '#fff' : V.backColorPrimary || '#fff';
        const fc0 = ri % 2 ? V.fontColorSecondary || '#252423' : V.fontColorPrimary || '#252423';
        const cls = 'r' + (selK != null ? (selK === g.k ? ' sel' : ' dim') : '');
        h +=
          `<tr class="${cls}" data-r="${ri}">` +
          ents
            .map((x) => {
              const val = g.vals[x.f];
              const z = cf[x.f] || {},
                zs = cf['*'] || {};
              let bg = z['values.backColor'] ?? zs.backColor ?? bg0,
                fc = z['values.fontColor'] ?? zs.fontColor ?? fc0;
              if (bg && bg.m) bg = colorOf(bg.m, g.c, val, { max: maxes[x.f] }) || bg0;
              if (fc && fc.m) fc = colorOf(fc.m, g.c, val, { max: maxes[x.f] }) || fc0;
              const bold = z['values.bold'] || zs.bold;
              const txt = x.m
                ? typeof val === 'object' && val && val.gauge != null
                  ? ''
                  : fmt(x.f, val)
                : colFmt(x.f, val);
              return `<td class="${numc[x.f] ? 'n' : ''}" title="${esc(txt)}" style="padding:${pad}px 6px;background:${bg};color:${fc};font-weight:${bold ? 700 : 400};white-space:${V.wordWrap ? 'normal' : 'nowrap'};${G.gridHorizontal !== false ? 'border-bottom:1px solid ' + (G.gridHorizontalColor || '#EEF0F2') : ''}">${esc(txt)}</td>`;
            })
            .join('') +
          '</tr>';
      });
      if (totals && gs.length) {
        h +=
          '<tr class="tot">' +
          ents
            .map((x, j) => {
              let t = '';
              if (x.m) {
                const tv = meas(x, b.c);
                t = typeof tv === 'string' ? '' : fmt(x.f, tv);
              } else if (j === 0) t = 'Total';
              return `<td class="${numc[x.f] ? 'n' : ''}" style="padding:${pad}px 6px;background:${V.backColorPrimary || '#fff'}">${esc(t)}</td>`;
            })
            .join('') +
          '</tr>';
      }
      if (gs.length > lim)
        h += `<tr class="pmore"><td colspan="${ents.length}" style="padding:8px;color:#6E737A;text-align:center;font-size:11px">Mostrando ${nf(lim)} de ${nf(gs.length)} linhas · role para ver mais</td></tr>`;
      if (!gs.length)
        h += `<tr><td colspan="${ents.length}" style="padding:14px;color:#9AA0A6;text-align:center">Sem linhas para este filtro</td></tr>`;
      h += '</tbody></table></div>';
      const prevTop = el.firstChild && el.firstChild.scrollTop;
      el.innerHTML = h;
      const tw = el.firstChild;
      if (prevTop && S['keep' + v.i]) tw.scrollTop = prevTop;
      S['keep' + v.i] = false;
      if (gs.length > lim)
        tw.addEventListener('scroll', () => {
          if (tw.scrollTop + tw.clientHeight > tw.scrollHeight - 60 && !S['busy' + v.i]) {
            S['busy' + v.i] = true;
            S['lim' + v.i] = lim + 200;
            S['keep' + v.i] = true;
            setTimeout(() => {
              S['busy' + v.i] = false;
              renderVis(v);
            }, 0);
          }
        });
      const key0 = cols[0];
      el.querySelectorAll('th').forEach((th) =>
        th.addEventListener('click', () => {
          const f = th.dataset.f,
            cur = S['sort' + v.i] || sortSpec(v);
          S['sort' + v.i] = {
            f,
            dir: cur && cur.f === f && cur.dir === 'Descending' ? 'Ascending' : 'Descending',
          };
          renderVis(v);
        })
      );
      el.querySelectorAll('tr.r').forEach((tr) => {
        const g = gs[+tr.dataset.r];
        const rows = ms
          .slice(0, 6)
          .map((x) => [x.d && x.d.trim() ? x.d : x.f, fmt(x.f, g.vals[x.f])])
          .filter((r) => r[1]);
        const dk = key0 && (canDrill(key0.f) || (uniq && drillPage() && cols.some((x) => canDrill(x.f))));
        tr.addEventListener('mousemove', (ev) =>
          showTip(
            ev,
            key0 ? colFmt(key0.f, g.vals[key0.f]) : '',
            rows,
            dk
              ? 'Clique para filtrar a página · duplo clique para ver o detalhe'
              : key0
                ? 'Clique para filtrar a página'
                : ''
          )
        );
        tr.addEventListener('mouseleave', hideTip);
        if (!key0) return;
        tr.addEventListener('click', () => {
          if (uniq) {
            S.xf = S.xf && S.xf.vi === v.i && S.xf.k === g.k ? null : { vi: v.i, f: uniq.f, k: g.k };
            renderAll();
            return;
          }
          pick(v, key0, g);
        });
        tr.addEventListener('dblclick', () => {
          const ex = cols.slice(1).map((x) => [x.f, String(g.vals[x.f])]);
          if (canDrill(key0.f)) drill(key0, g, ex);
          else {
            const c2 = cols.find((x) => canDrill(x.f));
            if (c2) drill(c2, { k: String(g.vals[c2.f]) }, ex);
          }
        });
      });
    }
    function gauge(val, w, h) {
      const v = val && val.gauge != null ? val.gauge : 0,
        mx = 66,
        lim = 10;
      const cx = w / 2,
        cy = h - 8,
        r = Math.min(w / 2 - 8, h - 14);
      const ang = (t) => Math.PI * (1 - Math.min(Math.max(t, 0), mx) / mx);
      const pt = (t, rr) => [cx + rr * Math.cos(ang(t)), cy - rr * Math.sin(ang(t))];
      const arc = (a, b2, col) => {
        const [x1, y1] = pt(a, r),
          [x2, y2] = pt(b2, r);
        return `<path d="M${x1.toFixed(1)},${y1.toFixed(1)} A${r},${r} 0 0 1 ${x2.toFixed(1)},${y2.toFixed(1)}" stroke="${col}" stroke-width="9" fill="none"/>`;
      };
      const [nx, ny] = pt(v, r - 6),
        [lx1, ly1] = pt(lim, r - 9),
        [lx2, ly2] = pt(lim, r + 7);
      const col = v > 13 ? '#D9434E' : v > lim ? '#D4A21A' : '#0E8A5A';
      return `<svg viewBox="0 0 ${w} ${h}" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"><path d="M${pt(0, r).join(',')} A${r},${r} 0 0 1 ${pt(mx, r).join(',')}" stroke="#ECEEF1" stroke-width="9" fill="none"/>${arc(0, v, col)}<line x1="${lx1}" y1="${ly1}" x2="${lx2}" y2="${ly2}" stroke="#1C1C1C" stroke-width="2"/><line x1="${cx}" y1="${cy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#1C1C1C" stroke-width="2.5" stroke-linecap="round" class="gr"/><circle cx="${cx}" cy="${cy}" r="4" fill="#1C1C1C"/><text x="${cx - r}" y="${h - 1}" font-size="8" fill="#6E737A">0</text><text x="${cx + r}" y="${h - 1}" font-size="8" fill="#6E737A" text-anchor="end">${mx}</text></svg>`;
    }

    /* ---------- matriz (mapa de calor) ---------- */
    function pivot(el, v) {
      const rE = (v.r.Rows || [])[0],
        cE = (v.r.Columns || [])[0],
        mE = roleM(v, 'Values')[0];
      if (!rE || !mE) return;
      const b = baseCtx(v);
      let rows = groups(v, rE, b)
        .map((g) => ({ ...g, tot: meas(mE, g.c) }))
        .filter((g) => g.tot != null);
      const ss = sortSpec(v);
      if (ss && ss.f === mE.f) rows.sort((a, b2) => (ss.dir === 'Descending' ? -1 : 1) * (a.tot - b2.tot));
      const colsG = cE ? groups(v, cE, b) : [];
      const o = v.o,
        H = o.columnHeaders || {},
        RH = o.rowHeaders || {},
        G = o.grid || {};
      const fs = ((o.values || {}).fontSize || 8) * PT;
      const z = (v.cf || {})[mE.f] || (v.cf || {})['*'] || {};
      let h =
        `<div class="ptw"><table class="pt" style="font-size:${fs.toFixed(1)}px"><thead><tr><th style="background:#fff;width:110px;color:${H.fontColor || '#6E737A'}">${esc(rE.d || rE.f)}</th>` +
        colsG
          .map(
            (c) =>
              `<th class="n" style="background:${H.backColor || '#fff'};color:${H.fontColor || '#6E737A'};text-align:center">${esc(c.lab)}</th>`
          )
          .join('') +
        '</tr></thead><tbody>';
      rows.forEach((g, ri) => {
        h += `<tr class="r" data-r="${ri}"><td style="color:${RH.fontColor || '#1C1C1C'};padding:${G.rowPadding || 4}px 6px;white-space:nowrap">${esc(g.lab)}</td>`;
        for (const c of colsG) {
          const cc = ctx(and(g.c.f, memPred(cE, c.m)), g.c.p, c.m, g.c);
          const val = meas(mE, cc);
          const bg =
            z['values.backColor'] && z['values.backColor'].m
              ? colorOf(z['values.backColor'].m, cc, val)
              : '#fff';
          const fc =
            z['values.fontColor'] && z['values.fontColor'].m
              ? colorOf(z['values.fontColor'].m, cc, val)
              : '#1C1C1C';
          h += `<td class="n c" data-c="${esc(c.k)}" style="text-align:center;background:${bg};color:${fc};border:1px solid #fff;padding:${G.rowPadding || 4}px 2px">${esc(fmt(mE.f, val, { pr: 0 }))}</td>`;
        }
        h += '</tr>';
      });
      h += '</tbody></table></div>';
      el.innerHTML = h;
      el.querySelectorAll('tr.r').forEach((tr) => {
        const g = rows[+tr.dataset.r];
        tr.querySelectorAll('td.c').forEach((td) => {
          td.addEventListener('mousemove', (ev) =>
            showTip(
              ev,
              g.lab + ' · ' + td.dataset.c,
              [[mE.d || mE.f, td.textContent]],
              canDrill(rE.f) ? 'Duplo clique para ver os carros' : ''
            )
          );
          td.addEventListener('mouseleave', hideTip);
          td.addEventListener('dblclick', () => drill(rE, g, cE ? [[cE.f, td.dataset.c]] : []));
        });
        tr.addEventListener('click', () => pick(v, rE, g));
      });
    }

    /* ---------- segmentação ---------- */
    function slicer(el, v) {
      const ent = (v.r.Values || [])[0];
      if (!ent) return;
      const I = v.o.items || {};
      const fs = (I.textSize || 9) * PT;
      if (ent.f === 'Busca') {
        el.innerHTML = `<label class="sl" style="font-size:${fs.toFixed(1)}px;cursor:text"><input type="search" placeholder="Buscar placa ou chassi" value="${esc(S.search)}" aria-label="Buscar placa ou chassi"></label>`;
        const inp = el.querySelector('input');
        inp.addEventListener('input', () => {
          S.search = inp.value.trim().toLowerCase();
          clearTimeout(S.st);
          S.st = setTimeout(() => renderAll(v.i), 220);
        });
        return;
      }
      const set = S.sel[ent.f];
      const lab =
        !set || !set.size
          ? 'Todos'
          : set.size === 1
            ? colFmt(ent.f, [...set][0])
            : set.size + ' selecionados';
      const hdr = (v.o.header || {}).show === false ? '' : '';
      el.innerHTML = `<div class="sl${set && set.size ? ' on' : ''}" role="button" tabindex="0" aria-haspopup="listbox" style="font-size:${fs.toFixed(1)}px;color:${I.fontColor || '#252423'};background:${I.background || '#fff'}">${hdr}<span>${esc(lab)}</span><span aria-hidden="true">▾</span></div>`;
      const box = el.querySelector('.sl');
      const open = () => {
        closePop();
        const b = baseCtx({ i: -1 });
        const fl = activeFilters(ent.f);
        const c = ctx(rowPass(fl));
        const ms = members(ent, c, fl);
        const pop = doc.createElement('div');
        pop.className = 'pbx-pop';
        pop.innerHTML = `<input type="search" placeholder="Pesquisar" aria-label="Pesquisar"><ul role="listbox"></ul>`;
        const ul = pop.querySelector('ul');
        const draw = (q) => {
          const cur = S.sel[ent.f] || new Set();
          ul.innerHTML =
            `<li data-k="__all" class="${!cur.size ? 'on' : ''}"><b>${!cur.size ? '✓' : ''}</b>Selecionar tudo</li>` +
            ms
              .filter((m) => !q || String(m.lab).toLowerCase().includes(q))
              .map(
                (m) =>
                  `<li data-k="${esc(m.k)}" class="${cur.has(String(m.k)) ? 'on' : ''}" role="option"><b>${cur.has(String(m.k)) ? '✓' : ''}</b>${esc(m.lab)}</li>`
              )
              .join('');
        };
        draw('');
        pop.querySelector('input').addEventListener('input', (e) => draw(e.target.value.toLowerCase()));
        ul.addEventListener('click', (e) => {
          const li = e.target.closest('li');
          if (!li) return;
          const k = li.dataset.k;
          if (k === '__all') delete S.sel[ent.f];
          else {
            const cur = S.sel[ent.f] || new Set();
            cur.has(k) ? cur.delete(k) : cur.add(k);
            S.sel[ent.f] = cur;
            if (!cur.size) delete S.sel[ent.f];
          }
          draw(pop.querySelector('input').value.toLowerCase());
          renderAll();
        });
        const r = rel(box);
        pop.style.left = Math.min(r.x, cvW() * S.scale - 245) + 'px';
        pop.style.top = r.y + r.h + 4 + 'px';
        wrap.appendChild(pop);
        S.pop = pop;
      };
      box.addEventListener('click', (e) => {
        e.stopPropagation();
        S.pop && S.pop.dataset.i == v.i ? closePop() : (open(), (S.pop.dataset.i = v.i));
      });
      box.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          box.click();
        }
      });
    }
    const closePop = () => {
      if (S.pop) {
        S.pop.remove();
        S.pop = null;
      }
    };
    function rel(node) {
      if (!node.getBoundingClientRect) return { x: 0, y: 0, w: 0, h: 0 };
      const a = node.getBoundingClientRect(),
        b = wrap.getBoundingClientRect();
      return { x: a.left - b.left + (wrap.scrollLeft || 0), y: a.top - b.top, w: a.width, h: a.height };
    }

    /* ---------- gráficos ---------- */
    function chart(el, v) {
      const t = v.t,
        o = v.o;
      const W = v.W || 300,
        H = v.H || 200;
      const catE = (v.r.Category || [])[0],
        serE = roleC(v, 'Series')[0];
      const Y = roleM(v, 'Y', 'Values'),
        Y2 = roleM(v, 'Y2'),
        TT = roleM(v, 'Tooltips');
      if (!catE || !Y.length) return;
      const b = baseCtx(v);
      let gs = groups(v, catE, b);
      gs = applyMeasureFilters(v, gs);
      const ser = serE ? groups(v, serE, b) : null;
      for (const g of gs) {
        g.y = Y.map((m) => meas(m, g.c));
        g.y2 = Y2.map((m) => meas(m, g.c));
        g.tt = TT.map((m) => meas(m, g.c));
        if (ser)
          g.s = ser.map((s) => {
            const c = ctx(and(g.c.f, memPred(serE, s.m)), { ...g.c.p, ...(s.m.p || {}) }, s.m, g.c);
            return meas(Y[0], c);
          });
      }
      gs = gs.filter((g) => g.y.some(isNum) || (g.s && g.s.some(isNum)));
      const ss = S['sort' + v.i] || sortSpec(v);
      if (ss) {
        const mi = Y.findIndex((m) => m.f === ss.f),
          ti = TT.findIndex((m) => m.f === ss.f),
          dir = ss.dir === 'Descending' ? -1 : 1;
        if (mi >= 0) gs.sort((a, c) => dir * ((a.y[mi] ?? -1e18) - (c.y[mi] ?? -1e18)));
        else if (ti >= 0) gs.sort((a, c) => dir * ((a.tt[ti] ?? -1e18) - (c.tt[ti] ?? -1e18)));
        else if (dir < 0) gs.reverse();
      } else if (/Bar|bar/.test(t) && !lib.order[catE.f] && !lib.vdims[catE.e + '.' + catE.f])
        gs.sort((a, c) => (c.y[0] ?? 0) - (a.y[0] ?? 0));
      const L = o.labels || {},
        CA = o.categoryAxis || {},
        VA = o.valueAxis || {},
        LG = o.legend || {};
      const fsL = (L.fontSize || 9) * PT,
        fsC = (CA.fontSize || 9) * PT;
      const lfmt = (m, val) => fmt(m.f, val, { du: L.labelDisplayUnits, pr: L.labelPrecision, auto: true });
      const fillOf = (g, si, m) => {
        if (ser) return (v.fills || {})[ser[si].lab] || PAL[si % PAL.length];
        if (v.fills && v.fills[g.lab]) return v.fills[g.lab];
        const z = (v.cf || {})['*'];
        if (z && z.fill && z.fill.m) {
          const c = colorOf(z.fill.m, g.c, g.y[si]);
          if (c) return c;
        }
        if ((v.sfills || {})[m.f]) return v.sfills[m.f];
        if ((o.dataPoint || {}).fill && typeof o.dataPoint.fill === 'string') return o.dataPoint.fill;
        return PAL[si % PAL.length];
      };
      const selK = S.xf && S.xf.vi === v.i ? S.xf.k : null;
      const legendItems = ser
        ? ser.map((s, i) => [s.lab, fillOf(null, i)])
        : Y.concat(Y2).map((m, i) => [
            m.d || m.f,
            (v.sfills || {})[m.f] ||
              (i < Y.length ? fillOf(gs[0] || { lab: '', c: b.c, y: [] }, i, m) : PAL[i % PAL.length]),
          ]);
      const showLegend = LG.show && legendItems.length > 1;
      const top = showLegend ? 18 : 4;
      let svg = '';
      if (showLegend) {
        let x = 4;
        svg += legendItems
          .map(([n, c]) => {
            const s = `<g transform="translate(${x},4)"><circle cx="5" cy="5" r="4.5" fill="${c}" stroke="${c === '#FFFFFF' ? '#C9CCD1' : c}"/><text x="13" y="9" font-size="${((LG.fontSize || 8) * PT).toFixed(1)}" fill="${LG.labelColor || '#6E737A'}">${esc(n)}</text></g>`;
            x += 22 + String(n).length * 5.6;
            return s;
          })
          .join('');
      }
      const horizontal = /BarChart$|^barChart$/.test(t);
      const stacked = t === 'barChart' || t === 'columnChart' || t === 'hundredPercentStackedColumnChart';
      const pct100 = t === 'hundredPercentStackedColumnChart';
      const N = gs.length;
      const marks = [];
      if (!N) {
        el.innerHTML = `<div class="pc" style="color:#9AA0A6;font-size:12px">Sem dados para este filtro</div>`;
        return;
      }
      if (horizontal) {
        const maxLab = Math.max(...gs.map((g) => String(g.lab).length));
        const lw = Math.min(W * 0.42, Math.max(36, maxLab * fsC * 0.55 + 8));
        const x0 = CA.show === false ? 4 : lw,
          x1 = W - 6;
        const rowH = (H - top - (VA.show ? 16 : 2)) / N;
        const bh = Math.min(rowH * 0.68, 28);
        const partsOf = (g) => (stacked ? g.s || g.y : [g.y[0]]);
        const vals = gs.map((g) => partsOf(g).reduce((s, q) => s + (q > 0 ? q : 0), 0));
        const lo = Math.min(0, ...gs.map((g) => partsOf(g).reduce((s, q) => s + (q < 0 ? q : 0), 0)));
        const hi =
          VA.end != null && isNum(VA.end)
            ? VA.end
            : Math.max(...vals, 1e-9) * (L.show && L.labelPosition !== 'InsideEnd' ? 1.18 : 1.02);
        const sx = (q) => x0 + ((q - lo) / (hi - lo || 1)) * (x1 - x0);
        gs.forEach((g, i) => {
          const y = top + i * rowH + (rowH - bh) / 2;
          if (CA.show !== false)
            svg += `<text x="${x0 - 6}" y="${(y + bh / 2 + fsC * 0.35).toFixed(1)}" text-anchor="end" font-size="${fsC.toFixed(1)}" fill="${CA.labelColor || '#3A3F45'}">${esc(trunc(g.lab, Math.floor(lw / (fsC * 0.52))))}</text>`;
          let pa = 0,
            na = 0;
          const parts = partsOf(g);
          const mixed = stacked && parts.some((q) => q < 0);
          parts.forEach((q, si) => {
            if (!isNum(q)) return;
            let xa, xb;
            if (stacked) {
              if (q >= 0) {
                xa = sx(pa);
                xb = sx(pa + q);
                pa += q;
              } else {
                xa = sx(na + q);
                xb = sx(na);
                na += q;
              }
            } else {
              xa = sx(Math.min(0, q));
              xb = sx(Math.max(0, q));
            }
            const col = fillOf(g, si, Y[si] || Y[0]);
            const dim = selK != null && selK !== g.k;
            svg += `<rect class="mk gr${dim ? ' dim' : ''}" data-g="${i}" x="${Math.min(xa, xb).toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(Math.abs(xb - xa), q ? 1 : 0).toFixed(1)}" height="${bh.toFixed(1)}" fill="${col}" ${col === '#FFFFFF' ? 'fill-opacity="0"' : ''} rx="1.5"/>`;
            if (L.show && (!stacked || mixed)) {
              const txt = lfmt(Y[0], q),
                tw = txt.length * fsL * 0.56 + 6,
                neg = q < 0;
              let inside = L.labelPosition === 'InsideEnd' && xb - xa > tw;
              if (!inside && !neg && xb + tw > W - 2 && xb - xa > tw) inside = true;
              if (!inside && neg && xa - tw < x0 && xb - xa > tw) inside = true;
              const ex = neg ? xa : xb;
              const tx = inside ? (neg ? ex + 4 : ex - 4) : neg ? ex - 4 : ex + 4;
              const anchor = inside ? (neg ? 'start' : 'end') : neg ? 'end' : 'start';
              svg += `<text x="${tx.toFixed(1)}" y="${(y + bh / 2 + fsL * 0.35).toFixed(1)}" text-anchor="${anchor}" font-size="${fsL.toFixed(1)}" fill="${inside ? (L.color && L.color !== '#141414' && L.color !== '#1C1C1C' ? L.color : '#fff') : L.color && L.color !== '#FFFFFF' ? L.color : '#1C1C1C'}" font-weight="${L.bold ? 700 : 400}">${esc(txt)}</text>`;
            }
          });
          if (stacked && !mixed && L.show)
            svg += `<text x="${(sx(pa) + 4).toFixed(1)}" y="${(y + bh / 2 + fsL * 0.35).toFixed(1)}" font-size="${fsL.toFixed(1)}" fill="#1C1C1C">${esc(lfmt(Y[0], pa))}</text>`;
          marks.push(g);
        });
        if (VA.show) {
          for (let k = 0; k <= 4; k++) {
            const q = lo + ((hi - lo) * k) / 4,
              x = sx(q);
            svg += `<text x="${x.toFixed(1)}" y="${H - 3}" text-anchor="middle" font-size="${((VA.fontSize || 8) * PT).toFixed(1)}" fill="${VA.labelColor || '#6E737A'}">${esc(nf(q))}</text>`;
          }
        }
      } else {
        const bottom = CA.show === false ? 4 : fsC * 1.6 + 4;
        const x0 = 6,
          x1 = W - 6,
          y0 = top + (L.show ? fsL * 1.4 : 4),
          y1 = H - bottom;
        const NN = t === 'waterfallChart' ? N + 1 : N;
        const step = (x1 - x0) / NN;
        const isCol = /Column|columnChart|waterfall/i.test(t);
        const lines = t === 'lineChart' || t === 'areaChart' ? Y : Y2;
        const cols = isCol ? Y : [];
        /* eixo principal */
        if (VA.end && VA.end.m) VA.end = meas({ f: VA.end.m }, b.c);
        let lo = VA.start != null && isNum(VA.start) ? VA.start : 0,
          hi;
        let wf = null;
        if (t === 'waterfallChart') {
          let acc = 0;
          wf = gs.map((g) => {
            const q = g.y[0] || 0;
            const a = acc;
            acc += q;
            return [a, acc, q];
          });
          wf.push([0, acc, acc, true]);
          hi = Math.max(...wf.map((w) => Math.max(w[0], w[1])));
          lo = Math.min(0, ...wf.map((w) => Math.min(w[0], w[1])));
        } else if (pct100) {
          hi = 1;
        } else {
          const colVals = gs.map((g) =>
            stacked
              ? g.s
                ? g.s.reduce((s, q) => s + (q || 0), 0)
                : g.y.reduce((s, q) => s + (q || 0), 0)
              : Math.max(...(cols.length ? g.y : g.y).map((q) => q || 0))
          );
          const minVals = gs.map((g) => Math.min(...g.y.map((q) => (isNum(q) ? q : 0))));
          hi = VA.end != null && isNum(VA.end) ? VA.end : Math.max(...colVals, 1e-9) * 1.12;
          if (VA.start == null && t !== 'lineChart' && t !== 'areaChart') lo = Math.min(0, ...minVals);
          if (t === 'lineChart' || t === 'areaChart') {
            const mn = Math.min(...gs.flatMap((g) => g.y.filter(isNum)));
            if (VA.start == null) lo = Math.max(0, mn - (hi / 1.12 - mn) * 0.6);
          }
        }
        const sy = (q) => y1 - ((q - lo) / (hi - lo || 1)) * (y1 - y0);
        /* eixo secundário */
        let lo2 = 0,
          hi2 = 1;
        if (Y2.length) {
          const all = gs.flatMap((g) => g.y2.filter(isNum));
          hi2 = Math.max(...all, 1e-9) * 1.15;
          lo2 = VA.secStart != null && isNum(VA.secStart) ? VA.secStart * hi2 : 0;
        }
        const sy2 = (q) => y1 - ((q - lo2) / (hi2 - lo2 || 1)) * (y1 - y0);
        if (VA.gridlineShow)
          for (let k = 0; k <= 4; k++) {
            const y = y0 + ((y1 - y0) * k) / 4;
            svg += `<line x1="${x0}" x2="${x1}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${VA.gridlineColor || '#F0F1F3'}"/>`;
          }
        const every = Math.max(1, Math.ceil(N / Math.max(1, (x1 - x0) / (fsC * 4.2))));
        gs.forEach((g, i) => {
          const cx = x0 + step * (i + 0.5);
          if (CA.show !== false && (i % every === 0 || i === N - 1))
            svg += `<text x="${cx.toFixed(1)}" y="${(H - 5).toFixed(1)}" text-anchor="middle" font-size="${fsC.toFixed(1)}" fill="${CA.labelColor || '#4D4D4D'}">${esc(trunc(g.lab, Math.max(4, Math.floor((step * every) / (fsC * 0.5)))))}</text>`;
        });
        if (wf) {
          const bw = Math.min(step * 0.6, 60);
          const SC = o.sentimentColors || {};
          wf.forEach((w, i) => {
            const cxx = x0 + step * (i + 0.5);
            const ya = sy(w[0]),
              yb = sy(w[1]);
            const col =
              w[3] || i === 0
                ? SC.totalFill || '#1C1C1C'
                : w[2] >= 0
                  ? SC.increaseFill || '#0E8A5A'
                  : SC.decreaseFill || '#D9434E';
            svg += `<rect class="mk gr" data-g="${i}" x="${(cxx - bw / 2).toFixed(1)}" y="${Math.min(ya, yb).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, Math.abs(yb - ya)).toFixed(1)}" fill="${col}" rx="2"/>`;
            if (L.show)
              svg += `<text x="${cxx.toFixed(1)}" y="${(Math.min(ya, yb) - 4).toFixed(1)}" text-anchor="middle" font-size="${fsL.toFixed(1)}" fill="${L.color || '#141414'}">${esc((w[2] > 0 && i && !w[3] ? '+' : '') + nf(w[2]))}</text>`;
            if (i === N)
              svg += `<text x="${cxx.toFixed(1)}" y="${(H - 5).toFixed(1)}" text-anchor="middle" font-size="${fsC.toFixed(1)}" fill="#4D4D4D">Fila atual</text>`;
          });
        } else if (cols.length) {
          const nb = stacked ? 1 : ser ? ser.length : cols.length;
          const gw = Math.min(step * 0.72, 70),
            bw = gw / nb;
          gs.forEach((g, i) => {
            const cx = x0 + step * (i + 0.5);
            const parts = ser ? g.s : g.y;
            const tot = pct100 ? parts.reduce((s, q) => s + (q || 0), 0) || 1 : 1;
            let acc = 0;
            parts.forEach((q, si) => {
              if (!isNum(q)) return;
              const qq = q / tot;
              const xa = stacked ? cx - gw / 2 : cx - gw / 2 + si * bw;
              const ya = stacked ? sy(acc + qq) : sy(Math.max(0, qq)),
                yb = stacked ? sy(acc) : sy(Math.min(0, qq));
              const col = fillOf(g, si, ser ? Y[0] : cols[si]);
              const dim = selK != null && selK !== g.k;
              svg += `<rect class="mk gr${dim ? ' dim' : ''}" data-g="${i}" x="${xa.toFixed(1)}" y="${ya.toFixed(1)}" width="${(stacked ? gw : bw - 1).toFixed(1)}" height="${Math.max(0, yb - ya).toFixed(1)}" fill="${col}" rx="1.5"/>`;
              const z = (v.cf || {})[(ser ? Y[0] : cols[si]).f] || {};
              if (
                (L.show && z['labels.show'] !== false && yb - ya > fsL + 2) ||
                (L.show && !stacked && z['labels.show'] !== false)
              ) {
                const inside = stacked || z['labels.labelPosition'] === 'InsideEnd';
                const txt = pct100 ? nf(qq * 100, 0) + '%' : lfmt(ser ? Y[0] : cols[si], q);
                if (stacked && yb - ya < fsL + 2) {
                  acc += qq;
                  return;
                }
                svg += `<text x="${(xa + (stacked ? gw : bw) / 2).toFixed(1)}" y="${(inside ? ya + fsL + 2 : ya - 4).toFixed(1)}" text-anchor="middle" font-size="${fsL.toFixed(1)}" font-weight="${L.bold ? 700 : 400}" fill="${z['labels.color'] || (inside ? L.color || '#fff' : L.color && L.color !== '#FFFFFF' ? L.color : '#1C1C1C')}" ${L.labelOrientation === 1 && !inside ? '' : ''}>${esc(txt)}</text>`;
              }
              acc += qq;
            });
            if (stacked && !pct100 && L.show && ser) {
              const s2 = parts.reduce((s, q) => s + (q || 0), 0);
              svg += `<text x="${cx.toFixed(1)}" y="${(sy(s2) - 4).toFixed(1)}" text-anchor="middle" font-size="${fsL.toFixed(1)}" fill="#1C1C1C" font-weight="600">${esc(nf(s2))}</text>`;
            }
          });
        }
        const lblEvery = Math.max(1, Math.ceil((fsL * 2.6) / step));
        lines.forEach((m, li) => {
          const ys = gs.map((g) => (lines === Y ? g.y : g.y2)[li]);
          const scale = lines === Y ? sy : sy2;
          const col =
            (v.sfills || {})[m.f] ||
            (typeof (o.dataPoint || {}).fill === 'string' && li === 0
              ? o.dataPoint.fill
              : PAL[(li + (lines === Y ? 0 : 1)) % PAL.length]);
          const z = (v.cf || {})[m.f] || {};
          const dash = z['lineStyles.lineStyle'] === 'dashed' ? 'stroke-dasharray="5 4"' : '';
          const sw = z['lineStyles.strokeWidth'] || (o.lineStyles || {}).strokeWidth || 2;
          const pts = ys.map((q, i) => (isNum(q) ? [x0 + step * (i + 0.5), scale(q)] : null)).filter(Boolean);
          if (!pts.length) return;
          const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join('');
          if (t === 'areaChart' && li === 0)
            svg += `<path d="${d}L${pts[pts.length - 1][0].toFixed(1)},${y1}L${pts[0][0].toFixed(1)},${y1}Z" fill="${col}" fill-opacity=".18"/>`;
          svg += `<path class="ln" d="${d}" fill="none" stroke="${col}" stroke-width="${sw}" ${dash} stroke-linejoin="round" stroke-linecap="round"/>`;
          const showMk =
            z['lineStyles.showMarker'] !== false &&
            ((o.lineStyles || {}).showMarker || t === 'lineChart' || t === 'areaChart' || lines === Y2);
          ys.forEach((q, i) => {
            if (!isNum(q)) return;
            const x = x0 + step * (i + 0.5),
              y = scale(q);
            if (showMk)
              svg += `<circle class="mk" data-g="${i}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${((o.lineStyles || {}).markerSize || 3.5) * 0.9}" fill="${col}" stroke="#fff" stroke-width="1.2"/>`;
            if (L.show && z['labels.show'] !== false && (N - 1 - i) % lblEvery === 0)
              svg += `<text x="${x.toFixed(1)}" y="${(y - 7).toFixed(1)}" text-anchor="middle" font-size="${fsL.toFixed(1)}" font-weight="${L.bold ? 700 : 400}" fill="${z['labels.color'] || (L.color && L.color !== '#FFFFFF' ? L.color : '#141414')}">${esc(lfmt(m, q))}</text>`;
          });
        });
        /* área de clique por categoria */
        gs.forEach((g, i) => {
          svg += `<rect class="hit" data-g="${i}" x="${(x0 + step * i).toFixed(1)}" y="${y0}" width="${step.toFixed(1)}" height="${(y1 - y0).toFixed(1)}" fill="transparent"/>`;
          marks.push(g);
        });
      }
      if (horizontal)
        gs.forEach((g, i) => {
          const rowH = (H - top - (VA.show ? 16 : 2)) / N;
          svg += `<rect class="hit" data-g="${i}" x="0" y="${(top + i * rowH).toFixed(1)}" width="${W}" height="${rowH.toFixed(1)}" fill="transparent"/>`;
        });
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="none" role="img" aria-label="${esc(v.n || 'gráfico')}">${svg}</svg>`;
      const dk = canDrill(catE.f);
      el.querySelectorAll('.hit').forEach((r) => {
        const g = gs[+r.dataset.g];
        const rows = [];
        if (ser) ser.forEach((s, si) => isNum(g.s[si]) && rows.push([s.lab, fmt(Y[0].f, g.s[si])]));
        else Y.forEach((m, j) => isNum(g.y[j]) && rows.push([m.d || m.f, fmt(m.f, g.y[j])]));
        Y2.forEach((m, j) => isNum(g.y2[j]) && rows.push([m.d || m.f, fmt(m.f, g.y2[j])]));
        TT.forEach((m, j) => g.tt[j] != null && rows.push([m.d || m.f, fmt(m.f, g.tt[j])]));
        r.style.cursor = 'pointer';
        r.addEventListener('mousemove', (ev) =>
          showTip(
            ev,
            g.lab,
            rows,
            dk ? 'Clique para filtrar · duplo clique para ver o detalhe' : 'Clique para filtrar a página'
          )
        );
        r.addEventListener('mouseleave', hideTip);
        r.addEventListener('click', () => pick(v, catE, g));
        r.addEventListener('dblclick', () => drill(catE, g));
      });
      S.lastGroups[v.i] = { gs, catE };
    }
    const trunc = (s, n) => {
      s = String(s);
      return s.length > n ? s.slice(0, Math.max(1, n - 1)) + '…' : s;
    };

    /* ---------- página ---------- */
    const pg = () => byId[S.page];
    function renderVis(v) {
      const el = cv.querySelector(`.pb-dv[data-i="${v.i}"]`);
      if (!el) return;
      const t0 = Date.now();
      try {
        if (v.t === 'card') card(el, v);
        else if (v.t === 'tableEx') table(el, v);
        else if (v.t === 'pivotTable') pivot(el, v);
        else if (v.t === 'slicer') slicer(el, v);
        else chart(el, v);
      } catch (e) {
        el.innerHTML = '';
        if (opts.debug) throw e;
      }
      if (v.vbg || v.vbd) {
        const bx = el.parentElement,
          c0 = baseCtx(v).c;
        const cg = v.vbg && colorOf(v.vbg, c0),
          cd = v.vbd && colorOf(v.vbd, c0);
        if (cg) bx.style.background = cg;
        if (cd) bx.style.borderColor = cd;
      }
      if (opts.prof) opts.prof(v, Date.now() - t0);
    }
    function renderAll(skip) {
      const p = pg();
      if (!p) return;
      S.lastGroups = {};
      for (const v of p.vis) if (v.i !== skip) renderVis(v);
    }
    const cvW = () => (pg() ? pg().w : 1280);
    function fit() {
      const p = pg();
      if (!p) return;
      const cw = root.clientWidth || opts.width || p.w;
      const whole = Math.min(1, cw / p.w);
      S.canZoom = whole < (opts.minScale || 0) - 0.01;
      S.scale = S.zoom && S.canZoom ? opts.minScale : whole;
      cv.style.width = p.w + 'px';
      cv.style.height = p.h + 'px';
      cv.style.transform = `scale(${S.scale})`;
      cv.style.marginRight = p.w * S.scale - p.w + 'px';
      wrap.classList.toggle('zoomed', !!(S.zoom && S.canZoom));
      const zb = bar.querySelector('[data-act="zoom"]');
      if (zb) {
        zb.hidden = !S.canZoom;
        zb.textContent = S.zoom ? 'Ver inteiro' : 'Ampliar';
        zb.setAttribute('aria-pressed', !!S.zoom);
      }
      wrap.style.height = p.h * S.scale + 'px';
    }
    function tabs() {
      const vis = pages.filter((p) => !p.hidden);
      bar.innerHTML =
        vis
          .map(
            (p) =>
              `<button type="button" class="pbx-tab" data-p="${p.id}" ${p.id === S.page ? 'aria-current="page"' : ''}>${esc(p.id === 'menu' ? 'Início' : p.name)}</button>`
          )
          .join('') +
        (pg() && pg().hidden
          ? `<button type="button" class="pbx-tab ghost" aria-current="page">${esc(pg().name)}</button>`
          : '') +
        `<span class="pbx-sp"></span><button type="button" class="pbx-tab zm" data-act="zoom" aria-pressed="${!!S.zoom}"${S.canZoom ? '' : ' hidden'}>${S.zoom ? 'Ver inteiro' : 'Ampliar'}</button><button type="button" class="pbx-tab" data-act="clear">Limpar filtros</button><button type="button" class="pbx-tab" data-act="tour">${S.tour ? 'Parar demonstração' : 'Ver demonstração'}</button>` +
        (S.tour ? '<span class="pbx-live"><i></i>demonstração automática · toque para explorar</span>' : '');
    }
    bar.addEventListener('click', (e) => {
      const b2 = e.target.closest('button');
      if (!b2) return;
      if (b2.dataset.p) {
        stopTour();
        go(b2.dataset.p);
      } else if (b2.dataset.act === 'clear') {
        S.sel = {};
        S.xf = null;
        S.search = '';
        S.drill = {};
        renderAll();
      } else if (b2.dataset.act === 'tour') S.tour ? stopTour() : startTour();
      else if (b2.dataset.act === 'zoom') {
        S.zoom = !S.zoom;
        stopTour();
        fit();
      }
    });
    function go(id, isDrill) {
      if (!byId[id]) return;
      if (S.page && S.page !== id) S.hist.push(S.page);
      if (!isDrill) S.drill = byId[id].hidden ? S.drill : {};
      S.page = id;
      S.xf = null;
      closePop();
      hideTip();
      const p = pg();
      cv.innerHTML = p.html;
      fit();
      tabs();
      renderAll();
      cv.querySelectorAll('[data-nav]').forEach((n) => {
        const act = () => {
          const t2 = n.dataset.nav;
          if (t2 === '__back') {
            const prev = S.hist.pop();
            if (prev) {
              const tmp = S.hist.slice();
              go(prev);
              S.hist = tmp;
            }
          } else if (t2 === '__clear') {
            S.sel = {};
            S.xf = null;
            S.search = '';
            renderAll();
          } else if (t2 === '__metodo') metodo();
          else go(t2);
        };
        n.addEventListener('click', act);
        n.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            act();
          }
        });
      });
      if (opts.onNav) opts.onNav(id);
    }
    function metodo() {
      const ov = doc.createElement('div');
      ov.className = 'pbx-ov';
      ov.innerHTML = `<div role="dialog" aria-modal="true" aria-label="Como a nota é calculada"><h4>Como a nota é calculada</h4><p>Cada família de modelos recebe uma nota de 0 a 100 em quatro pilares: <b>Liquidez</b> (giro e cobertura, peso 35%), <b>Capital</b> (aging e % acima de 90 dias, 30%), <b>Mercado</b> (participação nas vendas e aderência à praça, 20%) e <b>Rentabilidade</b> (margem, 15%). A nota do estoque é a média das notas, ponderada pelo valor em estoque.</p><p>Faixas: Saudável a partir de 75, Regular 65, Atenção 50, Risco 30 e Crítico abaixo disso. Todos os números deste dashboard são fictícios.</p><button type="button" class="pbx-tab">Fechar</button></div>`;
      ov.addEventListener('click', (e) => {
        if (e.target === ov || e.target.tagName === 'BUTTON') ov.remove();
      });
      wrap.appendChild(ov);
    }
    const onDocClick = (e) => {
        if (S.pop && !S.pop.contains(e.target)) closePop();
      },
      onResize = () => fit();
    doc.addEventListener('click', onDocClick);
    if (win.addEventListener) win.addEventListener('resize', onResize);

    /* ---------- demonstração automática ---------- */
    function startTour() {
      if (S.tour) return;
      S.tour = { step: 0 };
      tabs();
      const order = pages.filter((p) => !p.hidden && p.id !== 'menu').map((p) => p.id);
      const steps = [];
      for (const id of order) {
        steps.push(['page', id]);
        steps.push(['slice', id]);
        steps.push(['pick', id]);
        steps.push(['pick', id]);
        steps.push(['clear', id]);
      }
      const T = (fn, ms) => {
        if (S.tour)
          S.tour.t2 = setTimeout(() => {
            if (S.tour) fn();
          }, ms);
      };
      const next = (ms) => {
        if (S.tour) S.tour.t = setTimeout(run, ms);
      };
      const run = () => {
        if (!S.tour) return;
        const [kind2, id] = steps[S.tour.step % steps.length];
        const n = ++S.tour.step;
        if (kind2 === 'page') {
          curTo(bar.querySelector(`[data-p="${id}"]`));
          T(() => {
            tap();
            if (S.page !== id) go(id);
            S.xf = null;
            S.sel = {};
            renderAll();
            ringOff();
            next(2600);
          }, 700);
        } else if (kind2 === 'clear') {
          curTo(bar.querySelector('[data-act="clear"]'));
          T(() => {
            tap();
            S.xf = null;
            S.sel = {};
            closePop();
            renderAll();
            ringOff();
            next(1400);
          }, 700);
        } else if (kind2 === 'slice') {
          const boxes = [...cv.querySelectorAll('.sl[role="button"]')];
          if (!boxes.length) {
            next(10);
            return;
          }
          const box = boxes[(n * 5) % boxes.length];
          curTo(box);
          T(() => {
            tap();
            box.click();
            T(() => {
              const lis = S.pop
                ? [...S.pop.querySelectorAll('li')].filter((l) => l.dataset.k !== '__all')
                : [];
              if (!lis.length) {
                closePop();
                next(800);
                return;
              }
              const li = lis[(n * 3) % lis.length];
              curTo(li);
              T(() => {
                tap();
                li.click();
                T(() => {
                  closePop();
                  next(2600);
                }, 900);
              }, 700);
            }, 900);
          }, 700);
        } else {
          const cands = Object.entries(S.lastGroups || {}).filter(([, x]) => x.gs.length > 1);
          if (!cands.length) {
            next(10);
            return;
          }
          const [vi, x] = cands[(n * 7) % cands.length];
          const g = x.gs[(n * 3) % x.gs.length];
          const v = pg().vis.find((q) => q.i === +vi);
          const el0 = cv.querySelector(`.pb-dv[data-i="${vi}"]`);
          const hit0 = el0 && el0.querySelectorAll('.hit')[x.gs.indexOf(g)];
          curTo(hit0 || el0);
          T(() => {
            tap();
            S.tourFlash = true;
            pick(v, x.catE, g);
            S.tourFlash = false;
            const el = cv.querySelector(`.pb-dv[data-i="${vi}"]`);
            const box = el && el.closest('.v');
            if (box) {
              const r = rel(box);
              ring.style.left = r.x - 4 + 'px';
              ring.style.top = r.y - 4 + 'px';
              ring.style.width = r.w + 8 + 'px';
              ring.style.height = r.h + 8 + 'px';
              ring.style.opacity = 1;
            }
            const hit = el && el.querySelectorAll('.hit')[x.gs.indexOf(g)];
            if (hit && hit.getBoundingClientRect) {
              const a = hit.getBoundingClientRect();
              hit.dispatchEvent(
                new (win.MouseEvent || Event)('mousemove', {
                  clientX: a.left + a.width / 2,
                  clientY: a.top + a.height / 2,
                  bubbles: true,
                })
              );
            }
            next(3200);
          }, 700);
        }
      };
      S.tour.t = setTimeout(run, 900);
    }
    const ringOff = () => {
      ring.style.opacity = 0;
      hideTip();
    };
    function stopTour() {
      if (!S.tour) return;
      clearTimeout(S.tour.t);
      clearTimeout(S.tour.t2);
      S.tour = null;
      ringOff();
      cur.style.opacity = 0;
      closePop();
      tabs();
    }
    const userStop = (e) => {
      if (e.isTrusted !== false) stopTour();
    };
    wrap.addEventListener('pointerdown', userStop);
    wrap.addEventListener('wheel', userStop, { passive: true });
    wrap.addEventListener('keydown', userStop);

    S.lastGroups = {};
    go(opts.page || (byId.menu ? 'menu' : pages[0].id));
    const reduced = win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (opts.tour && !reduced) startTour();
    return {
      go,
      stopTour,
      startTour,
      state: S,
      renderAll,
      destroy: () => {
        stopTour();
        doc.removeEventListener('click', onDocClick);
        if (win.removeEventListener) win.removeEventListener('resize', onResize);
        root.innerHTML = '';
      },
      fit,
    };
  }
  return { Report, fmt };
})();
