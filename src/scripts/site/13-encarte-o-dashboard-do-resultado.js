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
