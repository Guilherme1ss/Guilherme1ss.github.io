/* Modelo de dados fictício dos três painéis (uma única "empresa" inventada, gerada por semente).
   Todos os números são inventados e de propósito bem diferentes de qualquer operação real. */
const PBI = (() => {
  const T = 0;
  const T0 = Date.UTC(2026, 11, 13);
  const DAY = 864e5;
  const mk = (s) => () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = mk(20261213);
  const pick = (a) => a[Math.floor(R() * a.length)];
  const between = (a, b) => a + (b - a) * R();
  const gauss = () => {
    let u = 0,
      v = 0;
    while (!u) u = R();
    while (!v) v = R();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  };
  const poisson = (l) => {
    let L = Math.exp(-l),
      k = 0,
      p = 1;
    do {
      k++;
      p *= R();
    } while (p > L);
    return k - 1;
  };
  const dt = (d) => new Date(T0 + d * DAY);
  const ddmm = (d) => {
    const x = dt(d);
    return String(x.getUTCDate()).padStart(2, '0') + '/' + String(x.getUTCMonth() + 1).padStart(2, '0');
  };
  const ddmmyyyy = (d) => ddmm(d) + '/' + dt(d).getUTCFullYear();
  const isoWeek = (d) => {
    const x = dt(d);
    const t = new Date(Date.UTC(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()));
    const dn = (t.getUTCDay() + 6) % 7;
    t.setUTCDate(t.getUTCDate() - dn + 3);
    const f = new Date(Date.UTC(t.getUTCFullYear(), 0, 4));
    return 1 + Math.round(((t - f) / DAY - 3 + ((f.getUTCDay() + 6) % 7)) / 7);
  };
  const L3 = 'ABCDEFGHJKLMNPRSTUVWXYZ';
  const plate = () =>
    pick(L3) +
    pick(L3) +
    pick(L3) +
    Math.floor(R() * 10) +
    pick(L3) +
    String(Math.floor(R() * 100)).padStart(2, '0');
  const VIN = 'ABCDEFGHJKLMNPRSTUVWXYZ0123456789';
  const chassi = () => {
    let s = 'XF';
    for (let i = 0; i < 15; i++) s += VIN[Math.floor(R() * VIN.length)];
    return s;
  };

  const PRACAS = ['Capital', 'Litoral', 'Serra', 'Vale', 'Planalto', 'Interior', 'Fronteira'];
  const DIR = {
    Capital: 'Diretoria Norte',
    Litoral: 'Diretoria Norte',
    Serra: 'Diretoria Sul',
    Vale: 'Diretoria Sul',
    Planalto: 'Diretoria Leste',
    Interior: 'Diretoria Leste',
    Fronteira: 'Diretoria Oeste',
  };
  const BANDS = ['Alfa', 'Beta', 'Gama', 'Delta', 'Sigma', 'Ômega'];
  const PREMIUM = new Set(['Gama', 'Ômega']);
  const NLOJ = { Capital: 3, Litoral: 2, Serra: 2, Vale: 2, Planalto: 2, Interior: 2, Fronteira: 1 };
  const LOJAS = [];
  for (const p of PRACAS) {
    const bs = BANDS.slice()
      .sort(() => R() - 0.5)
      .slice(0, NLOJ[p]);
    for (const b of bs)
      LOJAS.push({
        loja: p + ' ' + b,
        praca: p,
        bandeira: 'Marca ' + b,
        diretor: DIR[p],
        segmento: PREMIUM.has(b) ? 'Premiums' : 'Gerais',
        peso: p === 'Capital' ? 1.6 : between(0.6, 1.2),
      });
  }
  const FAMS = [
    ['Aster', 'Hatch', 62],
    ['Lumo', 'Hatch', 58],
    ['Brisa', 'Hatch', 55],
    ['Pique', 'Hatch', 49],
    ['Nimbo', 'Hatch', 52],
    ['Lince', 'Hatch', 132],
    ['Orla', 'Sedã', 78],
    ['Rumo', 'Sedã', 84],
    ['Prisma', 'Sedã', 92],
    ['Bora', 'Sedã', 71],
    ['Áurea', 'Sedã', 210],
    ['Vento', 'SUV', 115],
    ['Kora', 'SUV', 128],
    ['Trilha', 'SUV', 139],
    ['Atlas', 'SUV', 165],
    ['Duna', 'SUV', 104],
    ['Faro', 'SUV', 121],
    ['Zênite', 'SUV', 245],
    ['Nexo', 'SUV', 280],
    ['Tauro', 'Picape', 142],
    ['Cobre', 'Picape', 118],
    ['Selva', 'Picape', 260],
    ['Fluxo', 'Utilitário', 88],
    ['Carga', 'Utilitário', 96],
  ].map(([n, cat, k]) => {
    const pop = Math.pow(R(), 1.6) * 2.4 + 0.25;
    const h = Math.min(0.97, Math.max(0.05, 0.55 + gauss() * 0.22));
    const ver = [
      ['1.0', '1.0 Turbo', '1.6 Aut.'],
      ['2.0', '2.0 Aut.', '1.5 Turbo'],
      ['Diesel 4x2', 'Diesel 4x4', 'Flex'],
    ][cat === 'Picape' || cat === 'Utilitário' ? 2 : k > 100 ? 1 : 0];
    return {
      familia: n,
      cat,
      base: k * 1000,
      pop,
      h,
      mods: ver.map((v) => n + ' ' + v),
      trend: gauss() * 0.9,
      tipo: cat === 'Picape' || cat === 'Utilitário' ? 'Comercial leve' : 'Automóvel',
      ader: Math.min(0.98, Math.max(0.35, 0.45 + h * 0.45 + gauss() * 0.08)),
    };
  });

  /* carros: entram, ficam um tempo e saem (venda ou outras saídas) */
  const CARS = [];
  for (let d = -300; d <= T; d++) {
    for (const f of FAMS) {
      const n = poisson(f.pop * 0.14);
      for (let i = 0; i < n; i++) {
        let lj = LOJAS[0],
          w = R() * LOJAS.reduce((s, l) => s + l.peso, 0);
        for (const l of LOJAS) {
          w -= l.peso;
          if (w <= 0) {
            lj = l;
            break;
          }
        }
        const med =
          30 +
          (1 - f.h) * 70 +
          (lj.praca === 'Fronteira' ? 14 : lj.praca === 'Interior' ? 8 : lj.praca === 'Capital' ? -6 : 0);
        const dur = Math.max(1, Math.round(med * Math.exp(gauss() * 0.62)));
        const valor = Math.round((f.base * between(0.82, 1.22)) / 100) * 100;
        const out = d + dur;
        CARS.push({
          chassi: chassi(),
          placa: plate(),
          familia: f.familia,
          modelo: pick(f.mods),
          valor,
          entry: d,
          exit: out,
          venda: R() > 0.07,
          mg: Math.max(-0.04, 0.085 + f.h * 0.07 + gauss() * 0.035),
          ...lj,
          tipo_veiculo: f.tipo,
          F: f,
        });
      }
    }
  }
  const age = (a) =>
    a <= 30
      ? '0-30'
      : a <= 60
        ? '31-60'
        : a <= 90
          ? '61-90'
          : a <= 120
            ? '91-120'
            : a <= 180
              ? '121-180'
              : '180+';
  const status = (a) =>
    a <= 30 ? 'Venda Regular' : a <= 45 ? 'Campanha' : a <= 60 ? 'Desovar' : 'Capital Parado';
  const faixaPreco = (v) =>
    v <= 60000
      ? 'Até R$ 60 mil'
      : v <= 90000
        ? 'R$ 60 a 90 mil'
        : v <= 130000
          ? 'R$ 90 a 130 mil'
          : v <= 200000
            ? 'R$ 130 a 200 mil'
            : 'Acima de R$ 200 mil';
  const snap = (d) => CARS.filter((c) => c.entry <= d && c.exit > d);

  /* notas das famílias numa data (estoque na data + vendas dos 90 dias anteriores) */
  const mm = (a, f) => {
    const v = a.map(f);
    const lo = Math.min(...v),
      hi = Math.max(...v);
    return (x) => (hi > lo ? (f(x) - lo) / (hi - lo) : 0.5);
  };
  function familyScores(d) {
    const st = snap(d),
      sales = CARS.filter((c) => c.venda && c.exit <= d && c.exit > d - 90);
    const totR = sales.reduce((s, c) => s + c.valor * (1 + c.mg), 0) || 1,
      totU = sales.length || 1;
    const rows = FAMS.map((f) => {
      const e = st.filter((c) => c.familia === f.familia),
        v = sales.filter((c) => c.familia === f.familia);
      const un = e.length,
        vj = v.length,
        ag = un ? e.reduce((s, c) => s + d - c.entry, 0) / un : 0;
      const p90 = un ? e.filter((c) => d - c.entry > 90).length / un : 0;
      const rv = v.reduce((s, c) => s + c.valor * (1 + c.mg), 0),
        mg = rv ? v.reduce((s, c) => s + c.valor * c.mg, 0) / rv : 0;
      return {
        familia: f.familia,
        F: f,
        estoque_un: un,
        vendas_janela: vj,
        giro: vj / (un + vj || 1),
        cobertura_dias: vj ? un / (vj / 90) : 999,
        aging_medio: ag,
        pct_estoque_90d: p90,
        margem_pct: vj > 1 ? mg : 0,
        aderencia_praca: f.ader,
        share_grupo: rv / totR,
        share_unid: vj / totU,
      };
    });
    const nG = mm(rows, (r) => r.giro),
      nC = mm(rows, (r) => Math.min(r.cobertura_dias, 400)),
      nA = mm(rows, (r) => r.aging_medio),
      nP = mm(rows, (r) => r.pct_estoque_90d),
      nS = mm(rows, (r) => r.share_grupo),
      nM = mm(rows, (r) => r.margem_pct);
    for (const r of rows) {
      r.liquidez = 100 * (0.55 * nG(r) + 0.45 * (1 - nC(r)));
      r.capital = 100 * (0.5 * (1 - nA(r)) + 0.5 * (1 - nP(r)));
      r.mercado = 100 * (0.55 * nS(r) + 0.45 * r.aderencia_praca);
      r.rentabilidade = 100 * nM(r);
      r.indice = Math.max(
        18,
        Math.min(
          94,
          18 + 0.82 * (0.35 * r.liquidez + 0.3 * r.capital + 0.2 * r.mercado + 0.15 * r.rentabilidade) - 17
        )
      );
    }
    return rows;
  }
  const CL = (g) =>
    g == null
      ? null
      : g >= 75
        ? 'Saudável'
        : g >= 65
          ? 'Regular'
          : g >= 50
            ? 'Atenção'
            : g >= 30
              ? 'Risco'
              : 'Crítico';
  const HIST = [];
  for (let k = 11; k >= 0; k--)
    HIST.push({
      d: T - 7 * k,
      sem: 'S' + isoWeek(T - 7 * k),
      fam: Object.fromEntries(familyScores(T - 7 * k).map((r) => [r.familia, r])),
    });
  const FAMNOW = HIST[11].fam,
    FAMPREV = HIST[10].fam;
  const fams = Object.values(FAMNOW);
  const medShare = (() => {
    const s = fams.map((r) => r.share_unid).sort((a, b) => a - b);
    return (s[11] + s[12]) / 2;
  })();
  const PIL = ['Liquidez', 'Capital', 'Mercado', 'Rentabilidade'];
  const ACAO = {
    Liquidez: 'Rever preço e acelerar o giro',
    Capital: 'Desovar carros acima de 90 dias',
    Mercado: 'Levar o estoque para as praças que vendem',
    Rentabilidade: 'Rever custo de compra e margem',
  };
  const rankTop = fams.slice().sort((a, b) => b.indice - a.indice),
    rankBot = fams.slice().sort((a, b) => a.indice - b.indice);
  for (const r of fams) {
    r.classe = CL(r.indice);
    r.quadrante =
      r.indice >= 65
        ? r.share_unid >= medShare
          ? 'Motores'
          : 'Nicho saudável'
        : r.share_unid >= medShare
          ? 'Volume em alerta'
          : 'Candidatos a sair';
    const ps = {
      Liquidez: r.liquidez,
      Capital: r.capital,
      Mercado: r.mercado,
      Rentabilidade: r.rentabilidade,
    };
    r.pilar_fraco = PIL.reduce((a, b) => (ps[a] <= ps[b] ? a : b));
    r.acao = ACAO[r.pilar_fraco];
    r.rank_indice_top = rankTop.indexOf(r) + 1;
    r.rank_indice_bottom = rankBot.indexOf(r) + 1;
  }
  const QUAD = [
    { quadrante: 'Motores', acao: 'Priorizar compra e captação' },
    { quadrante: 'Nicho saudável', acao: 'Manter, sem aumentar' },
    { quadrante: 'Volume em alerta', acao: 'Rever preço e mix da praça' },
    { quadrante: 'Candidatos a sair', acao: 'Desovar e frear captação' },
  ];
  const famAttrs = (c, fam) => ({ classe: fam.classe, quadrante: fam.quadrante, faixa: faixaPreco(c.valor) });
  const estRec = (c, d) => {
    const a = d - c.entry;
    return {
      ...c,
      aging_dias: a,
      faixa_aging: age(a),
      status_comercial: status(a),
      ...famAttrs(c, FAMNOW[c.familia]),
    };
  };

  const saude = {
    E: snap(T).map((c) => estRec(c, T)),
    P: snap(T - 7).map((c) => estRec(c, T - 7)),
    V: CARS.filter((c) => c.venda && c.exit <= T && c.exit > T - 90).map((c) => ({
      ...c,
      data: ddmmyyyy(c.exit),
      dnum: c.exit,
      valor: Math.round(c.valor * (1 + c.mg)),
      margem: Math.round(c.valor * c.mg),
      ...famAttrs(c, FAMNOW[c.familia]),
    })),
    R: [],
    H: HIST.map((h) => ({ ...h, rows: snap(h.d).map((c) => ({ ...c, gs: h.fam[c.familia].indice })) })),
    fam: FAMNOW,
    famPrev: FAMPREV,
    fams,
    quad: QUAD,
    CL,
    PIL,
  };
  for (let i = 0; i < 41; i++) {
    const f = pick(FAMS),
      lj = pick(LOJAS),
      fam = FAMNOW[f.familia];
    const valor = Math.round((f.base * between(0.85, 1.2)) / 100) * 100;
    saude.R.push({
      chassi: chassi(),
      familia: f.familia,
      modelo: pick(f.mods),
      valor,
      ...lj,
      tipo_veiculo: f.tipo,
      F: f,
      status_pagamento: pick(['Pago', 'Pago', 'Pendente', 'Em análise']),
      classe_receber: fam.classe,
      ...famAttrs({ valor }, fam),
    });
  }

  /* aging: uma foto por semana, 16 semanas */
  const fidade = (a) =>
    a <= 10
      ? '0-10'
      : a <= 20
        ? '11-20'
        : a <= 30
          ? '21-30'
          : a <= 40
            ? '31-40'
            : a <= 50
              ? '41-50'
              : a <= 60
                ? '51-60'
                : a <= 90
                  ? '61-90'
                  : a <= 120
                    ? '91-120'
                    : '120+';
  const A = [],
    AD = [];
  for (let k = 15; k >= 0; k--) {
    const d = T - 7 * k;
    AD.push(d);
    for (const c of snap(d)) {
      const a = d - c.entry;
      A.push({
        chassi: c.chassi,
        modelo: c.modelo,
        familia: c.familia,
        loja: c.loja,
        praca: c.praca,
        bandeira: c.bandeira,
        diretoria: c.diretor,
        segmento: c.segmento,
        valor: c.valor,
        data: d,
        rotulo_semana: 'S' + isoWeek(d),
        aging_dias: a,
        faixa_aging: a <= 30 ? '0-30' : a <= 60 ? '31-60' : '60+',
        faixa_idade: fidade(a),
        entry: c.entry,
        exit: c.exit,
      });
    }
  }
  const X = CARS.filter((c) => c.exit <= T && c.exit > T - 90).map((c) => ({
    praca: c.praca,
    loja: c.loja,
    bandeira: c.bandeira,
    diretoria: c.diretor,
    segmento: c.segmento,
    dur: c.exit - c.entry,
  }));
  const aging = { A, AD, X, T };

  /* esteira de entrada: carros comprados esperando a preparação */
  const Q = [];
  const FIN = ['Varejo', 'Varejo', 'Varejo', 'Atacado', 'Frota'];
  for (let d = -120; d <= T; d++) {
    const n = poisson(3.6 + 0.9 * Math.sin(d / 9));
    for (let i = 0; i < n; i++) {
      const f = pick(FAMS),
        lj = pick(LOJAS);
      const slow = R() < 0.15;
      const dur = Math.max(
        1,
        Math.round(slow ? between(28, 85) : 11 * Math.exp(gauss() * 0.5) + (lj.praca === 'Fronteira' ? 4 : 0))
      );
      const pl = plate(),
        ch = chassi(),
        mod = pick(f.mods);
      Q.push({
        Placa: pl,
        Chassi: ch,
        Modelo: mod,
        'Veículo': mod + ' · ' + (2019 + Math.floor(R() * 6)),
        Filial: lj.loja,
        Marca: lj.bandeira,
        Categoria: f.cat,
        Finalidade: pick(FIN),
        Custo: Math.round((f.base * between(0.8, 1.15)) / 100) * 100,
        entry: d,
        exit: d + dur,
        Busca: (pl + ' ' + ch).toLowerCase(),
      });
    }
  }
  const qAt = (d) =>
    Q.filter((q) => q.entry <= d && q.exit > d).map((q) => ({ ...q, Dias: d - q.entry, data: d }));
  const QD = {};
  for (let d = -45; d <= T; d++) QD[d] = qAt(d);
  const esteira = { Q: QD[T], QD, ALL: Q, T };

  return { T, T0, ddmm, ddmmyyyy, isoWeek, saude, aging, esteira, LOJAS, PRACAS, CL };
})();
