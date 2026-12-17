/* referências: arma de portais no botão do modo planilha, abre um portal verde e atravessa para a planilha */
{
  const a = document.querySelector('.bar .hplan'),
    pl = document.querySelector('.ptl'),
    pp = pl && pl.querySelector('.ptp'),
    fx = document.querySelector('.ptfx'),
    fs = fx && fx.querySelector('.ptfs'),
    wh = fx && fx.querySelector('.ptwh');
  if (a && pl && pp && fs && wh) {
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      hov = matchMedia('(hover:hover)').matches,
      TAU = Math.PI * 2,
      R = 34,
      f1 = (n) => n.toFixed(2);
    /* o portal é um desenho em SVG, posicionado pela própria página. Antes ele era desenhado em canvas, e com zoom
       de 75% o Chrome no Windows mostrava uma segunda cópia do canvas, maior e deslocada, ao lado do balão */
    function rim() {
      let d = '';
      for (let i = 0; i <= 120; i++) {
        const q = (i / 120) * TAU,
          r = R * (1 + 0.045 * Math.sin(5 * q) + 0.03 * Math.sin(9 * q) + 0.015 * Math.sin(17 * q));
        d += (i ? 'L' : 'M') + f1(r * Math.cos(q)) + ' ' + f1(r * Math.sin(q));
      }
      return d + 'Z';
    }
    function arm(k) {
      let d = 'M0 0';
      for (let j = 1; j <= 40; j++) {
        const u = j / 40,
          q = (k * TAU) / 6 + 3.4 * Math.log(1 + u * 4);
        d += 'L' + f1(R * u * Math.cos(q)) + ' ' + f1(R * u * Math.sin(q));
      }
      return d;
    }
    function desenho(id) {
      const g = (n) => n + id,
        rd = rim();
      let arms = '',
        sp = '';
      for (let k = 0; k < 6; k++) {
        const d = arm(k);
        arms +=
          '<path d="' + d + '" stroke-width="4.4" stroke-opacity=".55"/><path d="' + d + '" stroke-width="1.2"/>';
      }
      for (let i = 0; i < 14; i++) {
        const q = (i / 14) * TAU + Math.sin(i * 7.3),
          r = R * (0.9 + 0.12 * Math.abs(Math.sin(i * 3.1)));
        sp +=
          '<circle cx="' + f1(r * Math.cos(q)) + '" cy="' + f1(r * Math.sin(q)) + '" r="' + f1(0.8 + (i % 3) * 0.35) +
          '" style="animation-delay:-' + f1((i * 0.37) % 1.4) + 's"/>';
      }
      return (
        '<defs>' +
        '<radialGradient id="' + g('pth') + '" r="50%"><stop offset=".68" stop-color="#7EF050" stop-opacity=".45"/><stop offset="1" stop-color="#7EF050" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + g('ptc') + '" cx="0" cy="0" r="' + R + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EBFFD6"/><stop offset=".18" stop-color="#AEE68E"/><stop offset=".5" stop-color="#10460E"/><stop offset=".82" stop-color="#3CBE28"/><stop offset="1" stop-color="#7EF050"/></radialGradient>' +
        '<radialGradient id="' + g('pta') + '" cx="0" cy="0" r="' + R + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EBFFD6" stop-opacity=".9"/><stop offset=".55" stop-color="#B4F793" stop-opacity=".55"/><stop offset="1" stop-color="#7EF050" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + g('ptn') + '" cx="0" cy="0" r="' + f1(R * 0.32) + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#EBFFD6" stop-opacity=".95"/><stop offset="1" stop-color="#EBFFD6" stop-opacity="0"/></radialGradient>' +
        '<radialGradient id="' + g('ptw') + '" cx="0" cy="0" r="' + R + '" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#FAFCFF"/><stop offset=".55" stop-color="#C6E8DC"/><stop offset="1" stop-color="#BEE8D2"/></radialGradient>' +
        '<clipPath id="' + g('ptk') + '"><path d="' + rd + '"/></clipPath>' +
        '</defs>' +
        '<g class="pto">' +
        '<circle r="49" fill="url(#' + g('pth') + ')"/>' +
        '<g class="ptr"><path d="' + rd + '" fill="url(#' + g('ptc') + ')"/>' +
        '<g clip-path="url(#' + g('ptk') + ')"><g class="pts" fill="none" stroke="url(#' + g('pta') + ')" stroke-linecap="round" stroke-linejoin="round">' + arms + '</g>' +
        '<circle r="' + f1(R * 0.32) + '" fill="url(#' + g('ptn') + ')"/></g>' +
        '<path class="ptwz" d="' + rd + '" fill="url(#' + g('ptw') + ')" opacity="0"/>' +
        '<path d="' + rd + '" fill="none" stroke="#7EF050" stroke-opacity=".35" stroke-width="3.2"/>' +
        '<path d="' + rd + '" fill="none" stroke="#D7FFBE" stroke-opacity=".9" stroke-width="1.5"/></g>' +
        '<g class="ptsp" fill="#E1FFC8">' + sp + '</g>' +
        '</g>'
      );
    }
    pp.innerHTML = desenho('p');
    fs.innerHTML = desenho('f');
    const wz = fs.querySelector('.ptwz');
    let t = 0,
      going = 0,
      t0 = 0;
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
      place();
      if (!pl.classList.contains('on')) {
        void pl.offsetWidth;
        pl.classList.add('on');
        t0 = performance.now();
      }
    }
    function hide() {
      if (going) return;
      t = setTimeout(() => pl.classList.remove('on'), 120);
    }
    function reset() {
      going = 0;
      fx.classList.remove('go');
      pl.classList.remove('on', 'go', 'out');
      wh.style.opacity = 0;
      wz.setAttribute('opacity', 0);
    }
    function go() {
      going = 1;
      /* o portal grande nasce exatamente onde está o do balão, com o mesmo tamanho, e o do balão some no mesmo instante:
         assim existe um portal só na tela, em qualquer zoom */
      const q = pp.getBoundingClientRect(),
        s0 = q.width || 72,
        cx = q.width ? q.left + q.width / 2 : innerWidth - 60,
        cy = q.width ? q.top + q.height / 2 : 60,
        W = innerWidth,
        H = innerHeight,
        r0 = (s0 * R) / 100,
        D = Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)),
        GT = 1.6,
        WT = 0.4;
      function size(f) {
        const s = (s0 * (r0 + (D * 1.25 - r0) * f * f * f * f)) / r0;
        fs.style.width = fs.style.height = s + 'px';
        fs.style.left = cx - s / 2 + 'px';
        fs.style.top = cy - s / 2 + 'px';
      }
      size(0);
      fx.classList.add('go');
      pl.classList.add('go');
      const s1 = performance.now();
      function fr(now) {
        const e = (now - s1) / 1000,
          f = Math.min(1, e / GT);
        if (f > 0.42) pl.classList.add('out');
        size(f);
        wz.setAttribute('opacity', f1(Math.min(1, f * 1.15) * 0.6));
        if (f >= 1) {
          const wf = Math.min(1, (e - GT) / WT);
          wh.style.opacity = wf;
          if (wf >= 1) {
            location.href = a.href;
            setTimeout(reset, 900);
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
      if (pl.classList.contains('on') && !going) place();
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
      if (e.persisted) reset();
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
