/* Início: o ponto final do título pula palavra por palavra até o lugar dele, uma vez, ao abrir o site */
(() => {
  const h1 = $('#h-home'),
    dot = h1 && $('.hdot', h1);
  if (!dot || still || !dot.animate) return;
  let ran = false,
    anim = null;
  const words = () => {
    const out = [],
      w = document.createTreeWalker(h1, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode()); ) {
      if (dot.contains(n)) continue;
      const re = /\S+/g;
      for (let m; (m = re.exec(n.nodeValue)); ) {
        const r = document.createRange();
        r.setStart(n, m.index);
        r.setEnd(n, m.index + m[0].length);
        const b = r.getBoundingClientRect();
        if (b.width) out.push(b);
      }
    }
    return out;
  };
  const play = () => {
    if (ran || h1.offsetParent === null) return;
    ran = true;
    const ws = words(),
      d = dot.getBoundingClientRect(),
      fs = parseFloat(getComputedStyle(h1).fontSize);
    if (ws.length < 2) return;
    const cx = d.left + d.width / 2,
      lift = fs * 0.72,
      pts = ws.map((b) => [b.left + b.width / 2 - cx, b.top - d.top - lift]);
    pts.push([0, 0]);
    const k = [],
      n = pts.length,
      seg = 1 / (n * 2 - 1),
      tr = (x, y, sx = 1, sy = 1) => `translate(${x}px,${y}px) scale(${sx},${sy})`;
    k.push({ transform: tr(pts[0][0], pts[0][1] - fs * 1.4), opacity: 0, offset: 0, easing: 'ease-in' });
    pts.forEach(([x, y], i) => {
      const last = i === n - 1;
      k.push({ transform: tr(x, y, 1.35, 0.7), opacity: 1, offset: seg * (i * 2 + 1), easing: 'ease-out' });
      if (last) return;
      const [x2, y2] = pts[i + 1],
        hop = fs * 0.45 + Math.min(Math.hypot(x2 - x, y2 - y) * 0.12, fs * 0.6);
      k.push({ transform: tr((x + x2) / 2, Math.min(y, y2) - hop, 0.9, 1.1), offset: seg * (i * 2 + 2), easing: 'ease-in' });
    });
    k[k.length - 1].offset = 1 - seg / 2;
    k.push({ transform: tr(0, 0), opacity: 1, offset: 1 });
    anim = dot.animate(k, { duration: n * 300, delay: 350, fill: 'backwards' });
  };
  const stop = () => anim && anim.finish();
  document.addEventListener('idioma', stop);
  addEventListener('resize', stop);
  const go = () => document.fonts.ready.then(() => requestAnimationFrame(play));
  if (!location.hash.replace(/^#\/?/, '')) go();
  else {
    const f = (e) => {
      if (e.detail === '') {
        document.removeEventListener('route', f);
        go();
      }
    };
    document.addEventListener('route', f);
  }
})();
