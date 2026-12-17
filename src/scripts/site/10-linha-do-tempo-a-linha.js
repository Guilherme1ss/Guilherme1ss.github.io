/* linha do tempo: a linha se desenha e cada etapa forma o seu ícone */
{
  const tl = $('#tl');
  if (tl) {
    const B = {
      cap: '....#.... ..#####.. ######### ..#####.. ..#...#.. ..#####.. ......#.. ......#.. .........',
      bottle: '....#.... ...###... ...#.#... ..#####.. .##...##. .#.....#. .#.###.#. .#.....#. .#######.',
      cart: '#........ ##....... .#######. .#.....#. .#.....#. .#######. .#....... .######.. ..#...#..',
      chat: '......... .#######. #.......# #.#.#.#.# #.......# .#######. ..#...... .#....... .........',
      bars: '......... .......#. .....#.#. .....#.#. ...#.#.#. ...#.#.#. .#.#.#.#. .#.#.#.#. #########',
      car: '......... ...####.. ..#....#. .#......# ######### #.#####.# ######### .##...##. .........',
      rocket: '....#.... ...###... ...#.#... ...###... ..#####.. .#.###.#. #..###..# ...#.#... ..#...#..',
      robot: '....#.... ....#.... .#######. .#.....#. .#.#.#.#. .#.....#. .#.###.#. .#######. ..#...#..',
      chip: '..#.#.#.. .#######. ##.....## .#.###.#. ##.#.#.## .#.###.#. ##.....## .#######. ..#.#.#..',
      truck: '......... ######... #....###. #....#..# #....#..# ######### .##...##. .##...##. .........',
      grad: '......... ....#.... ..#####.. ######### ..#####.# ..#####.# ...###..# ........# .......##',
    };
    const ICO = {
      'Robótica no colégio': 'robot',
      'Ciência e Tecnologia': 'bottle',
      'Engenharia da Computação': 'chip',
      'Jovem Aprendiz': 'truck',
      'Assistente de CRM': 'cart',
      'MBA em Business Intelligence': 'grad',
      'Analista de CRM Pleno': 'chat',
      'Analista de Planejamento Comercial': 'bars',
    };
    const NS = 40;
    $$('.stage-i', tl).forEach((li, k) => {
      const rows = B[ICO[(li.querySelector('h3') || {}).textContent] || 'bars'].split(' '),
        pts = [];
      rows.forEach((r, y) =>
        [...r].forEach((ch, x) => {
          if (ch === '#') pts.push([6 + x * 6, 6 + y * 6]);
        })
      );
      const R = rng(500 + k);
      const svg = `<svg class="tlic" viewBox="0 0 60 60" aria-hidden="true">${pts
        .map(([x, y], i) => {
          const a = R() * 6.283,
            dd = 40 + R() * 40;
          return `<circle r="2.3" style="--x0:${(30 + Math.cos(a) * dd).toFixed(1)}px;--y0:${(30 + Math.sin(a) * dd).toFixed(1)}px;--x1:${x}px;--y1:${y}px;--d:${(i * 0.012).toFixed(3)}s"/>`;
        })
        .join('')}</svg>`;
      li.insertAdjacentHTML('afterbegin', svg);
      if (still) li.classList.add('seen');
      if (!still) {
        const mo = new MutationObserver(() => {
          if (li.classList.contains('on') && !li.classList.contains('seen')) {
            mo.disconnect();
            li.classList.add('seen');
          }
        });
        mo.observe(li, { attributes: true, attributeFilter: ['class'] });
      }
    });
    let on = false,
      q = false;
    const upd = () => {
      q = false;
      if (!on) return;
      const r = tl.getBoundingClientRect(),
        H = innerHeight;
      const p = Math.max(0, Math.min(1, (H * 0.62 - r.top) / Math.max(1, r.height)));
      tl.style.setProperty('--tlp', p.toFixed(3));
    };
    addEventListener(
      'scroll',
      () => {
        if (!q) {
          q = true;
          requestAnimationFrame(upd);
        }
      },
      { passive: true }
    );
    addEventListener('resize', upd);
    document.addEventListener('route', (e) => {
      on = e.detail === 'sobre';
      if (on) requestAnimationFrame(upd);
    });
    if (still) tl.style.setProperty('--tlp', 1);
  }
}
