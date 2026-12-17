/* referências: arma de portais no botão do modo planilha, abre um portal verde e atravessa para a planilha */
{
  const a = document.querySelector('.bar .hplan'),
    pl = document.querySelector('.ptl'),
    fx = document.querySelector('.ptfx'),
    of = document.createElement('canvas');
  if (a && pl && fx) {
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      hov = matchMedia('(hover:hover)').matches,
      TAU = Math.PI * 2;
    let t = 0,
      going = 0,
      raf = 0,
      t0 = 0,
      sp = [];
    const mix = (x, y, f) => x.map((v, i) => Math.round(v + (y[i] - v) * f)),
      rgb = (c, al) => 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + al + ')';
    function rim(g, cx, cy, R, t) {
      /* mais pontos quando o portal cresce, para a borda não ficar em pedaços numa tela grande */
      const n = Math.round(Math.min(360, Math.max(90, R / 5)));
      g.beginPath();
      for (let i = 0; i <= n; i++) {
        const q = (i / n) * TAU,
          r =
            R *
            (1 +
              0.045 * Math.sin(5 * q + t * 2.6) +
              0.03 * Math.sin(9 * q - t * 3.4) +
              0.015 * Math.sin(17 * q + t * 5));
        const x = cx + r * Math.cos(q),
          y = cy + r * Math.sin(q);
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath();
    }
    function portal(g, cx, cy, R, t, w) {
      if (R < 1) return;
      w = w || 0;
      const OUT = mix([126, 240, 80], [190, 232, 210], w),
        MID = mix([60, 190, 40], [70, 120, 110], w),
        DEEP = mix([16, 70, 14], [6, 18, 22], w),
        CORE = mix([235, 255, 214], [250, 252, 255], w);
      let gr = g.createRadialGradient(cx, cy, R * 0.7, cx, cy, R * 1.45);
      gr.addColorStop(0, rgb(OUT, 0.45));
      gr.addColorStop(1, rgb(OUT, 0));
      g.fillStyle = gr;
      g.beginPath();
      g.arc(cx, cy, R * 1.45, 0, TAU);
      g.fill();
      g.save();
      rim(g, cx, cy, R, t);
      gr = g.createRadialGradient(cx, cy, 0, cx, cy, R);
      gr.addColorStop(0, rgb(CORE, 1));
      gr.addColorStop(0.18, rgb(mix(CORE, MID, 0.35), 1));
      gr.addColorStop(0.5, rgb(DEEP, 1));
      gr.addColorStop(0.82, rgb(MID, 1));
      gr.addColorStop(1, rgb(OUT, 1));
      g.fillStyle = gr;
      g.fill();
      g.clip();
      g.globalCompositeOperation = 'lighter';
      g.lineCap = g.lineJoin = 'round';
      const N = 6,
        S = Math.round(Math.min(160, Math.max(40, R / 6))),
        sg = g.createRadialGradient(cx, cy, 0, cx, cy, R);
      sg.addColorStop(0, rgb(CORE, 0.9));
      sg.addColorStop(0.55, rgb(mix(CORE, OUT, 0.5), 0.55));
      sg.addColorStop(1, rgb(OUT, 0));
      for (let k = 0; k < N; k++) {
        g.beginPath();
        for (let j = 0; j <= S; j++) {
          const u = j / S,
            r = R * u,
            q = -t * 1.7 + (k * TAU) / N + 3.4 * Math.log(1 + u * 4);
          j ? g.lineTo(cx + r * Math.cos(q), cy + r * Math.sin(q)) : g.moveTo(cx, cy);
        }
        g.strokeStyle = sg;
        g.globalAlpha = 0.55;
        g.lineWidth = Math.max(1.5, R * 0.13);
        g.stroke();
        g.globalAlpha = 1;
        g.lineWidth = Math.max(0.7, R * 0.035);
        g.stroke();
      }
      gr = g.createRadialGradient(cx, cy, 0, cx, cy, R * 0.32);
      gr.addColorStop(0, rgb(CORE, 0.95));
      gr.addColorStop(1, rgb(CORE, 0));
      g.fillStyle = gr;
      g.fillRect(cx - R, cy - R, R * 2, R * 2);
      g.restore();
      g.globalCompositeOperation = 'lighter';
      rim(g, cx, cy, R, t);
      g.strokeStyle = rgb(mix([215, 255, 190], [240, 248, 255], w), 0.9);
      g.lineWidth = Math.max(1, R * 0.045);
      /* sombra só no portal pequeno; no grande ela custa caro e trava a animação, então o brilho vem de um traço largo e transparente */
      if (R < 90) {
        g.shadowColor = rgb(OUT, 1);
        g.shadowBlur = Math.min(R * 0.2, 22);
        g.stroke();
        g.shadowBlur = 0;
      } else {
        g.stroke();
        g.strokeStyle = rgb(OUT, 0.35);
        g.lineWidth = Math.max(6, R * 0.03);
        g.stroke();
      }
      for (const p of sp) {
        p.r += p.v;
        p.a += p.s;
        p.l -= 0.018;
        if (p.l <= 0) continue;
        const r = R * p.r;
        g.fillStyle = rgb(mix([225, 255, 200], [245, 250, 255], w), p.l);
        g.beginPath();
        g.arc(cx + r * Math.cos(p.a), cy + r * Math.sin(p.a), Math.max(0.6, R * 0.022 * p.l + 0.4), 0, TAU);
        g.fill();
      }
      sp = sp.filter((p) => p.l > 0);
      if (sp.length < 70)
        for (let i = 0; i < 3; i++)
          sp.push({
            a: Math.random() * TAU,
            r: 0.95 + Math.random() * 0.1,
            v: 0.004 + Math.random() * 0.01,
            s: -0.02 - Math.random() * 0.03,
            l: 1,
          });
      g.globalCompositeOperation = 'source-over';
    }
    const pc = pl.querySelector('.ptp'),
      pg = pc.getContext('2d');
    /* a densidade da tela muda com o zoom do navegador; é medida de novo a cada abertura */
    let dpr = 1;
    const fit = () => {
      dpr = devicePixelRatio || 1;
      pc.width = pc.height = Math.round(72 * dpr);
    };
    fit();
    function loop(now) {
      if (!pl.classList.contains('on') && !going) {
        raf = 0;
        return;
      }
      const e = (now - t0) / 1000,
        o = rm ? 1 : Math.min(1, Math.max(0, (e - 0.32) / 0.5)),
        R = 26 * (o < 1 ? 1 - Math.pow(1 - o, 3) * Math.cos(o * 7) : 1);
      pg.setTransform(dpr, 0, 0, dpr, 0, 0);
      pg.clearRect(0, 0, 72, 72);
      portal(pg, 36, 36, Math.max(0, R), rm ? 0 : e, 0);
      raf = requestAnimationFrame(loop);
    }
    function place() {
      const r = a.getBoundingClientRect(),
        w = pl.offsetWidth,
        c = r.left + r.width / 2,
        l = Math.min(Math.max(8, c - w / 2), (document.documentElement.clientWidth || innerWidth) - w - 8);
      pl.style.top = r.bottom + 12 + 'px';
      pl.style.left = l + 'px';
      pl.style.setProperty('--ax', Math.min(w - 18, Math.max(18, c - l)) + 'px');
    }
    function show() {
      clearTimeout(t);
      fit();
      place();
      if (!pl.classList.contains('on')) {
        void pl.offsetWidth;
        pl.classList.add('on');
        sp = [];
        t0 = performance.now();
        if (!raf) raf = requestAnimationFrame(loop);
      }
    }
    function hide() {
      if (going) return;
      t = setTimeout(() => pl.classList.remove('on'), 120);
    }
    function go() {
      going = 1;
      const q = pc.getBoundingClientRect(),
        cx = q.width ? q.left + q.width / 2 : innerWidth - 60,
        cy = q.width ? q.top + q.height / 2 : 60,
        W = innerWidth,
        H = innerHeight,
        D = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)),
        g = fx.getContext('2d'),
        o = of.getContext('2d');
      /* a tela cheia é desenhada numa resolução limitada: com zoom menor a janela tem mais pixels de CSS e o quadro ficava pesado demais */
      const fd = Math.min(Math.min(2, devicePixelRatio || 1), Math.sqrt(1.1e6 / (W * H))),
        GT = 1.6,
        WT = 0.4;
      /* o portal é desenhado num canvas pequeno, fora da tela, e copiado esticado para o canvas visível. O canvas visível
         tem exatamente o tamanho da janela em pixels da tela (pixels de CSS x devicePixelRatio): com zoom fora de 100% o
         Chrome às vezes mostra o canvas no tamanho dos seus pixels, e assim os dois jeitos dão o mesmo resultado. Antes,
         com zoom de 75%, o portal grande saía 1,33 vez maior e deslocado, como um segundo portal ao lado do balão */
      const cw = Math.max(1, Math.round(W * fd)),
        ch = Math.max(1, Math.round(H * fd)),
        sx = cw / W,
        sy = ch / H,
        vd = devicePixelRatio || 1;
      of.width = cw;
      of.height = ch;
      fx.width = Math.max(1, Math.round(W * vd));
      fx.height = Math.max(1, Math.round(H * vd));
      for (const k of ['width', 'height', 'transform-origin', 'transform']) fx.style.removeProperty(k);
      g.imageSmoothingEnabled = true;
      fx.classList.add('go');
      pl.classList.add('go');
      const s0 = performance.now();
      function fr(now) {
        const e = (now - s0) / 1000,
          f = Math.min(1, e / GT),
          R = 26 + (D * 1.25 - 26) * f * f * f * f,
          w = Math.min(1, f * 1.15);
        if (f > 0.42) pl.classList.add('out');
        o.setTransform(sx, 0, 0, sy, 0, 0);
        o.clearRect(0, 0, W, H);
        portal(o, cx, cy, R, e * 2.2 + (performance.now() - t0) / 1000, w);
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.clearRect(0, 0, fx.width, fx.height);
        g.drawImage(of, 0, 0, fx.width, fx.height);
        if (f >= 1) {
          const wf = Math.min(1, (e - GT) / WT);
          g.fillStyle = 'rgba(250,252,255,' + wf + ')';
          g.fillRect(0, 0, fx.width, fx.height);
          if (wf >= 1) {
            location.href = a.href;
            setTimeout(() => {
              going = 0;
              fx.classList.remove('go');
              pl.classList.remove('on', 'go', 'out');
            }, 900);
            return;
          }
        }
        requestAnimationFrame(fr);
      }
      requestAnimationFrame(fr);
    }
    if (hov) {
      a.addEventListener('mouseenter', show);
      a.addEventListener('mouseleave', hide);
    }
    a.addEventListener('focus', show);
    a.addEventListener('blur', hide);
    addEventListener('resize', () => {
      if (pl.classList.contains('on') && !going) {
        fit();
        place();
      }
    });
    addEventListener(
      'scroll',
      () => {
        if (!going) pl.classList.remove('on');
      },
      { passive: true }
    );
    /* ao voltar para o site pelo botão Voltar, a página pode vir da memória do navegador ainda com o portal na tela */
    addEventListener('pageshow', (e) => {
      if (!e.persisted) return;
      going = 0;
      fx.classList.remove('go');
      pl.classList.remove('on', 'go', 'out');
    });
    a.addEventListener('click', (e) => {
      if (rm || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
      e.preventDefault();
      if (going) return;
      const seen = pl.classList.contains('on') ? (performance.now() - t0) / 1000 : 0;
      if (!seen) show();
      setTimeout(go, Math.max(0, 1.5 - seen) * 1000);
    });
  }
}
