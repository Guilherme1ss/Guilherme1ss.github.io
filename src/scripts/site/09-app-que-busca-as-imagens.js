/* v29: app que busca as imagens das ofertas */
{
  const go = $('#ia-go');
  if (go) {
    const F = [
      [
        'promo_GERAL_CRM.xlsx',
        [
          ['ARROZ TIPO 1 5KG', 0],
          ['FEIJAO CARIOCA 1KG', 1],
          ['CAFE TORRADO 500G', 0],
          ['QUEIJO MUSSARELA KG', 2],
          ['DETERGENTE LIQUIDO 500ML', 0],
          ['BISCOITO RECHEADO 130G', 0],
        ],
      ],
      [
        'promo_PREMIUM_CRM.xlsx',
        [
          ['AZEITE EXTRA VIRGEM 500ML', 0],
          ['VINHO TINTO 750ML', 0],
          ['CHOCOLATE 70% 100G', 1],
          ['SALMAO FILE KG', 2],
        ],
      ],
      [
        'promo_GERAL_PREMIUM_CRM.xlsx',
        [
          ['LEITE INTEGRAL 1L', 0],
          ['PAPEL HIGIENICO 12UN', 0],
          ['REFRIGERANTE 2L', 0],
          ['SABAO EM PO 1,6KG', 1],
          ['IOGURTE MORANGO 170G', 0],
        ],
      ],
    ];
    const DIR = 'C:\\Ofertas\\semana_14\\';
    const slug = (s) =>
      s
        .toLowerCase()
        .normalize('NFD')
        .replace(/[^a-z0-9 ]/g, '')
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .join('-');
    const hue = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
    let rows = [],
      fi = 0,
      ri = 0,
      run = false,
      paused = false,
      stop = false,
      ok = 0,
      fail = [],
      timer = null;
    const tb = $('#ia-t'),
      lg = $('#ia-log'),
      pa = $('#ia-pa'),
      es = $('#ia-esc');
    const pad = (n) => String(n).padStart(2, '0');
    let clk = new Date(2025, 8, 9, 9, 41, 2);
    const log = (t) => {
      const d = document.createElement('div');
      d.textContent = `${pad(clk.getHours())}:${pad(clk.getMinutes())}:${pad(clk.getSeconds())} - ${t}`;
      lg.appendChild(d);
      lg.scrollTop = lg.scrollHeight;
    };
    const tick = (s) => {
      clk = new Date(clk.getTime() + s * 1000);
    };
    const fresh = () =>
      F.map(([n, r]) =>
        r.map(([p, k]) => ({
          p,
          k,
          u: k === 1 ? `https://img.exemplo.com.br/${slug(p)}.jpg` : '',
          st: k === 1 ? 'old' : '',
        }))
      );
    const cell = (r) =>
      r.st === 'fail'
        ? '<span class="iafail">Link de miniatura, ficou para conferir</span>'
        : r.u
          ? `<span class="iaurl"><i style="--h:${hue(r.p)}" aria-hidden="true">${r.p[0]}</i><span>${r.u}</span></span>`
          : r.st === 'now'
            ? '<span class="iabusy">buscando…</span>'
            : '<span class="iaempty">vazio</span>';
    const draw = () => {
      $('#ia-fn').textContent = F[fi][0];
      tb.innerHTML = rows[fi]
        .map(
          (r, i) =>
            `<tr class="${r.st === 'now' ? 'on' : ''}"><td class="n">${i + 1}</td><td>${r.p}</td><td>${cell(r)}</td></tr>`
        )
        .join('');
    };
    const prog = () => {
      const n = rows[fi].length,
        c = Math.min(ri, n);
      $('#ia-cur').textContent = `Arquivo atual: ${F[fi][0]} (${n} linhas, ${n - c} faltando)`;
      $('#ia-pg').textContent = `Progresso: ${(n ? (c / n) * 100 : 0).toFixed(1)}% (${c}/${n})`;
    };
    const files = () => {
      $('#ia-f').innerHTML = F.map(
        (f, i) => `<li class="${run && i === fi ? 'on' : ''}">${DIR}${f[0]}</li>`
      ).join('');
    };
    const end = (msg) => {
      run = false;
      clearTimeout(timer);
      go.disabled = false;
      pa.disabled = true;
      es.disabled = true;
      pa.textContent = 'Pausar';
      paused = false;
      rows.forEach((r) =>
        r.forEach((x) => {
          if (x.st === 'now') x.st = '';
        })
      );
      draw();
      files();
      $('#ia-r').innerHTML =
        msg +
        (fail.length ? ` Ficaram para conferir: ${fail.map((f) => '<b>' + f + '</b>').join(', ')}.` : '');
    };
    const step = () => {
      if (!run) return;
      if (paused) {
        timer = setTimeout(step, 150);
        return;
      }
      if (stop) {
        log('Processo interrompido pelo usuário.');
        end(`Parado no meio. ${ok} links preenchidos; ao rodar de novo, as linhas com link são puladas.`);
        return;
      }
      const R = rows[fi];
      if (ri >= R.length) {
        log(`Planilha atualizada e salva como '${DIR}com_imagens\\${F[fi][0]}'`);
        log(`Resumo do processo salvo em '${F[fi][0].replace('.xlsx', '')}_summary.txt'`);
        if (fi < F.length - 1) {
          fi++;
          ri = 0;
          files();
          draw();
          prog();
          tick(2);
          log(`Buscando imagens para: ${F[fi][0]}`);
          timer = setTimeout(step, still ? 0 : 500);
          return;
        }
        log('Busca de imagens concluída!');
        end(`Pronto: ${ok} links preenchidos nas 3 planilhas, e as que já tinham link foram puladas.`);
        return;
      }
      const r = R[ri];
      if (r.u) {
        tick(1);
        log(`Linha ${ri + 1} já tem URL. Pulando...`);
        ri++;
        prog();
        timer = setTimeout(step, still ? 0 : 220);
        return;
      }
      r.st = 'now';
      draw();
      tick(3);
      log(`Processando linha ${ri + 1}/${R.length} - Produto: ${r.p}`);
      ri++;
      prog();
      timer = setTimeout(
        () => {
          if (!run) return;
          const w = () => {
            if (paused) {
              timer = setTimeout(w, 150);
              return;
            }
            tick(5);
            if (r.k === 2) {
              r.st = 'fail';
              fail.push(r.p);
              log('Link inválido (miniatura do Google).');
            } else {
              r.u = `https://img.exemplo.com.br/${slug(r.p)}.jpg`;
              r.st = '';
              ok++;
              log(`Link capturado: ${r.u.slice(0, 30)}...`);
            }
            draw();
            timer = setTimeout(step, still ? 0 : 420);
          };
          w();
        },
        still ? 0 : 650
      );
    };
    const reset = () => {
      clearTimeout(timer);
      run = false;
      rows = fresh();
      fi = 0;
      ri = 0;
      ok = 0;
      fail = [];
      stop = false;
      paused = false;
      clk = new Date(2025, 8, 9, 9, 41, 2);
      lg.innerHTML = '';
      go.disabled = false;
      pa.disabled = true;
      es.disabled = true;
      pa.textContent = 'Pausar';
      $('#ia-r').textContent = '';
      $('#ia-cur').textContent = 'Arquivo atual: Nenhum (0 linhas, 0 faltando)';
      $('#ia-pg').textContent = 'Progresso: 0% (0/0)';
      files();
      draw();
    };
    go.addEventListener('click', () => {
      reset();
      run = true;
      go.disabled = true;
      pa.disabled = false;
      es.disabled = false;
      files();
      log('Iniciando busca de imagens...');
      log(`Buscando imagens para: ${F[0][0]}`);
      prog();
      timer = setTimeout(step, still ? 0 : 400);
    });
    const tog = () => {
      if (!run) return;
      paused = !paused;
      pa.textContent = paused ? 'Continuar' : 'Pausar';
      log(`Processamento ${paused ? 'pausado' : 'continuado'}`);
    };
    pa.addEventListener('click', tog);
    es.addEventListener('click', () => {
      if (run) {
        stop = true;
        paused = false;
      }
    });
    $('#ia-cl').addEventListener('click', () => {
      reset();
      log('Campos limpos');
    });
    $('#ia').addEventListener('keydown', (e) => {
      if (!run) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        stop = true;
        paused = false;
      } else if (e.key === ' ' && e.target.id !== 'ia-pa' && e.target.tagName !== 'BUTTON') {
        e.preventDefault();
        tog();
      }
    });
    reset();
  }
}

