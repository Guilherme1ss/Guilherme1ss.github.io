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
