/* e-mail e WhatsApp escondidos dos robôs que varrem o HTML e o repositório.
   Eles ficam embaralhados (texto invertido em base64) e só viram link quando alguém de verdade mexe na página:
   mouse, toque, rolagem ou teclado. Para gerar um código novo: python3 src/build.py --esconder "texto".
   data-gf-link = endereço do link, data-gf-texto = texto que aparece. O modo planilha escuta o evento "contatos". */
(() => {
  const ler = (s) => [...atob(s)].reverse().join('');
  const SINAIS = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'keydown', 'click'];
  let pos = null;
  const abrir = (e) => {
    if (!e.isTrusted) return;
    if (e.type === 'pointermove') {
      /* o navegador manda um movimento falso quando a página carrega: só vale se o mouse mudar de lugar */
      const p = e.clientX + ',' + e.clientY;
      if (pos === null || pos === p) return void (pos = p);
    }
    SINAIS.forEach((n) => removeEventListener(n, abrir, true));
    document.querySelectorAll('[data-gf-link]').forEach((a) => {
      a.href = ler(a.dataset.gfLink);
      a.removeAttribute('data-gf-link');
    });
    document.querySelectorAll('[data-gf-texto]').forEach((t) => {
      t.textContent = ler(t.dataset.gfTexto);
      t.removeAttribute('data-gf-texto');
    });
    document.dispatchEvent(new CustomEvent('contatos', { detail: ler }));
  };
  SINAIS.forEach((n) => addEventListener(n, abrir, { capture: true, passive: true }));
})();
{
  const D = JSON.parse(document.getElementById('dados').textContent);
  const SH = D.sheets,
    BY = {};
  SH.forEach((s) => (BY[s.id] = s));
  const $ = (id) => document.getElementById(id);
  const sheet = $('sheet'),
    wrap = $('wrap');
  let lang = 'pt';
  try {
    const v = localStorage.getItem('gf-lang');
    lang = v === 'pt' || v === 'en' ? v : 'pt';
  } catch (e) {}
  const st = {
    cur: 'inicio',
    showF: false,
    grid: true,
    heads: true,
    zoom: 100,
    mob: innerWidth < 720,
    rtab: 'home',
    sel: null,
    anc: null,
  };
  const U = {
    pt: {
      home: 'Página Inicial',
      file: 'Arquivo',
      form: 'Fórmulas',
      view: 'Exibir',
      help: 'Ajuda',
      nav: 'Navegar',
      go: 'Ir para projeto',
      lng: 'Idioma',
      talk: 'Falar comigo',
      ini: 'Início',
      about: 'Sobre mim',
      proj: 'Projetos',
      cont: 'Contato',
      showf: 'Mostrar fórmulas',
      names: 'Gerenciador de nomes',
      reset: 'Restaurar valores',
      calc: 'Cálculo',
      grid: 'Linhas de grade',
      heads: 'Títulos',
      zoom: 'Zoom',
      show: 'Mostrar',
      site: 'Ver a versão site',
      info: 'Informações',
      infot:
        'Uma versão extra do portfólio, montada como planilha. Os números internos dos relatórios e dashboards são inventados.',
      ready: 'Pronto',
      edit: 'Editar',
      copied: 'Código copiado',
      nocopy: 'Não deu para copiar aqui',
      fic: 'Dados fictícios nos relatórios e dashboards',
      avg: 'Média',
      cnt: 'Contagem',
      sum: 'Soma',
      all: '(Selecionar tudo)',
      ok: 'OK',
      cancel: 'Cancelar',
      filt: 'Filtrar',
      sub: ' · somente leitura · relatórios e dashboards com dados fictícios',
      pick: 'Escolha um projeto',
      nbl: 'Caixa de nome',
      lbl: 'Imagem ampliada',
      close: 'Fechar',
      prev: 'Aba anterior',
      next: 'Próxima aba',
      zin: 'Aumentar zoom',
      zout: 'Diminuir zoom',
      helpt:
        'Clique numa célula para ver a fórmula na barra de cima. Use as setas para andar pela planilha e <kbd>Shift</kbd> com clique ou setas para somar um intervalo na barra de status. <kbd>Ctrl</kbd>+<kbd>PgDn</kbd> e <kbd>Ctrl</kbd>+<kbd>PgUp</kbd> trocam de aba, e <kbd>Ctrl</kbd>+<kbd>`</kbd> mostra as fórmulas. As células amarelas aceitam números.',
    },
    en: {
      home: 'Home',
      file: 'File',
      form: 'Formulas',
      view: 'View',
      help: 'Help',
      nav: 'Navigate',
      go: 'Go to project',
      lng: 'Language',
      talk: 'Get in touch',
      ini: 'Home',
      about: 'About me',
      proj: 'Projects',
      cont: 'Contact',
      showf: 'Show formulas',
      names: 'Name manager',
      reset: 'Reset values',
      calc: 'Calculation',
      grid: 'Gridlines',
      heads: 'Headings',
      zoom: 'Zoom',
      show: 'Show',
      site: 'See the website version',
      info: 'Info',
      infot:
        'An extra version of the portfolio, built as a spreadsheet. The numbers inside the reports and dashboards are made up.',
      ready: 'Ready',
      edit: 'Edit',
      copied: 'Code copied',
      nocopy: 'Copying is not available here',
      fic: 'Fictional data in the reports and dashboards',
      avg: 'Average',
      cnt: 'Count',
      sum: 'Sum',
      all: '(Select all)',
      ok: 'OK',
      cancel: 'Cancel',
      filt: 'Filter',
      sub: ' · read-only · reports and dashboards with fictional data',
      pick: 'Pick a project',
      nbl: 'Name box',
      lbl: 'Enlarged image',
      close: 'Close',
      prev: 'Previous tab',
      next: 'Next tab',
      zin: 'Zoom in',
      zout: 'Zoom out',
      helpt:
        'Click a cell to see its formula in the bar above. Use the arrow keys to move around and <kbd>Shift</kbd> with a click or the arrows to sum a range in the status bar. <kbd>Ctrl</kbd>+<kbd>PgDn</kbd> and <kbd>Ctrl</kbd>+<kbd>PgUp</kbd> switch tabs, and <kbd>Ctrl</kbd>+<kbd>`</kbd> shows the formulas. The yellow cells accept numbers.',
    },
  };
  const u = (k) => U[lang][k];
  const tr = (x) => (x == null ? '' : typeof x === 'object' ? (x[lang] ?? x.pt) : String(x));
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const colL = (i) => {
    let s = '';
    while (i > 0) {
      const m = (i - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      i = (i - 1 - m) / 26;
    }
    return s;
  };
  const nf = (v, d = 0) =>
    Number(v).toLocaleString(lang === 'pt' ? 'pt-BR' : 'en-US', {
      minimumFractionDigits: d,
      maximumFractionDigits: d,
    });
  const BANDS = [
    ['Crítico', 'Critical', '#f8696b'],
    ['Risco', 'At risk', '#fbaa77'],
    ['Atenção', 'Warning', '#ffeb84'],
    ['Regular', 'Fair', '#b1d580'],
    ['Saudável', 'Healthy', '#63be7b'],
  ];
  const band = (x) => (x >= 75 ? 4 : x >= 65 ? 3 : x >= 50 ? 2 : x >= 30 ? 1 : 0);
  const V = {},
    V0 = {},
    FL = {},
    GO = {};
  SH.forEach((s) => {
    V[s.id] = {};
    FL[s.id] = {};
    GO[s.id] = {};
    s.cells.forEach((c) => {
      if (c.id && (c.k === 'in' || c.k === 'num' || c.k === 'td')) V[s.id][c.id] = c.v;
    });
    V0[s.id] = { ...V[s.id] };
  });
  const CF = {
    avg: (c, v) => c.a.reduce((s, i) => s + v[i], 0) / c.a.length,
    diff: (c, v) => v[c.a[0]] - v[c.a[1]],
    mul: (c, v) => v[c.a[0]] * v[c.a[1]],
    sum: (c, v) => c.a.reduce((s, i) => s + v[i], 0),
    sumprod: (c, v) => c.a.reduce((s, i, k) => s + v[i] * v[c.w[k]], 0),
    band: (c, v) => band(v[c.a[0]]),
  };
  const anos = () => Math.max(0, new Date().getFullYear() - 2024);
  function calcAll(s) {
    const v = V[s.id];
    s.cells.forEach((c) => {
      if (c.k === 'calc') {
        const r = CF[c.fn](c, v);
        if (c.id) v[c.id] = r;
        c._v = r;
      }
    });
  }
  function cval(c) {
    if (c.k === 'calc') {
      if (c.fn === 'band') return tr({ pt: BANDS[c._v][0], en: BANDS[c._v][1] });
      const x = c._v;
      return c.pct ? nf(x * 100) + '%' : (c.sign && x > 0 ? '+' : '') + nf(x, c.dec || 0);
    }
    if (c.k === 'num') return c.pct ? nf(c.v * 100) + '%' : nf(c.v);
    if (c.k === 'in') return nf(V[st.cur][c.id], c.dec || 0);
    if (c.k === 'kpi') return c.fn === 'anos' ? anos() + '+' : tr(c.v);
    return tr(c.v);
  }
  let G = null;
  function hiddenRows(s) {
    const h = new Set();
    for (const k in s.filters) {
      const al = FL[s.id][k];
      if (!al) continue;
      for (const r in s.filters[k]) if (!al.has(s.filters[k][r])) h.add(+r);
    }
    s.groups.forEach((g, i) => {
      if (!GO[s.id][i]) for (let r = g.from; r <= g.to; r++) h.add(r);
    });
    return h;
  }
  function layout(s) {
    const mob = st.mob,
      hid = hiddenRows(s);
    const cells = s.cells.filter((c) => !hid.has(c.r) && !(mob && c.m === 0));
    const maxR = Math.max(...s.cells.map((c) => c.r + (c.rs || 1) - 1));
    const L = [],
      lines = [];
    if (!mob) {
      const rm = {};
      for (let r = 1; r <= maxR + 14; r++) {
        if (hid.has(r)) continue;
        lines.push({ cls: s.rows[r] || '' });
        rm[r] = lines.length;
      }
      cells.forEach((c) => {
        let rs = 0;
        for (let r = c.r; r < c.r + (c.rs || 1); r++) if (!hid.has(r)) rs++;
        L.push({ c, gr: rm[c.r], gc: c.c, rs: Math.max(1, rs), cs: c.cs || 1 });
      });
      return { L, lines, ncol: 13, c0: 2, c1: 12 };
    }
    const by = new Map();
    cells.forEach((c) => {
      const k = c.mr ?? c.r;
      if (!by.has(k)) by.set(k, []);
      by.get(k).push(c);
    });
    const keys = [
      ...new Set(
        [...Array(maxR).keys()]
          .map((i) => i + 1)
          .filter((r) => !hid.has(r))
          .concat([...by.keys()])
      ),
    ].sort((a, b) => a - b);
    let pe = false;
    lines.push({ cls: '' });
    for (const k of keys) {
      const cs = (by.get(k) || []).sort((a, b) => a.c - b.c);
      const cls = s.rows[k] || '';
      if (!cs.length) {
        if (!pe) lines.push({ cls: '' });
        pe = true;
        continue;
      }
      pe = false;
      let col = 1,
        ln = 0;
      for (const c of cs) {
        const w0 = c.cs || 1;
        const w = Math.max(1, Math.min(4, c.m ?? (w0 >= 4 ? 4 : w0 >= 3 ? 2 : w0)));
        if (!ln || col + w > 5) {
          lines.push({ cls });
          ln = lines.length;
          col = 1;
        }
        L.push({ c, gr: ln, gc: col, rs: 1, cs: w });
        col += w;
      }
    }
    for (let i = 0; i < 10; i++) lines.push({ cls: '' });
    return { L, lines, ncol: 4, c0: 1, c1: 4 };
  }
  function hl(code) {
    const re = /("[^"\n]*"|'[^'\n]*')|\b(\d+(?:\.\d+)?)\b|\b([A-Z][A-Z_]*[A-Z])\b/g;
    let o = '',
      i = 0,
      m;
    while ((m = re.exec(code))) {
      o += esc(code.slice(i, m.index));
      o += m[1]
        ? '<span class="st">' + esc(m[1]) + '</span>'
        : m[2]
          ? '<span class="nu">' + m[2] + '</span>'
          : '<span class="kw">' + m[3] + '</span>';
      i = re.lastIndex;
    }
    return o + esc(code.slice(i));
  }
  function fsub(f) {
    return f.replace(/\{(\w+)(?::(\w+))?\}/g, (m, a, b) => {
      const A = G.AD[a] || a;
      if (!b) return A;
      const B = G.AD[b] || b;
      return A + ':' + B;
    });
  }
  function ftext(c) {
    return c.f
      ? fsub(tr(c.f))
      : c.k === 'img'
        ? '=IMAGEM("' + c.src + '")'.replace('IMAGEM', lang === 'pt' ? 'IMAGEM' : 'IMAGE')
        : c.k === 'in' || c.k === 'num' || c.k === 'calc' || c.k === 'kpi'
          ? cval(c).replace(/\.(?=\d{3})/g, lang === 'pt' ? '' : '.')
          : c.k === 'code'
            ? c.v
            : tr(c.v);
  }
  function inner(c) {
    const v = tr(c.v);
    const s = st.cur;
    switch (c.k) {
      case 'h1': {
        if (c.hl) {
          const h = tr(c.hl),
            k = v.indexOf(h);
          if (k >= 0) return esc(v.slice(0, k)) + '<em>' + esc(h) + '</em>' + esc(v.slice(k + h.length));
        }
        return esc(v);
      }
      case 'th':
        return (
          '<span>' +
          esc(v) +
          '</span>' +
          (c.filt
            ? '<button type="button" class="flt' +
              (FL[s][c.filt] ? ' on' : '') +
              '" data-flt="' +
              c.filt +
              '" aria-label="' +
              u('filt') +
              ' ' +
              esc(v) +
              '">' +
              (FL[s][c.filt] ? '⏷' : '▼') +
              '</button>'
            : '')
        );
      case 'td':
        return (
          (c.dot ? '<i class="dot" style="background:' + c.dot + '"></i>' : '') +
          (c.cod ? '<span data-gf-texto="' + c.cod + '">' : '<span>') +
          esc(v) +
          (c.sub ? '<small class="sub">' + esc(tr(c.sub)) + '</small>' : '') +
          '</span>'
        );
      case 'chip':
        return '<span>' + esc(v) + '</span>';
      case 'a': {
        const h = c.go ? '#' + c.go : c.href;
        const ex = c.href ? ' target="_blank" rel="noopener"' : '';
        return (
          (c.lab ? '<small>' + esc(tr(c.lab)) + '</small>' : '') +
          '<a href="' +
          esc(h) +
          '"' +
          (c.cod ? ' data-gf-link="' + c.cod + '"' : '') +
          ex +
          '>' +
          esc(v) +
          '</a>' +
          (c.sub ? '<small class="sub">' + esc(tr(c.sub)) + '</small>' : '')
        );
      }
      case 'btn':
        return '<a class="btn" href="#' + c.go + '">' + esc(v) + '</a>';
      case 'kpi':
        return '<b class="kv">' + cval(c) + '</b><span>' + esc(tr(c.lab)) + '</span>';
      case 'chart':
        return (
          '<div class="cbox" data-chart="' +
          c.chart +
          '"><b>' +
          esc(v) +
          '</b><svg role="img" aria-label="' +
          esc(v) +
          '"></svg></div>'
        );
      case 'img':
        return (
          '<figure><img src="' +
          esc(c.src) +
          '" alt="' +
          esc(v) +
          '" loading="lazy">' +
          (c.cap
            ? '<figcaption><span>' +
              esc(tr(c.cap)) +
              '</span>' +
              (c.go
                ? '<a href="#' + c.go + '">' + (lang === 'pt' ? 'Abrir aba' : 'Open tab') + ' ▸</a>'
                : '') +
              '</figcaption>'
            : '') +
          '</figure>'
        );
      case 'in':
        return (
          '<input type="text" inputmode="decimal" value="' +
          cval(c) +
          '" data-id="' +
          c.id +
          '" aria-label="' +
          esc(tr(c.aria)) +
          '">'
        );
      case 'calc':
      case 'num':
        return '<span>' + cval(c) + '</span>';
      case 'bar': {
        const x = V[s][c.a];
        return (
          '<span class="db" role="img" aria-label="' +
          nf(x) +
          '"><i style="width:' +
          Math.max(0, Math.min(100, x)) +
          '%"></i></span>'
        );
      }
      case 'leg':
        return '<span>' + esc(v) + '</span><small>' + esc(tr(c.sub)) + '</small>';
      case 'code':
        return hl(c.v) || '&nbsp;';
      case 'copy':
        return '<button type="button" class="cp">' + esc(v) + '</button>';
      case 'grp': {
        const o = !!GO[s][c.g];
        return (
          '<button type="button" class="gb" data-g="' +
          c.g +
          '" aria-expanded="' +
          o +
          '">' +
          esc(tr(o ? c.alt : c.v)) +
          '</button>'
        );
      }
      default:
        return c.pin ? '<span>' + '<svg class="cpin" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>' + esc(v) + '</span>' : esc(v);
    }
  }
  function build(base, need) {
    const s = BY[st.cur];
    const st0 = [0];
    for (let i = 0; i < base.lines.length; i++) st0.push(st0[i] + need[i]);
    const lines = [];
    base.lines.forEach((l, i) => {
      for (let k = 0; k < need[i]; k++) lines.push({ num: lines.length + 1, cls: l.cls, lg: i });
    });
    const L = base.L.map((p) => {
      let rs = 0;
      for (let i = p.gr - 1; i < p.gr - 1 + p.rs; i++) rs += need[i];
      return { c: p.c, gr: st0[p.gr - 1] + 1, gc: p.gc, rs, cs: p.cs, lgr: p.gr, lrs: p.rs };
    });
    L.sort((a, b) => a.gr - b.gr || a.gc - b.gc);
    const { ncol, c0, c1 } = base,
      occ = {},
      AD = {};
    L.forEach((p, i) => {
      p.i = i;
      for (let r = p.gr; r < p.gr + p.rs; r++) for (let c = p.gc; c < p.gc + p.cs; c++) occ[r + ',' + c] = p;
      if (p.c.id) AD[p.c.id] = colL(p.gc) + p.gr;
    });
    G = { L, lines, ncol, occ, AD };
    const fr = new Set();
    for (const k in s.filters) if (FL[s.id][k]) for (const r in s.filters[k]) fr.add(+r);
    const fill = (cls) => (cls && !/0$/.test(cls) ? ' ' + cls : '');
    const h = ['<div class="cn" aria-hidden="true" style="grid-area:1/1"></div>'];
    for (let c = 1; c <= ncol; c++)
      h.push(
        '<div class="ch" aria-hidden="true" data-c="' +
          c +
          '" style="grid-area:1/' +
          (c + 1) +
          '">' +
          colL(c) +
          '</div>'
      );
    lines.forEach((l, i) => {
      const gr = i + 2;
      h.push(
        '<div class="rh" aria-hidden="true" data-r="' +
          (i + 1) +
          '" style="grid-area:' +
          gr +
          '/1">' +
          l.num +
          '</div>'
      );
      for (let c = 1; c <= ncol; c++)
        if (!occ[i + 1 + ',' + c])
          h.push(
            '<div class="x' +
              (c >= c0 && c <= c1 ? fill(l.cls) : '') +
              '" aria-hidden="true" data-g="' +
              (i + 1) +
              ',' +
              c +
              '" style="grid-area:' +
              gr +
              '/' +
              (c + 1) +
              '"></div>'
          );
    });
    L.forEach((p) => {
      const c = p.c;
      const lc = base.lines[p.lgr - 1].cls;
      const cls =
        'q k-' + c.k + (c.cls ? ' ' + c.cls : '') + (c.k !== 'th' ? fill(lc) : '') + (c.ph ? ' ph' : '');
      let sty = 'grid-area:' + (p.gr + 1) + '/' + (p.gc + 1) + '/span ' + p.rs + '/span ' + p.cs;
      const hh = st.mob ? c.mh || c.h : c.h;
      if (hh && (c.k === 'img' || c.k === 'chart')) sty += ';--h:' + hh + 'px';
      if (c.k === 'leg') sty += ';background:' + BANDS[c.b][2];
      if (c.k === 'calc' && c.fn === 'band') sty += ';background:' + BANDS[c._v][2] + ';color:#1f1f1f';
      const ff = c.f ? ' data-f="1"' : '';
      const plain = c.f && c.k !== 'in' && c.k !== 'img' && c.k !== 'chart';
      const fs = plain ? '<span class="fs">' + esc(fsub(tr(c.f))) + '</span>' : '';
      const note = c.note
        ? '<i class="tri" aria-hidden="true"></i><span class="nt" role="note">' + esc(tr(c.note)) + '</span>'
        : '';
      const body = plain ? '<div class="fv">' + inner(c) + '</div>' : inner(c);
      h.push(
        '<div class="' +
          cls +
          '" data-i="' +
          p.i +
          '"' +
          ff +
          (c.id ? ' data-cid="' + c.id + '"' : '') +
          ' style="' +
          sty +
          '">' +
          body +
          fs +
          note +
          '</div>'
      );
    });
    sheet.innerHTML = h.join('');
  }
  function measure(base) {
    const need = base.lines.map(() => 1);
    const rh = sheet.querySelector('.rh');
    if (!rh) return need;
    const unit = rh.getBoundingClientRect().height || 1;
    const multi = [];
    G.L.forEach((p) => {
      const e = sheet.querySelector('[data-i="' + p.i + '"]');
      if (!e) return;
      const n = Math.max(1, Math.ceil(e.getBoundingClientRect().height / unit - 0.12));
      if (p.lrs === 1) need[p.lgr - 1] = Math.max(need[p.lgr - 1], n);
      else multi.push([p, n]);
    });
    multi.forEach(([p, n]) => {
      let t = 0;
      for (let i = p.lgr - 1; i < p.lgr - 1 + p.lrs; i++) t += need[i];
      if (t < n) need[p.lgr + p.lrs - 2] += n - t;
    });
    return need;
  }
  function render(keepScroll) {
    const s = BY[st.cur];
    calcAll(s);
    const base = layout(s);
    sheet.className =
      (st.mob ? 'm' : 'd') +
      (st.grid ? '' : ' nog') +
      (st.heads ? '' : ' noh') +
      (st.showF ? ' showf' : '') +
      ' meas';
    sheet.style.zoom = st.zoom / 100;
    build(
      base,
      base.lines.map(() => 1)
    );
    const need = measure(base);
    sheet.classList.remove('meas');
    build(base, need);
    drawCharts();
    if (!keepScroll) {
      wrap.scrollTop = 0;
      wrap.scrollLeft = 0;
    }
    const first =
      st.selKeep && elAt(st.selKeep.r, st.selKeep.c)
        ? st.selKeep
        : G.L[0]
          ? { r: G.L[0].gr, c: G.L[0].gc }
          : { r: 1, c: 1 };
    st.selKeep = null;
    select(first.r, first.c, false, true);
    nameOpts();
  }
  function elAt(r, c) {
    const p = G.occ[r + ',' + c];
    return p
      ? sheet.querySelector('[data-i="' + p.i + '"]')
      : sheet.querySelector('[data-g="' + r + ',' + c + '"]');
  }
  function pAt(r, c) {
    return G.occ[r + ',' + c] || null;
  }
  function clearSel() {
    sheet.querySelectorAll('.sel,.inr,.hl').forEach((e) => e.classList.remove('sel', 'inr', 'hl'));
  }
  function select(r, c, ext, quiet) {
    r = Math.max(1, Math.min(G.lines.length, r));
    c = Math.max(1, Math.min(G.ncol, c));
    const p = pAt(r, c);
    if (p) {
      r = p.gr;
      c = p.gc;
    }
    if (!ext) st.anc = { r, c };
    st.sel = { r, c };
    clearSel();
    const a = st.anc,
      r0 = Math.min(a.r, r),
      r1 = Math.max(a.r, r),
      c0 = Math.min(a.c, c),
      c1 = Math.max(a.c, c);
    const multi = r0 !== r1 || c0 !== c1;
    const seen = new Set();
    let n = 0,
      sum = 0,
      cnt = 0;
    for (let i = r0; i <= r1; i++)
      for (let j = c0; j <= c1; j++) {
        const q = pAt(i, j);
        const e = elAt(i, j);
        if (!e) continue;
        if (multi) e.classList.add('inr');
        if (q && !seen.has(q.i)) {
          seen.add(q.i);
          cnt++;
          const x = numOf(q.c);
          if (x != null) {
            n++;
            sum += x;
          }
        }
        const ch = sheet.querySelector('.ch[data-c="' + j + '"]');
        ch && ch.classList.add('hl');
        const rh = sheet.querySelector('.rh[data-r="' + i + '"]');
        rh && rh.classList.add('hl');
      }
    const e = elAt(r, c);
    e && e.classList.add('sel');
    $('agg').innerHTML =
      multi && n > 1
        ? '<span>' +
          u('avg') +
          ': ' +
          nf(sum / n, 1) +
          '</span><span>' +
          u('cnt') +
          ': ' +
          cnt +
          '</span><span>' +
          u('sum') +
          ': ' +
          nf(sum, 1) +
          '</span>'
        : '';
    const addr = colL(c) + r;
    st.addr = addr;
    $('fbar').textContent = p ? ftext(p.c) : '';
    nameOpts(p && p.c.nm ? p.c.nm : addr);
    if (!quiet && e) e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  function numOf(c) {
    if (c.k === 'in') return V[st.cur][c.id];
    if (c.k === 'calc' && c.fn !== 'band') return c._v;
    if (c.k === 'num') return c.v;
    if (c.k === 'kpi') return c.fn === 'anos' ? anos() : typeof c.v === 'number' ? c.v : null;
    return null;
  }
  function nameOpts(cur) {
    const nb = $('nbox');
    const s = BY[st.cur];
    const names = s.cells.filter((c) => c.nm && !hiddenRows(s).has(c.r));
    cur = cur || st.addr || 'A1';
    nb.innerHTML =
      '<option value="">' +
      esc(cur) +
      '</option>' +
      names
        .filter((c) => c.nm !== cur)
        .map((c) => '<option value="' + c.nm + '">' + c.nm + '</option>')
        .join('');
    nb.value = '';
  }
  $('nbox').addEventListener('change', (e) => {
    const s = BY[st.cur];
    const c = s.cells.find((x) => x.nm === e.target.value);
    if (!c) return;
    const p = G.L.find((p) => p.c === c);
    if (p) select(p.gr, p.gc);
  });
  function refresh() {
    const s = BY[st.cur];
    calcAll(s);
    G.L.forEach((p) => {
      const c = p.c;
      if (c.k !== 'calc' && c.k !== 'bar') return;
      const e = sheet.querySelector('[data-i="' + p.i + '"]');
      if (!e) return;
      const t = e.querySelector('.fv') || e;
      if (c.k === 'calc') {
        t.innerHTML = inner(c);
        if (c.fn === 'band') e.style.background = BANDS[c._v][2];
      } else t.innerHTML = inner(c);
    });
    drawCharts();
    if (st.sel) {
      const p = pAt(st.sel.r, st.sel.c);
      if (p && p.c.k !== 'in') $('fbar').textContent = ftext(p.c);
    }
  }
  const SVG = 'http://www.w3.org/2000/svg';
  let RO = null;
  function drawCharts() {
    if (RO) RO.disconnect();
    RO = new ResizeObserver((es) => es.forEach((en) => draw(en.target)));
    sheet.querySelectorAll('.cbox').forEach((b) => {
      draw(b);
      RO.observe(b);
    });
  }
  function draw(b) {
    const svg = b.querySelector('svg');
    const W = svg.clientWidth,
      H = svg.clientHeight;
    if (!W || !H) return;
    const p = G.L[+b.closest('.q').dataset.i];
    if (!p) return;
    const c = p.c;
    const s = BY[st.cur];
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    let o = '';
    if (b.dataset.chart === 'cap') {
      const caps = s.caps;
      const mx = Math.max(...caps.map((k) => k.q));
      const lw = Math.min(130, W * 0.48);
      const rh = H / caps.length;
      caps.forEach((k, i) => {
        const y = i * rh;
        const bw = ((W - lw - 26) * k.q) / mx;
        const on = !FL[s.id].cap || FL[s.id].cap.has(k.k);
        o +=
          '<g class="cb" data-k="' +
          k.k +
          '" style="cursor:pointer" tabindex="0" role="button" aria-label="' +
          esc(tr(k.n)) +
          ': ' +
          k.q +
          '"><rect x="0" y="' +
          y +
          '" width="' +
          W +
          '" height="' +
          rh +
          '" fill="transparent"/>' +
          '<text x="' +
          (lw - 6) +
          '" y="' +
          (y + rh / 2 + 4) +
          '" text-anchor="end">' +
          esc(tr(k.n)) +
          '</text>' +
          '<rect x="' +
          lw +
          '" y="' +
          (y + rh * 0.2) +
          '" width="' +
          Math.max(2, bw) +
          '" height="' +
          rh * 0.6 +
          '" fill="' +
          k.cor +
          '" opacity="' +
          (on ? 1 : 0.3) +
          '"/>' +
          '<text class="vl" x="' +
          (lw + bw + 5) +
          '" y="' +
          (y + rh / 2 + 4) +
          '">' +
          k.q +
          '</text></g>';
      });
    } else {
      const v = V[s.id];
      const ys = c.a.map((i) => v[i]);
      const lab = c.a.map((i, k) => 'S' + (39 + k));
      let lo = Math.floor(Math.min(...ys) / 10) * 10,
        hi = Math.ceil(Math.max(...ys) / 10) * 10;
      if (hi === lo) hi = lo + 10;
      const L0 = 30,
        R0 = 12,
        T0 = 10,
        B0 = 22,
        w = W - L0 - R0,
        h = H - T0 - B0;
      const X = (i) => L0 + w * (ys.length < 2 ? 0.5 : i / (ys.length - 1)),
        Y = (y) => T0 + h * (1 - (y - lo) / (hi - lo));
      const step = hi - lo <= 30 ? 5 : 10;
      for (let t = lo; t <= hi; t += step)
        o +=
          '<line class="gl" x1="' +
          L0 +
          '" x2="' +
          (W - R0) +
          '" y1="' +
          Y(t) +
          '" y2="' +
          Y(t) +
          '"/><text x="' +
          (L0 - 6) +
          '" y="' +
          (Y(t) + 4) +
          '" text-anchor="end">' +
          t +
          '</text>';
      const ev = Math.max(1, Math.ceil(ys.length / Math.max(2, Math.floor(w / 44))));
      lab.forEach((l, i) => {
        if (i % ev === 0 || i === ys.length - 1)
          o += '<text x="' + X(i) + '" y="' + (H - 6) + '" text-anchor="middle">' + l + '</text>';
      });
      o +=
        '<polyline fill="none" stroke="#107c41" stroke-width="2.5" points="' +
        ys.map((y, i) => X(i) + ',' + Y(y)).join(' ') +
        '"/>';
      ys.forEach((y, i) => {
        o +=
          '<circle cx="' +
          X(i) +
          '" cy="' +
          Y(y) +
          '" r="4.5" fill="' +
          BANDS[band(y)][2] +
          '" stroke="#107c41" stroke-width="1.5" data-t="' +
          lab[i] +
          ': ' +
          nf(y, 1) +
          '"/><circle cx="' +
          X(i) +
          '" cy="' +
          Y(y) +
          '" r="14" fill="transparent" data-t="' +
          lab[i] +
          ': ' +
          nf(y, 1) +
          '"/>';
      });
      const li = ys.length - 1;
      o +=
        '<text class="vl" x="' +
        X(li) +
        '" y="' +
        (Y(ys[li]) - 10) +
        '" text-anchor="end">' +
        nf(ys[li], 1) +
        '</text>';
    }
    svg.innerHTML = o;
  }
  const tip = $('tip');
  sheet.addEventListener('pointermove', (e) => {
    const t = e.target.closest('[data-t]');
    if (!t) {
      tip.hidden = true;
      return;
    }
    tip.textContent = t.dataset.t;
    tip.hidden = false;
    tip.style.left = e.clientX + 12 + 'px';
    tip.style.top = e.clientY - 28 + 'px';
  });
  sheet.addEventListener('pointerleave', () => (tip.hidden = true));
  function setCapFilter(k) {
    const s = BY[st.cur];
    const cur = FL[s.id].cap;
    FL[s.id].cap = cur && cur.size === 1 && cur.has(k) ? null : new Set([k]);
    render(true);
    const p = G.L.find((p) => p.c.k === 'th' && p.c.filt === 'cap');
    if (p) select(p.gr, p.gc);
  }
  sheet.addEventListener('click', (e) => {
    const cb = e.target.closest('.cb');
    if (cb) {
      setCapFilter(cb.dataset.k);
      return;
    }
    const fl = e.target.closest('.flt');
    if (fl) {
      openFilter(fl);
      return;
    }
    const gb = e.target.closest('.gb');
    if (gb) {
      const s = st.cur,
        g = +gb.dataset.g;
      GO[s][g] = !GO[s][g];
      const sel = st.sel;
      st.selKeep = sel;
      render(true);
      return;
    }
    const cp = e.target.closest('.cp');
    if (cp) {
      const p = G.L[+cp.closest('.q').dataset.i];
      try {
        navigator.clipboard.writeText(p.c.code).then(
          () => flash(u('copied')),
          () => flash(u('nocopy'))
        );
      } catch (x) {
        flash(u('nocopy'));
      }
    }
    const q = e.target.closest('.q,.x');
    if (!q) return;
    let r, c;
    if (q.classList.contains('x')) {
      [r, c] = q.dataset.g.split(',').map(Number);
    } else {
      const p = G.L[+q.dataset.i];
      r = p.gr;
      c = p.gc;
      if (p.c.k === 'img' && e.target.tagName === 'IMG') {
        select(r, c);
        openLb(p.c);
        return;
      }
    }
    select(r, c, e.shiftKey);
  });
  sheet.addEventListener('keydown', (e) => {
    const cb = e.target.closest('.cb');
    if (cb && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      setCapFilter(cb.dataset.k);
    }
  });
  function flash(t) {
    $('stat').textContent = t;
    clearTimeout(flash.t);
    flash.t = setTimeout(() => ($('stat').textContent = u('ready')), 2200);
  }
  function parseNum(t) {
    t = String(t).trim();
    if (lang === 'pt') t = t.replace(/\./g, '').replace(',', '.');
    else t = t.replace(/,/g, '');
    return parseFloat(t);
  }
  sheet.addEventListener('focusin', (e) => {
    if (e.target.matches('.k-in input')) {
      const p = G.L[+e.target.closest('.q').dataset.i];
      select(p.gr, p.gc, false, true);
      $('stat').textContent = u('edit');
    }
  });
  sheet.addEventListener('input', (e) => {
    const i = e.target;
    if (!i.matches('.k-in input')) return;
    const p = G.L[+i.closest('.q').dataset.i];
    let x = parseNum(i.value);
    if (isNaN(x)) return;
    if (p.c.min != null) x = Math.max(p.c.min, x);
    if (p.c.max != null) x = Math.min(p.c.max, x);
    V[st.cur][p.c.id] = x;
    $('fbar').textContent = nf(x, p.c.dec || 0);
    refresh();
  });
  sheet.addEventListener('focusout', (e) => {
    const i = e.target;
    if (!i.matches('.k-in input')) return;
    const p = G.L[+i.closest('.q').dataset.i];
    i.value = cval(p.c);
    $('stat').textContent = u('ready');
  });
  function openLb(c) {
    const lb = $('lb');
    $('lbi').src = c.src;
    $('lbi').alt = tr(c.v);
    $('lbc').textContent = tr(c.v);
    lb.hidden = false;
    lb._ret = document.activeElement;
    $('lbx').focus();
  }
  function closeLb() {
    const lb = $('lb');
    if (lb.hidden) return;
    lb.hidden = true;
    lb._ret && lb._ret.focus && lb._ret.focus();
  }
  $('lbx').onclick = closeLb;
  $('lb').addEventListener('click', (e) => {
    if (e.target.id === 'lb') closeLb();
  });
  function openFilter(btn) {
    const s = BY[st.cur],
      k = btn.dataset.flt;
    const fm = $('fm');
    const caps = s.caps;
    const cur = FL[s.id][k];
    fm.innerHTML =
      '<label><input type="checkbox" id="fall"' +
      (!cur ? ' checked' : '') +
      '> ' +
      u('all') +
      '</label>' +
      caps
        .map(
          (x) =>
            '<label><input type="checkbox" class="fc" value="' +
            x.k +
            '"' +
            (!cur || cur.has(x.k) ? ' checked' : '') +
            '> ' +
            esc(tr(x.n)) +
            ' (' +
            x.q +
            ')</label>'
        )
        .join('') +
      '<div class="fa"><button type="button" class="ok">' +
      u('ok') +
      '</button><button type="button" class="no">' +
      u('cancel') +
      '</button></div>';
    fm.setAttribute('aria-label', u('filt'));
    const r = btn.getBoundingClientRect();
    fm.hidden = false;
    fm.style.left = Math.max(8, Math.min(innerWidth - fm.offsetWidth - 8, r.left)) + 'px';
    fm.style.top = r.bottom + 4 + scrollY + 'px';
    fm.querySelector('input').focus();
    fm.querySelector('#fall').onchange = (e) =>
      fm.querySelectorAll('.fc').forEach((c) => (c.checked = e.target.checked));
    fm.querySelectorAll('.fc').forEach(
      (c) =>
        (c.onchange = () => {
          fm.querySelector('#fall').checked = [...fm.querySelectorAll('.fc')].every((x) => x.checked);
        })
    );
    fm.querySelector('.no').onclick = () => {
      fm.hidden = true;
      btn.focus();
    };
    fm.querySelector('.ok').onclick = () => {
      const ch = [...fm.querySelectorAll('.fc')].filter((x) => x.checked).map((x) => x.value);
      FL[s.id][k] = ch.length === caps.length ? null : new Set(ch);
      fm.hidden = true;
      render(true);
      const b = sheet.querySelector('.flt');
      b && b.focus();
    };
  }
  document.addEventListener('pointerdown', (e) => {
    const fm = $('fm');
    if (!fm.hidden && !e.target.closest('#fm') && !e.target.closest('.flt')) fm.hidden = true;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!$('lb').hidden) {
        closeLb();
        return;
      }
      if (!$('fm').hidden) {
        $('fm').hidden = true;
        return;
      }
    }
    if (e.ctrlKey && (e.key === 'PageDown' || e.key === 'PageUp')) {
      e.preventDefault();
      const i = SH.findIndex((s) => s.id === st.cur);
      const j = (i + (e.key === 'PageDown' ? 1 : -1) + SH.length) % SH.length;
      go(SH[j].id);
      return;
    }
    if (e.ctrlKey && (e.code === 'Backquote' || e.key === "'")) {
      e.preventDefault();
      toggleF();
      return;
    }
    const t = e.target;
    if (!$('lb').hidden || !$('fm').hidden) return;
    const inInp = t.matches && t.matches('.k-in input');
    if (inInp) {
      if (e.key === 'Enter' || e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        t.blur();
        move(e.key === 'ArrowUp' ? -1 : 1, 0);
      }
      return;
    }
    if (
      t.closest &&
      (t.closest('.rb,.fx,.tabs,.sb,.lg') ||
        (t.tagName === 'A' && e.key === 'Enter') ||
        (t.tagName === 'BUTTON' && (e.key === 'Enter' || e.key === ' ')))
    )
      return;
    if (!st.sel) return;
    const K = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (K[e.key]) {
      e.preventDefault();
      move(...K[e.key], e.shiftKey);
      return;
    }
    if (e.key === 'Enter' || e.key === 'F2') {
      const e2 = elAt(st.sel.r, st.sel.c);
      if (!e2) return;
      const a = e2.querySelector('input,a,button');
      if (a) {
        e.preventDefault();
        a.tagName === 'INPUT' ? a.focus() : a.click();
        return;
      }
      const p = pAt(st.sel.r, st.sel.c);
      if (p && p.c.k === 'img') {
        openLb(p.c);
        return;
      }
      e.preventDefault();
      move(1, 0);
    }
  });
  function move(dr, dc, ext) {
    let { r, c } = st.sel;
    const p = pAt(r, c);
    if (p && !ext) {
      if (dr > 0) r = p.gr + p.rs - 1;
      if (dc > 0) c = p.gc + p.cs - 1;
    }
    select(r + dr, c + dc, ext);
    const e = elAt(st.sel.r, st.sel.c);
    if (e && !ext) {
      const i = e.querySelector('input');
      if (
        document.activeElement &&
        document.activeElement.matches &&
        document.activeElement.matches('.k-in input')
      )
        document.activeElement.blur();
    }
  }
  function toggleF() {
    st.showF = !st.showF;
    sheet.classList.toggle('showf', st.showF);
    ribbon();
  }
  function go(id) {
    if (!BY[id]) id = 'inicio';
    if (location.hash.slice(1) !== id) {
      location.hash = id;
    } else show(id);
  }
  function show(id) {
    if (!BY[id]) id = 'inicio';
    st.cur = id;
    tabs();
    render();
    $('fm').hidden = true;
  }
  addEventListener('hashchange', () => show(decodeURIComponent(location.hash.slice(1)) || 'inicio'));
  function tabs() {
    const tl = $('tlist');
    tl.innerHTML = SH.map(
      (s) =>
        '<button type="button" role="tab" data-s="' +
        s.id +
        '" aria-selected="' +
        (s.id === st.cur) +
        '"' +
        (s.draft ? ' class="dr"' : '') +
        ' style="--tc:' +
        (s.color || 'transparent') +
        '">' +
        esc(tr(s.name)) +
        '</button>'
    ).join('');
    const a = tl.querySelector('[aria-selected=true]');
    a && a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  $('tlist').addEventListener('click', (e) => {
    const b = e.target.closest('[data-s]');
    if (b) go(b.dataset.s);
  });
  $('tlist').addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const i = SH.findIndex((s) => s.id === st.cur);
    const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + SH.length) % SH.length;
    go(SH[j].id);
    setTimeout(() => {
      const b = $('tlist').querySelector('[aria-selected=true]');
      b && b.focus();
    }, 0);
  });
  $('tprev').onclick = () => $('tlist').scrollBy({ left: -240, behavior: 'smooth' });
  $('tnext').onclick = () => $('tlist').scrollBy({ left: 240, behavior: 'smooth' });
  const IC = {
    ini: '<path d="M3 11l9-7 9 7v9h-6v-6H9v6H3z"/>',
    about: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    proj: '<rect x="3" y="4" width="18" height="16"/><path d="M3 9h18M9 9v11"/>',
    cont: '<rect x="3" y="5" width="18" height="14"/><path d="M3 6l9 7 9-7"/>',
    mail: '<rect x="3" y="5" width="18" height="14"/><path d="M3 6l9 7 9-7"/>',
    wa: '<path d="M4 20l1.5-4A8 8 0 1 1 9 19z"/>',
    li: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 10v7M8 7v.5M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    gh: '<path d="M9 19c-4 1-4-2-6-2m12 4v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6.2 0C6.6 2.8 5.6 3.1 5.6 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.2 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
    fx: '<path d="M14 4h-2a3 3 0 0 0-3 3v13M6 10h7M14 12l6 7M20 12l-6 7"/>',
    nm: '<path d="M4 6h16M4 12h10M4 18h7"/>',
    rs: '<path d="M4 12a8 8 0 1 0 3-6.3M4 4v4h4"/>',
    site: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    zi: '<circle cx="11" cy="11" r="7"/><path d="M8 11h6M11 8v6M16 16l5 5"/>',
    zo: '<circle cx="11" cy="11" r="7"/><path d="M8 11h6M16 16l5 5"/>',
    z1: '<rect x="4" y="4" width="16" height="16"/><path d="M9 9h6v6H9z"/>',
  };
  const ico = (k) => '<svg viewBox="0 0 24 24" aria-hidden="true" class="ic">' + IC[k] + '</svg>';
  const RT = ['file', 'home', 'form', 'view', 'help'];
  const CONT = [
    ['mail', 'E-mail', '#contato', 'bW9jLmxpYW1nQHNzMWFyaWVycmVmLmVtcmVobGl1ZzpvdGxpYW0='],
    ['wa', 'WhatsApp', '#contato', 'ODUyMDQxNzk5MTc1NS9lbS5hdy8vOnNwdHRo'],
    ['li', 'LinkedIn', 'https://www.linkedin.com/in/guilherme-ferreira-0a38aa113'],
    ['gh', 'GitHub', 'https://github.com/Guilherme1ss'],
  ];
  /* contatos escondidos dos robôs (scripts/comum/contatos.js): depois do primeiro gesto da pessoa,
     os valores de verdade entram nos dados, para as próximas vezes que a planilha for desenhada */
  document.addEventListener('contatos', (e) => {
    CONT.forEach((c) => {
      if (c[3]) c[2] = e.detail(c.pop());
    });
    SH.forEach((s) =>
      s.cells.forEach((c) => {
        if (!c.cod) return;
        const v = e.detail(c.cod);
        delete c.cod;
        if (c.k === 'a') {
          c.href = v;
          c.f = { pt: '=HIPERLINK("' + v + '")', en: '=HYPERLINK("' + v + '")' };
        } else c.v = v;
      })
    );
  });
  function ribbon() {
    $('rtabs').innerHTML = RT.map(
      (k) =>
        '<button type="button" role="tab" data-rt="' +
        k +
        '" aria-selected="' +
        (st.rtab === k) +
        '">' +
        u(k) +
        '</button>'
    ).join('');
    const rb = $('rbody');
    rb.hidden = !st.rtab;
    const g = (lab, inner) => '<div class="gp"><div>' + inner + '</div><span>' + lab + '</span></div>';
    const nb = (k, lab, id) => '<a class="rbtn" href="#' + id + '">' + ico(k) + lab + '</a>';
    let h = '';
    if (st.rtab === 'home') {
      const pr = SH.filter((s) => /^\d\d /.test(tr(s.name)));
      h =
        g(
          u('nav'),
          nb('ini', u('ini'), 'inicio') +
            nb('about', u('about'), 'sobre-mim') +
            nb('proj', u('proj'), 'projetos') +
            nb('cont', u('cont'), 'contato')
        ) +
        g(
          u('go'),
          '<select class="rsel" id="gosel" aria-label="' +
            u('go') +
            '"><option value="">' +
            u('pick') +
            '</option>' +
            pr
              .map(
                (s) =>
                  '<option value="' +
                  s.id +
                  '"' +
                  (s.id === st.cur ? ' selected' : '') +
                  '>' +
                  esc(tr(s.name)) +
                  '</option>'
              )
              .join('') +
            '</select>'
        ) +
        g(
          u('talk'),
          CONT.map(
            ([k, l, h, cod]) =>
              '<a class="rbtn" href="' +
              h +
              '"' +
              (cod ? ' data-gf-link="' + cod + '"' : '') +
              ' target="_blank" rel="noopener">' +
              ico(k) +
              l +
              '</a>'
          ).join('')
        );
    } else if (st.rtab === 'form') {
      const s = BY[st.cur];
      const names = s.cells.filter((c) => c.nm);
      h =
        g(
          u('calc'),
          '<button type="button" class="rbtn" id="bf" aria-pressed="' +
            st.showF +
            '">' +
            ico('fx') +
            u('showf') +
            '</button><button type="button" class="rbtn" id="brs">' +
            ico('rs') +
            u('reset') +
            '</button>'
        ) +
        g(
          u('names'),
          '<select class="rsel" id="nmsel" aria-label="' +
            u('names') +
            '"><option value="">' +
            u('names') +
            '</option>' +
            names.map((c) => '<option>' + c.nm + '</option>').join('') +
            '</select>'
        );
    } else if (st.rtab === 'view') {
      h =
        g(
          u('show'),
          '<label class="chk"><input type="checkbox" id="cg"' +
            (st.grid ? ' checked' : '') +
            '>' +
            u('grid') +
            '</label><label class="chk"><input type="checkbox" id="chd"' +
            (st.heads ? ' checked' : '') +
            '>' +
            u('heads') +
            '</label>'
        ) +
        g(
          u('zoom'),
          '<button type="button" class="rbtn" id="rzo">' +
            ico('zo') +
            '−10%</button><button type="button" class="rbtn" id="rz1">' +
            ico('z1') +
            '100%</button><button type="button" class="rbtn" id="rzi">' +
            ico('zi') +
            '+10%</button>'
        );
    } else if (st.rtab === 'file') {
      h =
        g(u('info'), '<p class="help">' + u('infot') + '</p>') +
        g(
          u('site'),
          '<a class="rbtn" href="' +
            D.site +
            '" target="_blank" rel="noopener">' +
            ico('site') +
            u('site') +
            '</a>' +
            nb('cont', u('cont'), 'contato')
        );
    } else if (st.rtab === 'help') {
      h = g(u('help'), '<p class="help">' + u('helpt') + '</p>');
    }
    rb.innerHTML = h;
    const q = (id) => rb.querySelector('#' + id);
    q('gosel') && (q('gosel').onchange = (e) => e.target.value && go(e.target.value));
    q('bf') && (q('bf').onclick = toggleF);
    q('brs') &&
      (q('brs').onclick = () => {
        V[st.cur] = { ...V0[st.cur] };
        st.selKeep = st.sel;
        render(true);
      });
    q('nmsel') &&
      (q('nmsel').onchange = (e) => {
        const c = BY[st.cur].cells.find((x) => x.nm === e.target.value);
        const p = c && G.L.find((p) => p.c === c);
        if (p) select(p.gr, p.gc);
      });
    q('cg') &&
      (q('cg').onchange = (e) => {
        st.grid = e.target.checked;
        sheet.classList.toggle('nog', !st.grid);
      });
    q('chd') &&
      (q('chd').onchange = (e) => {
        st.heads = e.target.checked;
        sheet.classList.toggle('noh', !st.heads);
      });
    q('rzo') && (q('rzo').onclick = () => zoom(st.zoom - 10));
    q('rzi') && (q('rzi').onclick = () => zoom(st.zoom + 10));
    q('rz1') && (q('rz1').onclick = () => zoom(100));
  }
  $('rtabs').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rt]');
    if (!b) return;
    const k = b.dataset.rt;
    st.rtab = st.mob && st.rtab === k ? null : k;
    ribbon();
  });
  function zoom(z) {
    st.zoom = Math.max(50, Math.min(200, z));
    $('zr').value = st.zoom;
    $('zp').textContent = st.zoom + '%';
    st.selKeep = st.sel;
    render(true);
  }
  $('zr').oninput = (e) => zoom(+e.target.value);
  $('zi').onclick = () => zoom(st.zoom + 10);
  $('zo').onclick = () => zoom(st.zoom - 10);
  function setLang(l) {
    lang = l;
    try {
      localStorage.setItem('gf-lang', l);
    } catch (e) {}
    $('mbt').innerHTML =
      l === 'pt'
        ? '<b>Dica:</b> para uma experiência melhor, abra esta planilha no computador.'
        : '<b>Tip:</b> for the best experience, open this spreadsheet on a computer.';
    $('mbx').setAttribute('aria-label', l === 'pt' ? 'Fechar aviso' : 'Close notice');
    $('mbx').title = l === 'pt' ? 'Fechar' : 'Close';
    $('tosite').href = D.site;
    $('tosite').textContent = l === 'pt' ? 'Ver versão site' : 'View website version';
    document.documentElement.lang = l === 'pt' ? 'pt-BR' : 'en';
    $('lpt').setAttribute('aria-pressed', l === 'pt');
    $('len').setAttribute('aria-pressed', l === 'en');
    $('sub').textContent = u('sub');
    $('stat').textContent = u('ready');
    $('fic').textContent = u('fic');
    $('nbox').setAttribute('aria-label', u('nbl'));
    $('lb').setAttribute('aria-label', u('lbl'));
    $('lbx').setAttribute('aria-label', u('close'));
    $('tprev').setAttribute('aria-label', u('prev'));
    $('tnext').setAttribute('aria-label', u('next'));
    $('zi').setAttribute('aria-label', u('zin'));
    $('zo').setAttribute('aria-label', u('zout'));
    document.title =
      l === 'pt'
        ? 'Portfólio em planilha - Guilherme Ferreira'
        : 'Spreadsheet portfolio - Guilherme Ferreira';
    ribbon();
    tabs();
    st.selKeep = st.sel;
    if (G) render(true);
  }
  try {
    if (localStorage.getItem('gf-pl-aviso-pc') === '1') $('mb').hidden = true;
  } catch (e) {}
  $('mbx').onclick = () => {
    $('mb').hidden = true;
    try {
      localStorage.setItem('gf-pl-aviso-pc', '1');
    } catch (e) {}
    st.selKeep = st.sel;
    render(true);
  };
  $('lpt').onclick = () => setLang('pt');
  $('len').onclick = () => setLang('en');
  let rzT = 0,
    lastW = innerWidth;
  addEventListener('resize', () => {
    const m = innerWidth < 720;
    if (m !== st.mob) {
      st.mob = m;
      if (m && st.rtab) st.rtab = null;
      ribbon();
      render();
      lastW = innerWidth;
      return;
    }
    clearTimeout(rzT);
    rzT = setTimeout(() => {
      if (innerWidth !== lastW) {
        lastW = innerWidth;
        st.selKeep = st.sel;
        render(true);
      }
    }, 180);
  });
  try {
    document.fonts &&
      document.fonts.ready.then(() => {
        st.selKeep = st.sel;
        render(true);
      });
  } catch (e) {}
  if (st.mob) st.rtab = null;
  st.cur = BY[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio';
  setLang(lang);
  render();
}