/* agenda */
if ($('#ag-s')) {
  const sd = $('#ag-s');
  if (sd) {
    const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
      HRS = ['09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00', '17:00'];
    const busy = new Set();
    const r = rng(42);
    DAYS.forEach((_, d) =>
      HRS.forEach((h, k) => {
        if (r() < 0.34) busy.add(d + '|' + h);
      })
    );
    let day = 0,
      sel = null;
    $('#ag-d').innerHTML = DAYS.map(
      (d, k) => `<button type="button" aria-pressed="${k === 0}" data-d="${k}">${d}</button>`
    ).join('');
    const draw = () => {
      sd.innerHTML = HRS.map((h) => {
        const b = busy.has(day + '|' + h);
        return `<button type="button" class="slot${b ? ' busy' : ''}" aria-pressed="${sel === h}" data-h="${h}" aria-label="${h}${b ? ', ocupado' : ''}">${h}</button>`;
      }).join('');
    };
    $('#ag-d').addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      day = +b.dataset.d;
      sel = null;
      $$('#ag-d button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
      draw();
    });
    sd.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      sel = b.dataset.h;
      draw();
      $('#ag-r').textContent = busy.has(day + '|' + sel)
        ? 'Esse horário já está ocupado. Escolha outro.'
        : `${DAYS[day]}, ${sel}. Agora é só marcar.`;
    });
    $('#ag-go').addEventListener('click', () => {
      const nm = $('#ag-n').value.trim() || 'Cliente';
      if (!sel) {
        $('#ag-r').textContent = 'Escolha um horário primeiro.';
        return;
      }
      if (busy.has(day + '|' + sel)) {
        $('#ag-r').textContent = 'Esse horário já está ocupado. Escolha outro.';
        return;
      }
      busy.add(day + '|' + sel);
      $('#ag-r').textContent =
        `Horário marcado para ${nm}: ${DAYS[day]}, ${sel}. Se outra pessoa tentar o mesmo horário, ele aparece como ocupado.`;
      sel = null;
      draw();
    });
    draw();
  }
}

