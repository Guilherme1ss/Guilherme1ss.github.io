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
