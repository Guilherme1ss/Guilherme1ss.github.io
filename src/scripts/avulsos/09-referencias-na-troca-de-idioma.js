/* referências: na troca de idioma, as letras se desfazem em poeira e se montam no outro idioma */
{
  const L = document.getElementById('lng');
  if (L && document.querySelector('.lsfx-on') && Element.prototype.animate) {
    const rm = matchMedia('(prefers-reduced-motion: reduce)');
    let busy = 0;
    /* as letras: cada caractere visível é desenhado num canvas e vira partículas */
    const SKIP = '.lng,#dsprev,.ptl,.mobnote,.lsfx,script,style,svg,canvas,textarea,input,select';
    /* tamanho real da janela, em px de CSS; vale para qualquer zoom do navegador e para o celular */
    const vp = () => ({
      W: document.documentElement.clientWidth || innerWidth,
      H: innerHeight,
    });
    /* o que o elemento deixa ver: recorte dos pais com overflow, opacidade somada e texto escondido */
    function view(el, memo) {
      if (!el || el === document.documentElement) return { l: -1e9, t: -1e9, r: 1e9, b: 1e9, op: 1, off: 0 };
      if (memo.has(el)) return memo.get(el);
      const up = view(el.parentElement, memo),
        cs = getComputedStyle(el),
        v = { l: up.l, t: up.t, r: up.r, b: up.b, op: up.op * +cs.opacity, off: up.off };
      if (cs.clip && cs.clip !== 'auto' && cs.position !== 'static' && cs.position !== 'relative') v.off = 1;
      if (
        cs.overflowX !== 'visible' ||
        cs.overflowY !== 'visible' ||
        (cs.clipPath && cs.clipPath !== 'none')
      ) {
        const b = el.getBoundingClientRect();
        if (b.width < 2 || b.height < 2) v.off = 1;
        v.l = Math.max(v.l, b.left);
        v.t = Math.max(v.t, b.top);
        v.r = Math.min(v.r, b.right);
        v.b = Math.min(v.b, b.bottom);
      }
      memo.set(el, v);
      return v;
    }
    /* elemento fixo ou grudado no topo (cabeçalho, avisos) que fica por cima do texto */
    function onTop(el, memo) {
      if (!el || el === document.body || el === document.documentElement) return 0;
      if (memo.has(el)) return memo.get(el);
      const p = getComputedStyle(el).position,
        v = p === 'fixed' || p === 'sticky' ? 1 : onTop(el.parentElement, memo);
      memo.set(el, v);
      return v;
    }
    function grab() {
      const { W, H } = vp(),
        list = [],
        els = new Set(),
        memo = new Map(),
        tops = new Map(),
        rg = document.createRange(),
        tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      let n,
        cnt = 0;
      while ((n = tw.nextNode()) && cnt < 2600) {
        const v = n.nodeValue;
        if (!v || !v.trim()) continue;
        const pe = n.parentElement;
        if (!pe || pe.closest(SKIP)) continue;
        rg.selectNodeContents(n);
        const bb = rg.getBoundingClientRect();
        if (!bb.width || bb.bottom < 0 || bb.top > H || bb.right < 0 || bb.left > W) continue;
        const cs = getComputedStyle(pe);
        if (cs.visibility === 'hidden') continue;
        const vw = view(pe, memo);
        if (vw.off || vw.op < 0.05 || vw.r <= vw.l || vw.b <= vw.t) continue;
        /* elemento com escala (transform): a letra é desenhada no tamanho que aparece na tela */
        const fs = parseFloat(cs.fontSize) || 16,
          ow = pe.offsetWidth,
          sc = ow ? pe.getBoundingClientRect().width / ow : 1,
          k = sc > 0.2 && Math.abs(sc - 1) > 0.02 ? sc : 1;
        const font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + fs * k + 'px ' + cs.fontFamily,
          up = cs.textTransform === 'uppercase',
          col = cs.color;
        let any = 0;
        for (let i = 0; i < v.length; i++) {
          let ch = v[i];
          const c = v.charCodeAt(i);
          if (c >= 0xd800 && c < 0xdc00) {
            ch = v.substr(i, 2);
          }
          if (/\s/.test(ch)) {
            continue;
          }
          rg.setStart(n, i);
          rg.setEnd(n, i + ch.length);
          const r = rg.getClientRects()[0];
          if (ch.length > 1) i++;
          if (!r || !r.width || r.bottom < 0 || r.top > H || r.right < 0 || r.left > W) continue;
          /* letra cortada pelo pai (carrossel, caixa com rolagem) fica de fora */
          const cx = r.left + r.width / 2,
            cy = r.top + r.height / 2;
          if (cx < vw.l || cx > vw.r || cy < vw.t || cy > vw.b) continue;
          /* letra escondida embaixo do cabeçalho fixo também fica de fora */
          const hit = document.elementFromPoint(cx, cy);
          if (
            hit &&
            hit !== pe &&
            !pe.contains(hit) &&
            !hit.contains(pe) &&
            onTop(hit, tops) &&
            !onTop(pe, tops)
          )
            continue;
          list.push({
            ch: up ? ch.toUpperCase() : ch,
            x: r.left,
            y: r.top,
            h: r.height,
            font,
            col,
            op: Math.min(1, vw.op),
          });
          any = 1;
          cnt++;
        }
        if (any) els.add(pe);
      }
      return { list, els: [...els] };
    }
    /* assinatura das posições, para saber se o texto novo ainda se mexeu depois da troca */
    const sig = (g) => {
      let s = g.list.length;
      for (const o of g.list) s = (s * 31 + Math.round(o.x) * 7 + Math.round(o.y)) % 1e9;
      return s;
    };
    function raster(g, dpr) {
      const { W, H } = vp(),
        CW = Math.round(W * dpr),
        CH = Math.round(H * dpr),
        c = document.createElement('canvas');
      c.width = CW;
      c.height = CH;
      const x = c.getContext('2d', { willReadFrequently: true });
      x.scale(dpr, dpr);
      x.textBaseline = 'alphabetic';
      let lf = '';
      for (const o of g.list) {
        if (o.font !== lf) {
          x.font = o.font;
          lf = o.font;
        }
        const m = x.measureText(o.ch),
          as = m.fontBoundingBoxAscent || parseFloat(o.font) * 0.8,
          de = m.fontBoundingBoxDescent || parseFloat(o.font) * 0.2;
        x.fillStyle = o.col;
        x.globalAlpha = o.op;
        x.fillText(o.ch, o.x, o.y + (o.h - (as + de)) / 2 + as);
      }
      const d = x.getImageData(0, 0, CW, CH).data;
      let tot = 0;
      for (let i = 3; i < d.length; i += 32) if (d[i] > 80) tot++;
      tot *= 8;
      const st = Math.max(1, Math.round(Math.sqrt(tot / 15000))),
        ps = [];
      let x0 = CW,
        x1 = 0;
      for (let y = 0; y < CH; y += st)
        for (let xx = 0; xx < CW; xx += st) {
          const k = (y * CW + xx) * 4;
          if (d[k + 3] > 80) {
            ps.push({
              x: xx,
              y,
              c: d[k] | (d[k + 1] << 8) | (d[k + 2] << 16),
              a: d[k + 3],
              n: Math.random(),
              m: Math.random(),
            });
            if (xx < x0) x0 = xx;
            if (xx > x1) x1 = xx;
          }
        }
      return { c, ps, st, CW, CH, x0, sp: Math.max(1, x1 - x0) };
    }
    function hideText(els, on) {
      els.forEach((e) => e.classList.toggle('lsfx-t', on));
    }
    function swap(l) {
      const dpr = Math.min(2, devicePixelRatio || 1),
        A = grab(),
        RA = raster(A, dpr),
        CW = RA.CW,
        CH = RA.CH,
        cv = document.createElement('canvas');
      cv.className = 'lsfx';
      cv.setAttribute('aria-hidden', 'true');
      cv.width = CW;
      cv.height = CH;
      /* o canvas ocupa exatamente a janela medida, e não 100vw/100vh (no celular e com zoom eles diferem) */
      cv.style.width = CW / dpr + 'px';
      cv.style.height = CH / dpr + 'px';
      document.body.appendChild(cv);
      const g = cv.getContext('2d');
      const pc = document.createElement('canvas');
      pc.width = CW;
      pc.height = CH;
      const px = pc.getContext('2d'),
        img = px.createImageData(CW, CH),
        buf = new Uint32Array(img.data.buffer);
      hideText(A.els, 1);
      let B = null,
        RB = null;
      const t0 = performance.now(),
        SW = 400,
        LIFE = 620,
        JIT = 80,
        /* o idioma só troca depois que a frente de saída passou por todo o texto antigo */
        IN0 = SW + JIT + 40,
        TRAV = 460,
        K = dpr;
      const put = (x, y, s, c, a) => {
        x |= 0;
        y |= 0;
        if (x < 0 || y < 0 || x + s > CW || y + s > CH || a < 4) return;
        const v = (c | (a << 24)) >>> 0;
        for (let j = 0; j < s; j++) {
          const o = (y + j) * CW + x;
          for (let i = 0; i < s; i++) buf[o + i] = v;
        }
      };
      let gone = 0;
      /* mede o texto novo com tudo visível e volta a esconder */
      const take = () => {
        if (gone) return;
        hideText(A.els, 0);
        if (B) hideText(B.els, 0);
        const nb = grab();
        hideText(A.els, 1);
        hideText(nb.els, 1);
        if (!B || sig(nb) !== sig(B)) {
          if (B) B.els.forEach((e) => nb.els.includes(e) || e.classList.remove('lsfx-t'));
          B = nb;
          RB = raster(B, dpr);
        }
      };
      setTimeout(() => {
        window.__setLang(l);
        /* espera o layout assentar (dois quadros) e confere de novo antes da montagem começar */
        requestAnimationFrame(() => requestAnimationFrame(take));
        setTimeout(take, TRAV - 60);
      }, IN0 - 30);
      /* fim da animação; também encerra na hora se a janela mudar de tamanho ou de zoom */
      const end = () => {
        if (gone) return;
        gone = 1;
        removeEventListener('resize', end);
        hideText(A.els, 0);
        if (B) hideText(B.els, 0);
        cv.remove();
        busy = 0;
      };
      addEventListener('resize', end);
      function fr(now) {
        const t = now - t0;
        g.clearRect(0, 0, CW, CH);
        buf.fill(0);
        let live = 0;
        /* saída: a frente varre da esquerda para a direita; o que ainda não foi atingido continua nítido */
        const sa = RA.st,
          cut = RA.x0 + Math.max(0, (t - JIT) / SW) * RA.sp;
        if (t < SW + JIT) {
          g.save();
          g.beginPath();
          g.rect(cut, 0, CW - cut, CH);
          g.clip();
          g.drawImage(RA.c, 0, 0);
          g.restore();
        }
        for (const p of RA.ps) {
          const d0 = ((p.x - RA.x0) / RA.sp) * SW + p.n * JIT,
            a = (t - d0) / LIFE;
          if (a < 0) {
            if (p.x < cut) {
              put(p.x, p.y, sa, p.c, p.a);
            }
            live++;
            continue;
          }
          if (a >= 1) continue;
          live++;
          const e = (a * LIFE) / 1000,
            f = 1 - a,
            tx =
              p.x +
              K * ((50 + p.m * 150) * e + 110 * e * e + Math.sin((p.y * 0.05) / K + e * 9 + p.n * 6) * 7 * a),
            ty =
              p.y +
              K * ((-24 - p.n * 80) * e - 50 * e * e + Math.cos((p.x * 0.04) / K + e * 7 + p.m * 5) * 6 * a);
          put(tx, ty, a > 0.55 && sa > 1 ? sa - 1 : sa, p.c, p.a * f * f);
        }
        /* chegada: a poeira volta com o vento e monta as letras novas da esquerda para a direita */
        let done = 0;
        if (RB) {
          const ti = t - IN0,
            sb = RB.st,
            front = RB.x0 + Math.max(0, (ti - TRAV - JIT) / SW) * RB.sp;
          for (const p of RB.ps) {
            if (p.x < front) continue;
            const st = ((p.x - RB.x0) / RB.sp) * SW + p.n * JIT,
              a = (ti - st) / TRAV;
            if (a <= 0) continue;
            const k = Math.min(1, a),
              o = 1 - k,
              q = o * o * o;
            put(
              p.x - K * ((80 + p.m * 140) * q + Math.sin((p.y * 0.05) / K + p.n * 5) * 14 * q),
              p.y + K * ((36 + p.n * 60) * q + Math.cos((p.x * 0.04) / K + p.m * 4) * 9 * q),
              sb,
              p.c,
              p.a * Math.min(1, k * 1.6)
            );
          }
          done = ti > 0 && front >= RB.x0 + RB.sp + 1;
          px.putImageData(img, 0, 0);
          g.drawImage(pc, 0, 0);
          if (front > RB.x0) {
            g.save();
            g.beginPath();
            g.rect(0, 0, front, CH);
            g.clip();
            g.drawImage(RB.c, 0, 0);
            g.restore();
          }
        } else {
          px.putImageData(img, 0, 0);
          g.drawImage(pc, 0, 0);
        }
        if (gone) return;
        if ((done && !live) || t > 3500) {
          end();
          return;
        }
        requestAnimationFrame(fr);
      }
      requestAnimationFrame(fr);
    }
    L.addEventListener(
      'click',
      (e) => {
        const b = e.target.closest('button[data-l]');
        if (!b) return;
        const cur = document.documentElement.lang.startsWith('en') ? 'en' : 'pt',
          l = b.dataset.l;
        if (l === cur || !window.__setLang) return;
        e.stopImmediatePropagation();
        e.preventDefault();
        if (busy) return;
        if (rm.matches) {
          window.__setLang(l);
          return;
        }
        busy = 1;
        try {
          swap(l);
        } catch (err) {
          window.__setLang(l);
          busy = 0;
        }
      },
      true
    );
  }
}
