/* Medidas: mesmos nomes do modelo semântico original, calculadas sobre a base fictícia. */
const PBIM = (() => {
  const { T, ddmm, ddmmyyyy } = PBI;
  const nf = (x, d = 0) =>
    x == null || isNaN(x)
      ? ''
      : Number(x).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
  const pc = (x, d = 1) => (x == null || isNaN(x) ? '' : nf(x * 100, d) + '%');
  const sum = (a, f) => {
    let s = 0;
    for (const r of a) s += f(r);
    return s;
  };
  const avg = (a, f) => (a.length ? sum(a, f) / a.length : null);
  const div = (a, b) => (a == null || b == null || !b ? null : a / b);
  const nz = (a) => (a.length ? a : null);
  const arrow = (d, eps = 0) => (d > eps ? '▲ +' : d < -eps ? '▼ −' : '= ');
  const CLS = ['Saudável', 'Regular', 'Atenção', 'Risco', 'Crítico'];
  const CC = {
    'Saudável': '#12A46B',
    'Regular': '#6BCB9D',
    'Atenção': '#D4A21A',
    'Risco': '#E88A91',
    'Crítico': '#D9434E',
  };
  const clsColor = (g) => (g == null ? '#8C8C8C' : CC[PBI.CL(g)]);
  const grad = (p, rgb) => {
    if (!p) return '#FFFFFF';
    const t = Math.min(p / 0.6, 1);
    return (
      '#' +
      rgb
        .map((v) =>
          Math.round(255 - (255 - v) * t)
            .toString(16)
            .padStart(2, '0')
        )
        .join('')
        .toUpperCase()
    );
  };
  const median = (a) => {
    if (!a.length) return null;
    const s = a.slice().sort((x, y) => x - y),
      m = s.length / 2;
    return s.length % 2 ? s[m | 0] : (s[m - 1] + s[m]) / 2;
  };
  const quant = (a, q) => {
    if (!a.length) return null;
    const s = a.slice().sort((x, y) => x - y),
      i = (s.length - 1) * q,
      lo = Math.floor(i);
    return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (i - lo);
  };
  const distinct = (a, f) => new Set(a.map(f)).size;

  /* ---------- índice de saúde ---------- */
  const S = PBI.saude;
  const gsOf = (r) => S.fam[r.familia].indice;
  const sh = {
    facts: { E: S.E, P: S.P, V: S.V, R: S.R },
    ent: {
      Fato_Estoque: 'E',
      Fato_Vendas: 'V',
      Fato_Receber: 'R',
      Dim_Loja: 'E',
      Dim_Tipo: 'E',
      Dim_Familia: 'E',
      Dim_Classe: 'E',
      Dim_Faixa_Preco: 'E',
      Dim_Quadrante: 'E',
    },
    uniq: { chassi: 1 },
    order: {
      faixa_aging: ['0-30', '31-60', '61-90', '91-120', '121-180', '180+'],
      classe: CLS,
      classe_receber: CLS,
      faixa: [
        'Até R$ 60 mil',
        'R$ 60 a 90 mil',
        'R$ 90 a 130 mil',
        'R$ 130 a 200 mil',
        'Acima de R$ 200 mil',
      ],
      quadrante: ['Motores', 'Nicho saudável', 'Volume em alerta', 'Candidatos a sair'],
      status_comercial: ['Venda Regular', 'Campanha', 'Desovar', 'Capital Parado'],
    },
    drill: 'detalhe_estoque',
  };
  sh.vdims = {
    'Aux_Pilar.rotulo': () =>
      [
        ['Liquidez', 35],
        ['Capital', 30],
        ['Mercado', 20],
        ['Rentabilidade', 15],
      ].map(([p, w]) => ({ k: p, lab: p + ' · ' + w + '%', p: { pilar: p } })),
    'Fato_Historico_Índice.rotulo': () => S.H.map((h, i) => ({ k: h.sem, lab: h.sem, p: { week: i } })),
    'Aux_Leitura.n': () => [1, 2, 3].map((n) => ({ k: n, lab: String(n), p: { n } })),
    'Dim_Quadrante.quadrante': () =>
      S.quad.map((q) => ({
        k: q.quadrante,
        lab: q.quadrante,
        obj: q,
        sel: (r) => r.quadrante === q.quadrante,
      })),
    'Dim_Familia.familia': () =>
      S.fams
        .slice()
        .sort((a, b) => a.familia.localeCompare(b.familia))
        .map((f) => ({ k: f.familia, lab: f.familia, obj: f, sel: (r) => r.familia === f.familia })),
  };
  const E = (c) => c.Q('E'),
    P = (c) => c.Q('P'),
    V = (c) => c.Q('V'),
    RR = (c) => c.Q('R');
  const estR = (c) => {
    const e = E(c);
    return e.length ? sum(e, (r) => r.valor) : null;
  };
  const indice = (rows) =>
    rows.length ? sum(rows, (r) => r.valor * gsOf(r)) / sum(rows, (r) => r.valor) : null;
  const indiceP = (rows) =>
    rows.length ? sum(rows, (r) => r.valor * S.famPrev[r.familia].indice) / sum(rows, (r) => r.valor) : null;
  const pil = (rows, k) =>
    rows.length ? sum(rows, (r) => r.valor * S.fam[r.familia][k]) / sum(rows, (r) => r.valor) : null;
  const pclass = (c, cl) => {
    const e = E(c);
    return e.length
      ? div(
          sum(
            e.filter((r) => r.classe === cl),
            (r) => r.valor
          ),
          sum(e, (r) => r.valor)
        )
      : null;
  };
  const oneFam = (c) => {
    const s = new Set(E(c).map((r) => r.familia));
    return s.size === 1 ? S.fam[[...s][0]] : c.mem && c.mem.obj && c.mem.obj.familia ? c.mem.obj : null;
  };
  const quadT = (c, q) => {
    const e = E(c),
      by = {};
    for (const r of e) if (S.fam[r.familia].quadrante === q) by[r.familia] = (by[r.familia] || 0) + r.valor;
    return Object.entries(by).sort((a, b) => b[1] - a[1]);
  };
  const quadSet = (c) => {
    const q = c.p.quad || (c.mem && c.mem.obj && c.mem.obj.quadrante);
    return q;
  };
  const qrows = (c) => {
    const q = quadSet(c);
    return E(c).filter((r) => !q || S.fam[r.familia].quadrante === q);
  };
  const qtxt = (t) => {
    const tot = sum(t, (x) => x[1]);
    return tot >= 1e6
      ? 'R$ ' + nf(tot / 1e6, 1) + ' Mi em estoque'
      : 'R$ ' + nf(tot / 1e3, 0) + ' mil em estoque';
  };
  const gsA = (rows) => (rows.length ? sum(rows, (r) => r.valor * r.gs) / sum(rows, (r) => r.valor) : null);
  const dG = (c) => {
    const a = indiceP(P(c)),
      g = indice(E(c));
    return a == null || g == null ? null : Math.round(g * 10) / 10 - Math.round(a * 10) / 10;
  };
  sh.M = {
    'Estoque R$': estR,
    'Estoque un': (c) => E(c).length || null,
    'Índice Estoque': (c) => indice(E(c)),
    'Aging médio': (c) => avg(E(c), (r) => r.aging_dias),
    'Aging médio por carro': (c) => avg(E(c), (r) => r.aging_dias),
    '% Estoque > 90d': (c) => {
      const e = E(c);
      return e.length ? e.filter((r) => r.aging_dias > 90).length / e.length : null;
    },
    '% do Estoque R$': (c) => div(estR(c), estR(c.up)),
    'Vendas na janela': (c) => V(c).length || null,
    'Lucro bruto na janela': (c) => nz(V(c)) && sum(V(c), (r) => r.margem),
    'Margem % na janela': (c) =>
      div(
        sum(V(c), (r) => r.margem),
        sum(V(c), (r) => r.valor)
      ),
    'Data de referência': () => ddmmyyyy(T),
    'Janela (dias)': () => 90,
    '% Saudável': (c) => pclass(c, 'Saudável'),
    '% Regular': (c) => pclass(c, 'Regular'),
    '% Atenção': (c) => pclass(c, 'Atenção'),
    '% Risco': (c) => pclass(c, 'Risco'),
    '% Crítico': (c) => pclass(c, 'Crítico'),
    'R$ em Risco ou Crítico': (c) =>
      sum(
        E(c).filter((r) => r.classe === 'Risco' || r.classe === 'Crítico'),
        (r) => r.valor
      ),
    '% em Risco ou Crítico': (c) => div(sh.M['R$ em Risco ou Crítico'](c), estR(c)),
    'Famílias com estoque': (c) => distinct(E(c), (r) => r.familia) || null,
    '% na seleção': (c) => div(estR(c), estR(c.up)),
    'Impacto no índice': (c) => {
      const f = oneFam(c),
        e = E(c);
      return f && e.length ? div(estR(c), estR(c.up)) * (f.indice - indice(E(c.up))) : null;
    },
    'Impacto (top)': (c) => {
      const f = oneFam(c),
        e = E(c);
      return f && e.length ? div(estR(c), estR(c.up)) * (f.indice - indice(E(c.up))) : null;
    },
    'Índice (família)': (c) => (E(c).length && oneFam(c) ? oneFam(c).indice : null),
    'Classe (família)': (c) => (E(c).length && oneFam(c) ? oneFam(c).classe : null),
    'Pilar mais fraco': (c) => (E(c).length && oneFam(c) ? oneFam(c).pilar_fraco : null),
    'Ação sugerida': (c) => (E(c).length && oneFam(c) ? oneFam(c).acao : null),
    'Índice do carro': (c) => {
      const e = c.rec ? [c.rec] : E(c);
      return e.length ? Math.max(...e.map(gsOf)) : null;
    },
    'Classe do carro': (c) => {
      const g = sh.M['Índice do carro'](c);
      return PBI.CL(g);
    },
    'Valor do carro': (c) => nz(E(c)) && sum(E(c), (r) => r.valor),
    'Aging do carro': (c) => nz(E(c)) && Math.max(...E(c).map((r) => r.aging_dias)),
    'Índice semanal': (c) => {
      const h = S.H[c.p.week];
      if (!h) return null;
      return gsA(h.rows.filter(c.f));
    },
    'Texto atualização': () => 'Atualizado em ' + ddmmyyyy(T + 1) + ' às 07:40',
    'Δ Índice': dG,
    'Faltam p/ Saudável': (c) => {
      const g = indice(E(c));
      return g == null ? '' : g >= 75 ? 'na faixa Saudável' : 'faltam ' + nf(75 - g, 1) + ' p/ Saudável';
    },
    'Estoque problema R$': (c) =>
      sum(
        E(c).filter((r) => r.status_comercial === 'Capital Parado'),
        (r) => r.valor
      ),
    'Estoque problema texto': (c) => {
      const e = E(c),
        n = e.filter((r) => r.status_comercial === 'Capital Parado').length;
      return pc(div(n, e.length)) + ' · ' + nf(n) + ' carros 61+ dias';
    },
    'Quadrante (família)': (c) => {
      const f = oneFam(c);
      return f ? f.quadrante : null;
    },
    'Nota do pilar': (c) => {
      const k = {
        Liquidez: 'liquidez',
        Capital: 'capital',
        Mercado: 'mercado',
        Rentabilidade: 'rentabilidade',
      }[c.p.pilar];
      return k ? pil(E(c), k) : null;
    },
    'Leitura': (c) => {
      const e = E(c),
        g = indice(e),
        d = dG(c);
      if (c.p.n === 1)
        return (
          'Índice ' +
          (d == null
            ? 'em ' + nf(g, 1)
            : (d >= 0 ? 'sobe ' : 'cai ') + nf(Math.abs(d), 1) + ' e fica em ' + nf(g, 1)) +
          ', faixa ' +
          PBI.CL(g) +
          (g < 75 ? ' (faltam ' + nf(75 - g, 1) + ' p/ Saudável).' : '.')
        );
      if (c.p.n === 2) {
        const t = [
          ['Liquidez', pil(e, 'liquidez')],
          ['Capital', pil(e, 'capital')],
          ['Mercado', pil(e, 'mercado')],
          ['Rentabilidade', pil(e, 'rentabilidade')],
        ].sort((a, b) => a[1] - b[1]);
        return (
          t[0][0] +
          ' (' +
          nf(t[0][1]) +
          ') é o pilar que segura o índice; os demais estão entre ' +
          nf(t[1][1]) +
          ' e ' +
          nf(t[3][1]) +
          '.'
        );
      }
      if (c.p.n === 3) {
        const by = {};
        for (const r of e) (by[r.praca] = by[r.praca] || []).push(r);
        const low = Object.entries(by)
          .map(([p, rs]) => [p, indice(rs)])
          .filter((x) => x[1] < 66)
          .sort((a, b) => a[1] - b[1]);
        if (!low.length) return 'Nenhuma praça abaixo de 66.';
        return (
          low
            .slice(0, 4)
            .map((x) => x[0] + ' (' + nf(x[1], 1) + ')')
            .join(', ') +
          (low.length > 4 ? ' e mais ' + (low.length - 4) : '') +
          (low.length === 1 ? ' é a praça abaixo de 66.' : ' são as praças abaixo de 66.')
        );
      }
      return null;
    },
    'Subtítulo variação': () =>
      'Estoque, unidades, % do R$ em cada classe de saúde, índice e variação (Δ) contra a Sem. Anterior (segunda ' +
      ddmm(T - 6) +
      '). Clique numa praça para ver as lojas.',
    'Contexto cartão estoque': (c) => nf(E(c).length) + ' carros · Sem. ant.: ' + nf(P(c).length),
    'Contexto cartão aging': (c) => 'dias, média simples · Sem. ant.: ' + nf(avg(P(c), (r) => r.aging_dias)),
    'Contexto cartão 90d': (c) => {
      const e = E(c),
        p = P(c);
      return (
        'R$ ' +
        nf(
          sum(
            e.filter((r) => r.aging_dias > 90),
            (r) => r.valor
          ) / 1e6,
          1
        ) +
        ' Mi · Sem. ant.: ' +
        pc(div(p.filter((r) => r.aging_dias > 90).length, p.length))
      );
    },
    'Δ Estoque texto': (c) => {
      const d = (Math.round(estR(c) / 1e5) - Math.round(sum(P(c), (r) => r.valor) / 1e5)) * 1e5;
      return arrow(d) + 'R$ ' + nf(Math.abs(d) / 1e6, 1) + ' Mi vs Sem. ant.';
    },
    'Δ Aging texto': (c) => {
      const d = Math.round(avg(E(c), (r) => r.aging_dias) - avg(P(c), (r) => r.aging_dias));
      return arrow(d) + nf(Math.abs(d)) + ' dias vs Sem. Anterior';
    },
    'Δ 90d texto': (c) => {
      const e = E(c),
        p = P(c),
        d =
          div(e.filter((r) => r.aging_dias > 90).length, e.length) -
          div(p.filter((r) => r.aging_dias > 90).length, p.length);
      return arrow(Math.round(d * 1000)) + nf(Math.abs(d) * 100, 1) + ' p.p. vs Sem. Anterior';
    },
    'Δ Índice cartão': (c) => {
      const d = dG(c),
        a = indiceP(P(c));
      return d == null
        ? '— vs Sem. Anterior'
        : (d >= 0 ? '▲ +' : '▼ −') + nf(Math.abs(d), 1) + ' vs Sem. Anterior · era ' + nf(a, 1);
    },
    'Classe Geral': (c) => PBI.CL(indice(E(c))),
    '% do R$ (faixa)': (c) => div(estR(c), estR(c.up)),
    'Cobertura (dias)': (c) => {
      const v = V(c).length;
      return E(c).length && v ? E(c).length / (v / 90) : null;
    },
    'Famílias (quadrante)': (c) => quadT(c, quadSet(c)).length || null,
    'Carros (quadrante)': (c) => qrows(c).length || null,
    'Estoque R$ (quadrante)': (c) => sum(qrows(c), (r) => r.valor) || null,
    '% do R$ (quadrante)': (c) =>
      div(
        sum(qrows(c), (r) => r.valor),
        estR(c.up)
      ),
    'Vendas (quadrante)': (c) => {
      const q = quadSet(c);
      return V(c).filter((r) => !q || S.fam[r.familia].quadrante === q).length || null;
    },
    'A receber un': (c) => RR(c).length || null,
    'A receber R$': (c) => nz(RR(c)) && sum(RR(c), (r) => r.valor),
    'Índice A receber': (c) => indice(RR(c)),
    'Índice A receber Gerais': (c) => indice(RR(c).filter((r) => r.segmento === 'Gerais')),
    'Índice A receber Premiums': (c) => indice(RR(c).filter((r) => r.segmento === 'Premiums')),
    'Texto A receber carros': (c) => nf(RR(c).length) + ' carros',
    'Texto A receber valor': (c) => 'R$ ' + nf(Math.round(sum(RR(c), (r) => r.valor) / 1000)) + ' mil',
    'Texto A receber Gerais': (c) => {
      const r = RR(c).filter((x) => x.segmento === 'Gerais');
      return r.length
        ? nf(r.length) + ' carros · R$ ' + nf(Math.round(sum(r, (x) => x.valor) / 1000)) + ' mil'
        : 'sem carros';
    },
    'Texto A receber Premiums': (c) => {
      const r = RR(c).filter((x) => x.segmento === 'Premiums');
      return r.length
        ? nf(r.length) + ' carros · R$ ' + nf(Math.round(sum(r, (x) => x.valor) / 1000)) + ' mil'
        : 'sem carros';
    },
    'Texto estoque atual': (c) => 'estoque atual em ' + nf(indice(E(c)), 1),
    '% do R$ (a receber)': (c) =>
      div(nz(RR(c)) && sum(RR(c), (r) => r.valor), nz(RR(c.up)) && sum(RR(c.up), (r) => r.valor)),
    'Índice do carro a receber': (c) => nz(RR(c)) && Math.max(...RR(c).map(gsOf)),
    'Classe do carro a receber': (c) => PBI.CL(nz(RR(c)) && Math.max(...RR(c).map(gsOf))),
    'Valor do carro a receber': (c) => nz(RR(c)) && sum(RR(c), (r) => r.valor),
    'Lojas com estoque': (c) => distinct(E(c), (r) => r.loja) || null,
    '% do Estoque R$ (diretor)': (c) => div(estR(c), estR(c.up)),
    'Família no recorte': (c) => (E(c).length || V(c).length ? 1 : 0),
    'Rank impacto': (c) => sh.M['Impacto (top)'](c),
  };
  for (const [q, k] of [
    ['Motores', 'Motores'],
    ['Nicho saudável', 'Nicho'],
    ['Volume em alerta', 'Alerta'],
    ['Candidatos a sair', 'Sair'],
  ]) {
    sh.M['Q ' + k + ' fam'] = (c) => quadT(c, q).length + ' fam.';
    sh.M['Q ' + k + ' texto'] = (c) => qtxt(quadT(c, q));
    sh.M['Q ' + k + ' exemplos'] = (c) => {
      const t = quadT(c, q);
      return t.length
        ? 'Ex.: ' +
            t
              .slice(0, 3)
              .map((x) => x[0])
              .join(', ')
        : '—';
    };
  }
  const colGS = (m) => (c) => clsColor(sh.M[m](c));
  sh.C = {
    'Cor Índice': colGS('Índice Estoque'),
    'Cor Índice Linha': colGS('Índice Estoque'),
    'Cor Índice Carro': colGS('Índice do carro'),
    'Cor Índice A receber': colGS('Índice A receber'),
    'Cor Índice A receber Gerais': colGS('Índice A receber Gerais'),
    'Cor Índice A receber Premiums': colGS('Índice A receber Premiums'),
    'Cor Índice carro a receber': colGS('Índice do carro a receber'),
    'Cor % Saudável': (c) => grad(pclass(c, 'Saudável'), [18, 164, 107]),
    'Cor % Regular': (c) => grad(pclass(c, 'Regular'), [107, 203, 157]),
    'Cor % Atenção': (c) => grad(pclass(c, 'Atenção'), [212, 162, 26]),
    'Cor % Risco': (c) => grad(pclass(c, 'Risco'), [232, 138, 145]),
    'Cor % Crítico': (c) => grad(pclass(c, 'Crítico'), [217, 67, 78]),
    'Cor do pilar': (c) => {
      const n = sh.M['Nota do pilar'](c);
      return n >= 65 ? '#12A46B' : n >= 50 ? '#D4A21A' : '#D9434E';
    },
    'Cor Δ Índice': (c) => (dG(c) < 0 ? '#E88A91' : '#6BCB9D'),
    'Cor Δ Índice tabela': (c) => {
      const d = dG(c);
      return d == null || d === 0 ? '#9AA0A6' : d < 0 ? '#C8323C' : '#1E8E5A';
    },
    'Cor Impacto': (c) => (sh.M['Impacto no índice'](c) < 0 ? '#C2343F' : '#12A46B'),
    'Cor Impacto (top)': (c) => (sh.M['Impacto (top)'](c) < 0 ? '#C2343F' : '#12A46B'),
    'Cor Δ Estoque': (c) => {
      const d = estR(c) - sum(P(c), (r) => r.valor);
      return Math.abs(d) < 5e4 ? '#9AA0A6' : d < 0 ? '#1E8E5A' : '#C8323C';
    },
    'Cor Δ Aging': (c) => {
      const d = Math.round(avg(E(c), (r) => r.aging_dias) - avg(P(c), (r) => r.aging_dias));
      return !d ? '#9AA0A6' : d < 0 ? '#1E8E5A' : '#C8323C';
    },
    'Cor Δ 90d': (c) => {
      const e = E(c),
        p = P(c),
        d = Math.round(
          (div(e.filter((r) => r.aging_dias > 90).length, e.length) -
            div(p.filter((r) => r.aging_dias > 90).length, p.length)) *
            1000
        );
      return !d ? '#9AA0A6' : d < 0 ? '#1E8E5A' : '#C8323C';
    },
    'Cor quadrante': (c) =>
      ({
        'Motores': '#1E7A4C',
        'Nicho saudável': '#1E7A4C',
        'Candidatos a sair': '#B0303B',
        'Volume em alerta': '#8A6100',
      })[sh.M['Quadrante (família)'](c)] || '#6E737A',
    'Cor quadrante (linha)': (c) =>
      ({
        'Motores': '#1E7A4C',
        'Nicho saudável': '#1E7A4C',
        'Candidatos a sair': '#B0303B',
        'Volume em alerta': '#8A6100',
      })[quadSet(c)] || '#6E737A',
    'Fundo quadrante (linha)': (c) =>
      ({
        'Motores': '#E7F6EE',
        'Nicho saudável': '#EEF8F2',
        'Candidatos a sair': '#FBE9EB',
        'Volume em alerta': '#FBF3DC',
      })[quadSet(c)] || '#FFFFFF',
    'Cor Classe': (c) => CC[c.mem && c.mem.k] || '#8C8C8C',
  };

  /* ---------- aging ---------- */
  const AG = PBI.aging,
    LIM = 0.15;
  const ag = {
    facts: { A: AG.A, X: AG.X },
    ent: { Fato_Aging: 'A', Dim_DN: 'A', Dim_Evento: 'A' },
    uniq: { chassi: 1 },
    drill: 'detalhe',
    lastOnly: 'A',
    order: {
      faixa_aging: ['0-30', '31-60', '60+'],
      faixa_idade: ['0-10', '11-20', '21-30', '31-40', '41-50', '51-60', '61-90', '91-120', '120+'],
    },
  };
  const AA = (c) => c.Q('A');
  const lastD = (c) => {
    const a = AA(c);
    let m = -1e9;
    for (const r of a) if (r.data > m) m = r.data;
    return a.length ? m : null;
  };
  const atD = (c, d) => AA(c).filter((r) => r.data === d);
  const LL = (c) => {
    const d = lastD(c);
    return d == null ? [] : atD(c, d);
  };
  const p60 = (rows) => (rows.length ? rows.filter((r) => r.aging_dias > 60).length / rows.length : null);
  const weeksBefore = (c, k) => {
    const d = lastD(c);
    return d == null ? [] : atD(c, d - 7 * k);
  };
  const cmpPP = (a, b, ref) =>
    a == null || b == null
      ? '— vs ' + ref
      : (a - b >= 0 ? '▲ ' : '▼ ') + nf(Math.abs(a - b) * 100, 1) + ' p.p. vs ' + ref;
  const cmpPct = (a, b, ref) =>
    a == null || b == null || !b
      ? '— vs ' + ref
      : (a - b >= 0 ? '▲ ' : '▼ ') + pc(Math.abs((a - b) / b)) + ' vs ' + ref;
  const m3 = (c, f) => {
    const v = [1, 2, 3].map((k) => f(weeksBefore(c, k))).filter((x) => x != null);
    return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null;
  };
  const refAnt = (c) => ddmm(lastD(c) - 7);
  const avgAge = (rows) => avg(rows, (r) => r.aging_dias);
  const share = (rows, lo, hi) =>
    rows.length ? rows.filter((r) => r.aging_dias >= lo && r.aging_dias <= hi).length / rows.length : null;
  const val60 = (rows) =>
    sum(
      rows.filter((r) => r.aging_dias > 60),
      (r) => r.valor
    );
  const byPraca = (c, f) => {
    const by = {};
    for (const r of LL(c)) (by[r.praca] = by[r.praca] || []).push(r);
    return Object.entries(by).map(([p, rs]) => [p, f(rs, p), rs.length]);
  };
  ag.vdims = {
    'Fato_Aging.rotulo_semana': (c) =>
      AG.AD.map((d) => ({
        k: 'S' + PBI.isoWeek(d),
        lab: 'S' + PBI.isoWeek(d),
        sel: (r) => r.data === undefined || r.data === d,
        d,
      })),
    'Dim_DN.Dia': () =>
      Array.from({ length: 14 }, (_, i) => ({ k: 'D+' + (i + 1), lab: 'D+' + (i + 1), p: { n: i + 1 } })),
    'Dim_Evento.Evento': () =>
      [
        'Entrada no estoque',
        'Cruzou 30 dias',
        'Cruzou 60 dias',
        'Último dia na base',
        'Saída do estoque',
      ].map((e, i) => ({ k: e, lab: e, p: { ev: i } })),
  };
  ag.M = {
    'Carros no último dia': (c) => LL(c).length || null,
    'Carros acima de 60 dias no último dia': (c) =>
      nz(LL(c)) && LL(c).filter((r) => r.aging_dias > 60).length,
    '% dos carros acima de 60 dias no último dia': (c) => p60(LL(c)),
    'R$ acima de 60 dias no último dia': (c) => nz(LL(c)) && val60(LL(c)),
    'R$ acima de 60 dias no último dia (texto)': (c) =>
      LL(c).length ? 'R$ ' + nf(val60(LL(c)) / 1e6, 1) + ' mi' : '—',
    'R$ parado no último dia (texto)': (c) =>
      LL(c).length ? 'R$ ' + nf(sum(LL(c), (r) => r.valor) / 1e6, 1) + ' mi' : '—',
    'Aging médio por carro no último dia': (c) => avgAge(LL(c)),
    'Aging médio por carro': (c) => avgAge(AA(c)),
    'Carros acima de 60 dias': (c) => nz(AA(c)) && AA(c).filter((r) => r.aging_dias > 60).length,
    '% dos carros acima de 60 dias': (c) => p60(AA(c)),
    'Limite 60+': () => LIM,
    '% dos carros na faixa': (c) => div(AA(c).length, AA(c.up).length),
    '% dos carros na faixa (último dia)': (c) => div(LL(c).length, LL(c.G || c.up).length),
    '% dos carros na idade (último dia)': (c) => div(LL(c).length, LL(c.G || c.up).length),
    'Eixo carros 60+ (máx)': (c) => {
      let mx = 0;
      for (const d of AG.AD) mx = Math.max(mx, atD(c, d).filter((r) => r.aging_dias > 60).length);
      return mx * 2.1 || null;
    },
    '% dos carros em 0-30 no último dia': (c) => share(LL(c), 0, 30),
    '% dos carros em 31-60 no último dia': (c) => share(LL(c), 31, 60),
    'Comp % 60+ ant': (c) => cmpPP(p60(LL(c)), p60(weeksBefore(c, 1)), refAnt(c)),
    'Comp % 60+ média 3': (c) => cmpPP(p60(LL(c)), m3(c, p60), 'média 3 sem.'),
    'Comp % 0-30 ant': (c) => cmpPP(share(LL(c), 0, 30), share(weeksBefore(c, 1), 0, 30), refAnt(c)),
    'Comp % 0-30 média 3': (c) =>
      cmpPP(
        share(LL(c), 0, 30),
        m3(c, (r) => share(r, 0, 30)),
        'média 3 sem.'
      ),
    'Comp % 31-60 ant': (c) => cmpPP(share(LL(c), 31, 60), share(weeksBefore(c, 1), 31, 60), refAnt(c)),
    'Comp % 31-60 média 3': (c) =>
      cmpPP(
        share(LL(c), 31, 60),
        m3(c, (r) => share(r, 31, 60)),
        'média 3 sem.'
      ),
    'Comp carros 60+ ant': (c) =>
      cmpPct(
        LL(c).filter((r) => r.aging_dias > 60).length,
        weeksBefore(c, 1).filter((r) => r.aging_dias > 60).length,
        refAnt(c)
      ),
    'Comp carros 60+ média 3': (c) =>
      cmpPct(
        LL(c).filter((r) => r.aging_dias > 60).length,
        m3(c, (r) => (r.length ? r.filter((x) => x.aging_dias > 60).length : null)),
        'média 3 sem.'
      ),
    'Comp R$ 60+ ant': (c) => cmpPct(val60(LL(c)), val60(weeksBefore(c, 1)), refAnt(c)),
    'Comp R$ 60+ média 3': (c) =>
      cmpPct(
        val60(LL(c)),
        m3(c, (r) => (r.length ? val60(r) : null)),
        'média 3 sem.'
      ),
    'Comp aging ant': (c) => cmpPct(avgAge(LL(c)), avgAge(weeksBefore(c, 1)), refAnt(c)),
    'Comp aging média 3': (c) => cmpPct(avgAge(LL(c)), m3(c, avgAge), 'média 3 sem.'),
    'Δ % 60+ ant': (c) => {
      const a = p60(LL(c)),
        b = p60(weeksBefore(c, 1));
      return a == null || b == null
        ? '—'
        : (a - b >= 0 ? '▲ ' : '▼ ') + nf(Math.abs(a - b) * 100, 1) + ' p.p.';
    },
    'Δ aging ant': (c) => {
      const a = avgAge(LL(c)),
        b = avgAge(weeksBefore(c, 1));
      return a == null || b == null ? '—' : (a - b >= 0 ? '▲ ' : '▼ ') + nf(Math.abs(a - b), 1) + ' dias';
    },
    'Δ aging média 3': (c) => {
      const a = avgAge(LL(c)),
        b = m3(c, avgAge);
      return a == null || b == null ? '—' : (a - b >= 0 ? '▲ ' : '▼ ') + nf(Math.abs(a - b), 1) + ' dias';
    },
    'Resumo da faixa 60+': (c) => {
      const L = LL(c),
        p = p60(L);
      return (
        pc(p) +
        ' dos carros e ' +
        pc(
          div(
            val60(L),
            sum(L, (r) => r.valor)
          )
        ) +
        ' do R$ · ' +
        (p > LIM ? nf((p - LIM) * 100, 1) + ' p.p. acima do limite de 15%' : 'dentro do limite de 15%')
      );
    },
    'Texto da faixa': (c) =>
      LL(c).length
        ? nf(LL(c).length) + ' carros · R$ ' + nf(sum(LL(c), (r) => r.valor) / 1e6, 1) + ' mi'
        : null,
    'Dados até (texto)': (c) => ddmmyyyy(lastD(c) ?? T),
    'Texto Atualizado em': (c) =>
      'Atualizado em ' + ddmmyyyy(T + 1) + ' 06:55  ·  dados até ' + ddmmyyyy(lastD(c) ?? T),
    'Praças acima do limite': (c) => byPraca(c, p60).filter((x) => x[1] > LIM).length,
    'Praças dentro do limite': (c) => byPraca(c, p60).filter((x) => x[1] <= LIM).length,
    'Apoio limite': () => 'limite: 15% do estoque em 60+',
    'Pior praça': (c) => {
      const t = byPraca(c, p60)
        .filter((x) => x[2] >= 25)
        .sort((a, b) => b[1] - a[1]);
      return t.length ? t[0][0] : '—';
    },
    'Pior praça apoio': (c) => {
      const t = byPraca(c, p60)
        .filter((x) => x[2] >= 25)
        .sort((a, b) => b[1] - a[1]);
      return t.length
        ? pc(t[0][1]) + ' em 60+ · ' + nf(t[0][2]) + ' carros'
        : 'nenhuma praça com 25 carros ou mais';
    },
    'Maior queda na semana': (c) => {
      const t = byPraca(c, (rs, p) => p60(rs) - p60(weeksBefore(c, 1).filter((r) => r.praca === p)))
        .filter((x) => !isNaN(x[1]))
        .sort((a, b) => a[1] - b[1]);
      return t.length && t[0][1] < 0 ? t[0][0] : '—';
    },
    'Maior queda na semana apoio': (c) => {
      const t = byPraca(c, (rs, p) => p60(rs) - p60(weeksBefore(c, 1).filter((r) => r.praca === p)))
        .filter((x) => !isNaN(x[1]))
        .sort((a, b) => a[1] - b[1]);
      return t.length && t[0][1] < 0
        ? '▼ ' + nf(Math.abs(t[0][1]) * 100, 1) + ' p.p. vs ' + refAnt(c)
        : 'nenhuma praça caiu na semana';
    },
    'Alerta 60 dias': (c) => {
      const r = LL(c).filter((x) => x.aging_dias >= 54 && x.aging_dias <= 60);
      return (
        nf(r.length) +
        ' carros · R$ ' +
        nf(sum(r, (x) => x.valor) / 1e6, 1) +
        ' mi cruzam 60 dias nos próximos 7 dias'
      );
    },
    'Carros que cruzam 60 dias': (c) => LL(c).filter((r) => r.aging_dias === 61 - c.p.n).length,
    'R$ que cruza 60 dias': (c) =>
      sum(
        LL(c).filter((r) => r.aging_dias === 61 - c.p.n),
        (r) => r.valor
      ),
    'Dias até sair (25%)': (c) =>
      quant(
        c.Q('X').map((r) => r.dur),
        0.25
      ),
    'Dias até sair (mediana)': (c) =>
      quant(
        c.Q('X').map((r) => r.dur),
        0.5
      ),
    'Dias até sair (75%)': (c) =>
      quant(
        c.Q('X').map((r) => r.dur),
        0.75
      ),
    'Dias até sair (25% a mediana)': (c) => {
      const a = c.Q('X').map((r) => r.dur);
      return a.length ? quant(a, 0.5) - quant(a, 0.25) : null;
    },
    'Dias até sair (mediana a 75%)': (c) => {
      const a = c.Q('X').map((r) => r.dur);
      return a.length ? quant(a, 0.75) - quant(a, 0.5) : null;
    },
    'Saídas do estoque': (c) => c.Q('X').length || null,
    'Valor do carro': (c) => nz(LL(c)) && sum(LL(c), (r) => r.valor),
    'Aging do carro': (c) => (LL(c).length === 1 ? LL(c)[0].aging_dias : null),
    'Status comercial do carro': (c) => {
      const a = ag.M['Aging do carro'](c);
      return a == null
        ? null
        : a <= 30
          ? 'Venda Regular'
          : a <= 45
            ? 'Campanha'
            : a <= 60
              ? 'Desovar'
              : 'Capital Parado';
    },
    'Chassi selecionado': (c) => {
      const s = new Set(LL(c).map((r) => r.chassi));
      return s.size === 1 ? 'Chassi ' + [...s][0] : 'Clique em uma linha da tabela para ver o chassi';
    },
    'Valor do evento': (c) => {
      const L = LL(c);
      const s = new Set(L.map((r) => r.chassi));
      if (s.size !== 1) return null;
      const r = L[0];
      return [
        ddmmyyyy(r.entry),
        r.entry + 30 <= T ? ddmmyyyy(r.entry + 30) : 'ainda não',
        r.entry + 60 <= T ? ddmmyyyy(r.entry + 60) : 'ainda não',
        ddmmyyyy(r.data),
        r.exit <= T ? ddmmyyyy(r.exit) : 'em estoque',
      ][c.p.ev];
    },
    'No último dia da seleção': () => 1,
  };
  const red = '#D9434E',
    grn = '#12A46B',
    amb = '#D4A21A';
  const upBad = (a, b) => (a == null || b == null ? '#9AA0A6' : a - b >= 0 ? red : grn);
  const upGood = (a, b) => (a == null || b == null ? '#9AA0A6' : a - b >= 0 ? grn : red);
  const lite = (c) => (c === red ? '#FF8A93' : c === grn ? '#7FE0AE' : c);
  ag.C = {
    'Cor % 60+': (c) => {
      const p = p60(LL(c));
      return p > LIM ? red : p > LIM * 0.8 ? amb : grn;
    },
    'Cor % 60+ (escuro)': (c) => {
      const p = p60(LL(c));
      return p > LIM ? '#FF8A93' : '#7FE0AE';
    },
    'Cor praças acima do limite (escuro)': (c) =>
      ag.M['Praças acima do limite'](c) > 0 ? '#FF8A93' : '#7FE0AE',
    'Cor aging médio (escuro)': () => '#FFFFFF',
    'Cor comp % 60+ ant': (c) => upBad(p60(LL(c)), p60(weeksBefore(c, 1))),
    'Cor comp % 60+ média 3': (c) => upBad(p60(LL(c)), m3(c, p60)),
    'Cor comp % 60+ ant (escuro)': (c) => lite(upBad(p60(LL(c)), p60(weeksBefore(c, 1)))),
    'Cor comp % 60+ média 3 (escuro)': (c) => lite(upBad(p60(LL(c)), m3(c, p60))),
    'Cor comp % 0-30 ant': (c) => upGood(share(LL(c), 0, 30), share(weeksBefore(c, 1), 0, 30)),
    'Cor comp % 0-30 média 3': (c) =>
      upGood(
        share(LL(c), 0, 30),
        m3(c, (r) => share(r, 0, 30))
      ),
    'Cor comp % 31-60 ant': (c) => upBad(share(LL(c), 31, 60), share(weeksBefore(c, 1), 31, 60)),
    'Cor comp % 31-60 média 3': (c) =>
      upBad(
        share(LL(c), 31, 60),
        m3(c, (r) => share(r, 31, 60))
      ),
    'Cor comp carros 60+ ant': (c) =>
      upBad(
        LL(c).filter((r) => r.aging_dias > 60).length,
        weeksBefore(c, 1).filter((r) => r.aging_dias > 60).length
      ),
    'Cor comp carros 60+ média 3': (c) =>
      upBad(
        LL(c).filter((r) => r.aging_dias > 60).length,
        m3(c, (r) => (r.length ? r.filter((x) => x.aging_dias > 60).length : null))
      ),
    'Cor comp R$ 60+ ant': (c) => upBad(val60(LL(c)), val60(weeksBefore(c, 1))),
    'Cor comp R$ 60+ média 3': (c) =>
      upBad(
        val60(LL(c)),
        m3(c, (r) => (r.length ? val60(r) : null))
      ),
    'Cor comp aging ant': (c) => upBad(avgAge(LL(c)), avgAge(weeksBefore(c, 1))),
    'Cor comp aging média 3': (c) => upBad(avgAge(LL(c)), m3(c, avgAge)),
    'Cor comp aging ant (escuro)': (c) => lite(upBad(avgAge(LL(c)), avgAge(weeksBefore(c, 1)))),
    'Cor comp aging média 3 (escuro)': (c) => lite(upBad(avgAge(LL(c)), m3(c, avgAge))),
    'Cor da faixa': (c) =>
      ({ '0-30': grn, '31-60': amb, '60+': red })[c.mem ? c.mem.k : (LL(c)[0] || {}).faixa_aging] ||
      '#BFBFBF',
    'Cor da idade': (c) => {
      const o = ag.order.faixa_idade.indexOf(c.mem && c.mem.k) + 1;
      return !o ? '#BFBFBF' : o <= 3 ? grn : o <= 6 ? amb : red;
    },
    'Cor D+N': (c) => (c.p.n <= 2 ? red : c.p.n <= 7 ? amb : '#C9CCD1'),
    'Cor do aging do carro': (c) => {
      const a = ag.M['Aging do carro'](c);
      return a == null ? null : a <= 30 ? grn : a <= 60 ? amb : red;
    },
    'Cor texto aging do carro': (c) => {
      const a = ag.M['Aging do carro'](c);
      return a == null ? null : a > 30 && a <= 60 ? '#1C1C1C' : '#FFFFFF';
    },
    'Cor calor fundo': (c) => {
      const p = p60(AA(c));
      return p == null
        ? '#FFFFFF'
        : p <= 0.12
          ? '#12A46B'
          : p <= 0.15
            ? '#6BCB9D'
            : p <= 0.195
              ? '#F2B8BD'
              : p <= 0.255
                ? '#E88A91'
                : '#D9434E';
    },
    'Cor calor texto': (c) => {
      const p = p60(AA(c));
      return p == null ? '#1C1C1C' : p <= 0.12 || p > 0.255 ? '#FFFFFF' : '#1C1C1C';
    },
  };

  /* ---------- esteira ---------- */
  const ES = PBI.esteira,
    LIMD = 10;
  const FX = [
    ['0-7', 0, 7, '#0E8A5A'],
    ['8-15', 8, 15, '#6BCB9D'],
    ['16-30', 16, 30, '#D4A21A'],
    ['31-60', 31, 60, '#D9434E'],
    ['60+', 61, 1e9, '#8E1B24'],
  ];
  const es = {
    facts: { Q: ES.Q },
    ent: { Fato_Esteira: 'Q', Dim_Faixa: 'Q', Dim_Serie: 'Q', Dim_Cascata: 'Q', Dim_Proximos: 'Q' },
    uniq: { Placa: 1, Chassi: 1 },
    drill: 'pg_detalhe',
    order: { Faixa: FX.map((x) => x[0]) },
  };
  const QQ = (c) => c.Q('Q');
  const at = (c, d) => (ES.QD[d] || []).filter(c.f);
  const cost = (rows) => sum(rows, (r) => r.Custo);
  const fx = (rows, i) => rows.filter((r) => r.Dias >= FX[i][1] && r.Dias <= FX[i][2]);
  const ent = (c, a, b) =>
    PBI.esteira.ALL.filter((q) => q.entry > a && q.entry <= b)
      .map((q) => ({ ...q, Dias: 0 }))
      .filter(c.f);
  const sai = (c, a, b) =>
    PBI.esteira.ALL.filter((q) => q.exit > a && q.exit <= b)
      .map((q) => ({ ...q, Dias: q.exit - q.entry }))
      .filter(c.f);
  const med3 = (c, f) => [7, 14, 21].map((k) => f(at(c, T - k))).reduce((s, x) => s + x, 0) / 3;
  const cmpE = (a, b, ref) =>
    !b ? '— vs ' + ref : (a - b >= 0 ? '▲ ' : '▼ ') + pc(Math.abs((a - b) / b)) + ' vs ' + ref;
  const days = (n) => Array.from({ length: n }, (_, i) => T - n + 1 + i);
  es.vdims = {
    'Dim_Serie.DataBase': () => days(30).map((d) => ({ k: ddmm(d), lab: ddmm(d), p: { d } })),
    'Dim_Serie.Semana': () =>
      [35, 28, 21, 14, 7, 0].map((k) => ({
        k: 'S' + PBI.isoWeek(T - k),
        lab: 'S' + PBI.isoWeek(T - k),
        p: { d: T - k },
      })),
    'Dim_Faixa.Faixa': () =>
      FX.map((x, i) => ({
        k: x[0],
        lab: x[0],
        p: { fx: i },
        sel: (r) => r.Dias === undefined || (r.Dias >= x[1] && r.Dias <= x[2]),
      })),
    'Dim_Cascata.Item': () =>
      [
        ['Fila anterior', 1],
        ['Entraram', 2],
        ['Saíram', 3],
      ].map(([k, i]) => ({ k, lab: k, p: { cas: i } })),
    'Dim_Proximos.Rotulo': () =>
      [1, 2, 3, 4, 5, 6, 7].map((n) => ({
        k: n === 1 ? 'amanhã' : 'D+' + n,
        lab: n === 1 ? 'amanhã' : 'D+' + n,
        p: { n },
      })),
  };
  es.M = {
    'Veículos Aguardando': (c) => {
      const r = c.p.d != null && c.p.d !== T ? at(c, c.p.d) : QQ(c);
      const x = c.p.fx != null ? fx(r, c.p.fx) : r;
      return x.length || null;
    },
    'Dias Médios': (c) => avg(QQ(c), (r) => r.Dias),
    'Mediana Dias': (c) => median(QQ(c).map((r) => r.Dias)),
    'Custo Total': (c) => nz(QQ(c)) && cost(QQ(c)),
    'Dias': (c) => nz(QQ(c)) && Math.max(...QQ(c).map((r) => r.Dias)),
    'Custo': (c) => nz(QQ(c)) && cost(QQ(c)),
    'Qtd Acima de 30 dias': (c) => QQ(c).filter((r) => r.Dias > 30).length || null,
    '% Acima de 30 dias': (c) => div(QQ(c).filter((r) => r.Dias > 30).length, QQ(c).length),
    'Custo Total (mi)': (c) => 'R$ ' + nf(cost(QQ(c)) / 1e6, 1) + ' mi',
    'Sub Criticos': (c) =>
      'R$ ' +
      nf(cost(QQ(c).filter((r) => r.Dias > 30)) / 1e6, 2) +
      ' mi parados · ' +
      pc(div(QQ(c).filter((r) => r.Dias > 30).length, QQ(c).length)) +
      ' da fila',
    'Texto Dados até': () => 'Dados até ' + ddmmyyyy(T),
    'Comp Veículos Ant': (c) => cmpE(QQ(c).length, at(c, T - 7).length, ddmm(T - 7)),
    'Comp Veículos Média': (c) =>
      cmpE(
        QQ(c).length,
        med3(c, (r) => r.length),
        'média 3 sem.'
      ),
    'Comp Dias Ant': (c) =>
      cmpE(
        avg(QQ(c), (r) => r.Dias),
        avg(at(c, T - 7), (r) => r.Dias),
        ddmm(T - 7)
      ),
    'Comp Dias Média': (c) =>
      cmpE(
        avg(QQ(c), (r) => r.Dias),
        med3(c, (r) => avg(r, (x) => x.Dias)),
        'média 3 sem.'
      ),
    'Comp Custo Ant': (c) => cmpE(cost(QQ(c)), cost(at(c, T - 7)), ddmm(T - 7)),
    'Comp Custo Média': (c) => cmpE(cost(QQ(c)), med3(c, cost), 'média 3 sem.'),
    'SVG Velocímetro': (c) => ({ gauge: avg(QQ(c), (r) => r.Dias) || 0 }),
    'Veículos na Data': (c) => {
      let r = at(c, c.p.d ?? T);
      if (c.p.fx != null) r = fx(r, c.p.fx);
      return r.length || null;
    },
    'Dias Médios na Data': (c) => avg(at(c, c.p.d ?? T), (r) => r.Dias),
    'Limite Dias': () => LIMD,
    'Entradas na Data': (c) => ent(c, c.p.d - 1, c.p.d).length,
    'Saídas na Data': (c) => sai(c, c.p.d - 1, c.p.d).length,
    'Entradas 7 dias': (c) => ent(c, T - 7, T).length,
    'Saídas 7 dias': (c) => sai(c, T - 7, T).length,
    'Giro 7 dias': (c) =>
      div(
        sai(c, T - 7, T).length,
        avg(days(7), (d) => at(c, d).length)
      ),
    'Dias para Girar': (c) =>
      div(
        avg(days(7), (d) => at(c, d).length),
        sai(c, T - 7, T).length / 7
      ),
    'Sub Giro': (c) =>
      'das saídas sobre o estoque médio de ' + nf(avg(days(7), (d) => at(c, d).length)) + ' veículos',
    'Sub Dias para Girar': (c) =>
      'dias para a fila atual sair, no ritmo de ' + nf(sai(c, T - 7, T).length / 7, 1) + ' saídas/dia',
    'Sub Entradas 7 dias': () => 'entradas na esteira desde ' + ddmm(T - 6),
    'Sub Saídas 7 dias': () => 'saídas da esteira desde ' + ddmm(T - 6),
    'Entraram': (c) => ent(c, T - 1, T).length || null,
    'Saíram': (c) => {
      const n = sai(c, T - 1, T).length;
      return n ? -n : null;
    },
    'Movimentação': (c) => ent(c, T - 1, T).length + sai(c, T - 1, T).length,
    'Valor Cascata': (c) =>
      [null, at(c, T - 1).length, ent(c, T - 1, T).length, -sai(c, T - 1, T).length][c.p.cas],
    '% da Fila': (c) => div(QQ(c).length, QQ(c.up).length),
    'Cruzam no Dia': (c) => QQ(c).filter((r) => r.Dias === 31 - c.p.n).length,
    'Dias Alerta': (c) => {
      const d = es.M.Dias(c);
      return d >= 24 && d <= 30 ? d : null;
    },
    'Cruza 30 em': (c) => {
      const d = es.M['Dias Alerta'](c);
      return d == null ? null : 31 - d;
    },
    'Na Seleção Proximos': (c) => (es.M['Dias Alerta'](c) == null ? 0 : 1),
    'Texto Alerta Completo': (c) => {
      const r = QQ(c).filter((x) => x.Dias >= 24 && x.Dias <= 30);
      return (
        nf(r.length) +
        ' placas · R$ ' +
        nf(cost(r) / 1e6, 1) +
        ' mi parados · passam de 30 dias até ' +
        ddmm(T + 7)
      );
    },
    'Rank Placa': (c) => es.M.Dias(c),
    'Nos Últimos 30 Dias': () => 1,
    'Nos Últimos 15 Dias': (c) => (c.p.d > T - 15 ? 1 : 0),
  };
  for (let i = 0; i < 5; i++) {
    es.M['Veículos F' + (i + 1)] = (c) => fx(QQ(c), i).length || null;
    es.M['Resumo F' + (i + 1)] = (c) =>
      'R$ ' +
      nf(cost(fx(QQ(c), i)) / 1e6, 1) +
      ' mi parados · ' +
      pc(div(cost(fx(QQ(c), i)), cost(QQ(c))), 0) +
      ' do custo';
    es.C = es.C || {};
    es.C['Heat BG F' + (i + 1)] = (c, v, x) => {
      if (!v) return '#FFFFFF';
      const t = Math.min(1, v / (x.max || 1));
      const rgb = FX[i][3].match(/\w\w/g).map((h) => parseInt(h, 16));
      return (
        '#' +
        rgb
          .map((q) =>
            Math.round(255 - (255 - q) * (0.15 + 0.85 * t))
              .toString(16)
              .padStart(2, '0')
          )
          .join('')
      );
    };
    es.C['Heat TX F' + (i + 1)] = (c, v, x) => (v && v / (x.max || 1) > 0.55 ? '#FFFFFF' : '#1C1C1C');
  }
  const lim = (d) => (d == null ? '#C9CCD1' : d > 13 ? red : d > LIMD ? amb : '#0E8A5A');
  Object.assign(es.C, {
    'Cor Comp Veículos Ant': (c) => upBad(QQ(c).length, at(c, T - 7).length),
    'Cor Comp Veículos Média': (c) =>
      upBad(
        QQ(c).length,
        med3(c, (r) => r.length)
      ),
    'Cor Comp Dias Ant': (c) =>
      upBad(
        avg(QQ(c), (r) => r.Dias),
        avg(at(c, T - 7), (r) => r.Dias)
      ),
    'Cor Comp Dias Média': (c) =>
      upBad(
        avg(QQ(c), (r) => r.Dias),
        med3(c, (r) => avg(r, (x) => x.Dias))
      ),
    'Cor Comp Custo Ant': (c) => upBad(cost(QQ(c)), cost(at(c, T - 7))),
    'Cor Comp Custo Média': (c) => upBad(cost(QQ(c)), med3(c, cost)),
    'Cor Limite Dias': (c) => lim(avg(QQ(c), (r) => r.Dias)),
    'Cor Faixa Dias': (c) => {
      const d = es.M.Dias(c);
      return d == null ? null : FX.find((x) => d >= x[1] && d <= x[2])[3];
    },
    'Cor Texto Faixa': (c) => {
      const d = es.M.Dias(c);
      return d == null ? null : d >= 8 && d <= 30 ? '#1C1C1C' : '#FFFFFF';
    },
  });

  return { saude: sh, aging: ag, esteira: es, nf, pc };
})();
