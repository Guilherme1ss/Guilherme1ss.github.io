/* robô do Vitória (v28: post de microblog numa timeline) */
{
  const go = $('#bot-go');
  if (go) {
    const tl = $('#bot-t'),
      esc = (s) =>
        String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    let last = null,
      runs = 0,
      clock = new Date(2026, 9, 5, 9, 0),
      posts = [];
    let st = { pos: 15, jg: 26, v: 8, e: 7, d: 11, sg: -9, reb: 18.4, sul: 21.7, lib: 0.6 };
    const pts = (s) => s.v * 3 + s.e,
      ren = (s) => ((pts(s) / (s.jg * 3)) * 100).toFixed(2) + '%',
      p2 = (v) => v.toFixed(2) + '%';
    const dd = (n) => String(n).padStart(2, '0'),
      dia = (t) => `${dd(t.getDate())}/${dd(t.getMonth() + 1)}/${String(t.getFullYear()).slice(2)}`;
    const texto = (s, t) =>
      [
        'VITORIA 🔴⚫',
        `📅 ${dia(t)}`,
        `\n📊 Serie A\nPosicao: ${s.pos}º\nPnts: ${pts(s)}\nJogos: ${s.jg}/38\n🎯 V: ${s.v} | E: ${s.e} | D: ${s.d}\nSG: ${s.sg}\nRendimento: ${ren(s)}`,
        `⬇🛑 Risco de Rebaixamento\n(%): ${p2(s.reb)}`,
        `🏆 Classificação Sula\n(%): ${p2(s.sul)}`,
        `🏆 Classificação Libertadores\n(%): ${p2(s.lib)}`,
        '\nFonte: UFMG',
      ].join('\n');
    const rel = (t) => {
      const m = Math.round((clock - t) / 6e4);
      return m < 60 ? 'agora' : m < 1440 ? Math.floor(m / 60) + ' h' : Math.floor(m / 1440) + ' d';
    };
    const kfmt = (n) => (n < 1000 ? String(n) : fmt(n / 1000, 1) + ' mil');
    const IC = {
      r: '<path d="M4 5h16v11H10l-6 4z"/>',
      p: '<path d="M5 11V8h13M15 5l3 3-3 3M19 13v3H6M9 19l-3-3 3-3"/>',
      l: '<path d="M12 20s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 8a3.9 3.9 0 0 1 7 2.4C19 15.7 12 20 12 20z"/>',
      v: '<path d="M5 20v-7M10 20V6M15 20v-9M20 20v-4"/>',
    };
    const svg = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
    const card = (
      p,
      i
    ) => `<article class="mbp${i === 0 && p.fresh ? ' mbnew' : ''}" data-i="${i}"><div class="mbav" aria-hidden="true">RV</div><div class="mbb">
<div class="mbh"><b>Robô do Vitória</b><span>@robo.vitoria</span><span aria-hidden="true">·</span><time title="${dia(p.t)} às ${dd(p.t.getHours())}h">${rel(p.t)}</time></div>
<p class="mbx">${esc(p.txt)}</p>
<div class="mba"><span title="Respostas">${svg('r')}<i data-k="r">${kfmt(p.c.r)}</i></span><span title="Reposts">${svg('p')}<i data-k="p">${kfmt(p.c.p)}</i></span><button type="button" class="mblk${p.liked ? ' on' : ''}" aria-pressed="${p.liked}" aria-label="Curtir">${svg('l')}<i data-k="l">${kfmt(p.c.l + (p.liked ? 1 : 0))}</i></button><span title="Visualizações">${svg('v')}<i data-k="v">${kfmt(p.c.v)}</i></span></div></div></article>`;
    const draw = () => {
      tl.innerHTML = posts.map(card).join('');
    };
    tl.addEventListener('click', (e) => {
      const b = e.target.closest('.mblk');
      if (!b) return;
      const p = posts[+b.closest('.mbp').dataset.i];
      p.liked = !p.liked;
      p.fresh = false;
      b.classList.toggle('on', p.liked);
      b.setAttribute('aria-pressed', String(p.liked));
      b.querySelector('i').textContent = kfmt(p.c.l + (p.liked ? 1 : 0));
    });
    const grow = (p) => {
      if (still) return;
      const t0 = performance.now(),
        dur = 1400,
        fim = { ...p.c };
      p.c = { r: 0, p: 0, l: 0, v: 0 };
      const step = (now) => {
        const k = Math.min(1, (now - t0) / dur),
          e = 1 - Math.pow(1 - k, 3);
        for (const n in fim) p.c[n] = Math.round(fim[n] * e);
        const a = tl.querySelector('.mbp[data-i="0"]');
        if (a && posts[0] === p)
          a.querySelectorAll('.mba i').forEach((x) => {
            const n = x.dataset.k;
            x.textContent = kfmt(p.c[n] + (n === 'l' && p.liked ? 1 : 0));
          });
        if (k < 1 && posts[0] === p) requestAnimationFrame(step);
        else p.c = fim;
      };
      requestAnimationFrame(step);
    };
    const log = (t, c) => {
      const li = document.createElement('li');
      li.textContent = t;
      if (c) li.className = c;
      $('#bot-log').prepend(li);
      while ($('#bot-log').children.length > 5) $('#bot-log').lastChild.remove();
    };
    const rodada = (s) => {
      const n = { ...s },
        r = Math.random();
      if (n.jg < 38) {
        n.jg++;
        if (r < 0.38) {
          n.v++;
          n.sg += 1 + Math.floor(Math.random() * 2);
        } else if (r < 0.68) n.e++;
        else {
          n.d++;
          n.sg -= 1 + Math.floor(Math.random() * 2);
        }
      }
      const w = r < 0.38 ? -1 : r < 0.68 ? 0 : 1;
      n.pos = Math.max(8, Math.min(19, n.pos + w * Math.round(Math.random() * 2)));
      n.reb = Math.min(95, Math.max(0.5, n.reb + w * (2 + Math.random() * 5) + (Math.random() - 0.5) * 2));
      n.sul = Math.min(90, Math.max(1, n.sul - w * (2 + Math.random() * 4) + (Math.random() - 0.5) * 2));
      n.lib = Math.max(0, n.lib - w * Math.random() * 0.6);
      return n;
    };
    go.addEventListener('click', async () => {
      go.disabled = true;
      runs++;
      if (runs > 1) clock = new Date(clock.getTime() + (clock.getHours() === 9 ? 13 : 11) * 36e5);
      const ch = $('#bot-ch').checked || !last,
        hora = `${dd(clock.getHours())}h de ${dia(clock).slice(0, 5)}`;
      log(`Execução ${runs} (${hora}): lendo a tabela e as probabilidades…`);
      await new Promise((r) => setTimeout(r, still ? 0 : 500));
      if (!ch) {
        log('Nada mudou desde o último post. Nada publicado.', 'w');
        if (posts.length) {
          posts.forEach((p) => (p.fresh = false));
          draw();
        }
      } else {
        st = last ? rodada(st) : st;
        last = st;
        posts.forEach((p) => {
          p.fresh = false;
          p.c.v += Math.round(p.c.v * 0.15);
        });
        const v = 1500 + Math.floor(Math.random() * 4000),
          p = {
            t: new Date(clock),
            txt: texto(st, clock),
            fresh: true,
            liked: false,
            c: {
              v,
              l: Math.round(v * (0.02 + Math.random() * 0.03)),
              p: Math.round(v * (0.003 + Math.random() * 0.004)),
              r: Math.round(v * (0.002 + Math.random() * 0.004)),
            },
          };
        posts.unshift(p);
        posts = posts.slice(0, 4);
        draw();
        grow(p);
        log('Mudou: post publicado no topo e guardado como último.');
      }
      $('#bot-ch').checked = false;
      go.disabled = false;
      go.textContent = 'Rodar de novo';
    });
  }
}
