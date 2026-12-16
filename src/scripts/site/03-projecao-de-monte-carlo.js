/* projeção de Monte Carlo */
const mf = $('#mc-f'),
  H = 8,
  N = 2000;
let paths = [];
const diffs = IDX.slice(1).map((v, i) => v - IDX[i]),
  mean = diffs.reduce((a, b) => a + b) / diffs.length;
const pct = (a, p) => {
  const s = [...a].sort((x, y) => x - y),
    k = (s.length - 1) * p,
    f = Math.floor(k);
  return s[f] + (s[Math.min(f + 1, s.length - 1)] - s[f]) * (k - f);
};
const simulate = () => {
  const vol = +$('#mc-vol').value;
  $('#mc-vo').textContent = fmt(vol, 1);
  paths = [];
  for (let j = 0; j < N; j++) {
    let v = IDX[IDX.length - 1];
    const p = [];
    for (let h = 0; h < H; h++) {
      const d = diffs[Math.floor(Math.random() * diffs.length)];
      v += mean * 0.5 + (d - mean) * vol;
      p.push(v);
    }
    paths.push(p);
  }
  drawMC();
};
const drawMC = () => {
  if (!paths.length || !mf.clientWidth) return;
  const W = mf.clientWidth,
    Hh = mf.clientHeight,
    m = { l: 30, r: 16, t: 12, b: 26 };
  const Q = [0.1, 0.25, 0.5, 0.75, 0.9].map((q) =>
    Array.from({ length: H }, (_, h) =>
      pct(
        paths.map((p) => p[h]),
        q
      )
    )
  );
  const all = [...IDX, ...Q[0], ...Q[4]],
    lo = Math.floor(Math.min(...all) / 5) * 5,
    hi = Math.ceil(Math.max(...all, 66) / 5) * 5,
    n = IDX.length + H;
  const x = (i) => m.l + (i * (W - m.l - m.r)) / (n - 1),
    y = (v) => Hh - m.b - ((v - lo) / (hi - lo)) * (Hh - m.t - m.b),
    L = IDX.length - 1;
  const ser = css('--series'),
    ink = css('--ink'),
    rule = css('--rule'),
    ok = css('--ok');
  let g = '';
  for (let v = lo; v <= hi; v += 5)
    g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(v)}" y2="${y(v)}" stroke="${rule}"/><text x="${m.l - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`;
  g += `<line x1="${m.l}" x2="${W - m.r}" y1="${y(65)}" y2="${y(65)}" stroke="${ok}" stroke-dasharray="4 4"/><text x="${m.l + 4}" y="${y(65) - 6}" style="fill:${ok}">Regular, 65</text>`;
  g += `<line x1="${x(L)}" x2="${x(L)}" y1="${m.t}" y2="${Hh - m.b}" stroke="${rule}"/><text x="${x(L) + 6}" y="${m.t + 10}">hoje</text>`;
  for (let i = 0; i < n; i++)
    if (W > 560 || i % 4 === L % 4)
      g += `<text x="${x(i)}" y="${Hh - 6}" text-anchor="middle">S${W0 + i}</text>`;
  const band = (a, b, o) => {
    const top = [[L, IDX[L]], ...a.map((v, h) => [L + 1 + h, v])],
      bot = [[L, IDX[L]], ...b.map((v, h) => [L + 1 + h, v])];
    return `<path d="M${top.map((p) => x(p[0]) + ',' + y(p[1])).join('L')}L${bot
      .reverse()
      .map((p) => x(p[0]) + ',' + y(p[1]))
      .join('L')}Z" fill="${ser}" opacity="${o}"/>`;
  };
  g += band(Q[4], Q[0], 0.2) + band(Q[3], Q[1], 0.35);
  g += `<polyline points="${IDX.map((v, i) => x(i) + ',' + y(v)).join(' ')}" fill="none" stroke="${ser}" stroke-width="2.5"/>`;
  g += `<polyline points="${[[L, IDX[L]], ...Q[2].map((v, h) => [L + 1 + h, v])].map((p) => x(p[0]) + ',' + y(p[1])).join(' ')}" fill="none" stroke="${ink}" stroke-width="2" stroke-dasharray="5 4"/>`;
  mf.innerHTML = `<svg role="img" aria-label="Projeção com faixas de 50% e 80% das trajetórias">${g}</svg>`;
  const above = paths.filter((p) => p[H - 1] >= 65).length / N;
  $('#mc-t').textContent =
    `Em 8 semanas, metade das ${fmt(N)} trajetórias fica acima de ${fmt(Q[2][H - 1], 1)}, e 80% ficam entre ${fmt(Q[0][H - 1], 1)} e ${fmt(Q[4][H - 1], 1)}. Chance de chegar a Regular: ${fmt(above * 100)}%. Histórico e projeção com números fictícios.`;
};
$('#mc-go').addEventListener('click', simulate);
$('#mc-vol').addEventListener('input', simulate);
onSize(mf, drawMC);
simulate();