/* coluna para texto */
if ($('#col-i')) {
  const ci = $('#col-i');
  if (ci) {
    const upd = () => {
      let v = ci.value
        .split(/\r?\n/)
        .map((x) => x.trim())
        .filter(Boolean);
      const tot = v.length;
      if ($('#col-m').checked) v = v.map((x) => x.toUpperCase());
      if ($('#col-u').checked) v = [...new Set(v)];
      const s = $('#col-s').value.replace('\\n', '\n'),
        a = $('#col-a').value,
        b = $('#col-b').value;
      $('#col-o').textContent = v.map((x) => a + x + b).join(s) || 'Nada para mostrar ainda.';
      $('#col-r').textContent = `${tot} valores lidos, ${v.length} no resultado.`;
    };
    ['input', 'change'].forEach((ev) => $('#col').addEventListener(ev, upd));
    upd();
  }
}

/* aparecer ao rolar */
{
  document.documentElement.classList.add('js');
  const els = $$('.rv');
  if (still || !('IntersectionObserver' in window)) els.forEach((e) => e.classList.add('in'));
  else {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            io.unobserve(e.target);
          }
        }),
      { rootMargin: '0px 0px -8% 0px' }
    );
    els.forEach((e) => io.observe(e));
  }
}

/* números que contam ao aparecer */
{
  const els = $$('[data-to]');
  if (els.length && !still && 'IntersectionObserver' in window) {
    const dec = (el) => +(el.dataset.dec || 0);
    els.forEach((el) => {
      el.textContent = fmt(0, dec(el));
    });
    const run = (el) => {
      const to = +el.dataset.to,
        d = dec(el),
        T = 1500,
        t0 = performance.now();
      const f = (t) => {
        const k = Math.min(1, (t - t0) / T),
          e = 1 - Math.pow(1 - k, 4);
        el.textContent = fmt(to * e, d);
        if (k < 1) requestAnimationFrame(f);
        else el.textContent = fmt(to, d);
      };
      requestAnimationFrame(f);
    };
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (e.isIntersecting) {
            io.unobserve(e.target);
            run(e.target);
          }
        }),
      { threshold: 0.6 }
    );
    els.forEach((el) => io.observe(el));
  }
}

/* abertura: a janela com os dashboards de verdade */
{
  const seg = $('#hs-seg'),
    a = $('#hs-a'),
    t = $('#hs-t'),
    fr = $$('#hs-a .f'),
    bs = seg ? $$('#hs-seg button') : [];
  let i = 0,
    timer = null,
    vis = true;
  const show = (k, user) => {
    i = k;
    fr.forEach((f, j) => f.classList.toggle('on', j === k));
    bs.forEach((b, j) => b.setAttribute('aria-pressed', j === k));
    const b = bs[k];
    if (b) {
      t.textContent = b.dataset.t;
    }
    if (user) {
      clearInterval(timer);
      timer = null;
    }
  };
  if (seg) {
    seg.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) show(+b.dataset.i, true);
    });
    if (!still) {
      timer = setInterval(() => {
        if (vis && !document.hidden) show((i + 1) % fr.length);
      }, 4500);
      if ('IntersectionObserver' in window)
        new IntersectionObserver((es) => es.forEach((e) => (vis = e.isIntersecting))).observe(a);
    }
  }
}

/* cartões: as telas do projeto passam sozinhas quando o cartão está à vista */
{
  $$('.thumb.multi').forEach((th) => {
    const fs = $$('.f', th),
      ds = $$('.dots i', th);
    let k = 0,
      tm = null;
    const set = (n) => {
      k = n;
      fs.forEach((f, j) => f.classList.toggle('on', j === k));
      ds.forEach((d, j) => d.classList.toggle('on', j === k));
    };
    set(0);
    if (still) return;
    const run = (v) => {
      if (v && !tm)
        tm = setInterval(() => {
          if (!document.hidden) set((k + 1) % fs.length);
        }, 2800);
      if (!v && tm) {
        clearInterval(tm);
        tm = null;
      }
    };
    const card = th.closest('.card');
    if ('IntersectionObserver' in window)
      new IntersectionObserver((es) => es.forEach((e) => run(e.intersectionRatio > 0.5)), {
        threshold: [0, 0.5, 1],
      }).observe(th);
    else run(true);
    if (card)
      card.addEventListener('pointerenter', () => {
        run(false);
        set((k + 1) % fs.length);
        run(true);
      });
  });
}
