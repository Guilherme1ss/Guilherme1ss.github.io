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
