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
