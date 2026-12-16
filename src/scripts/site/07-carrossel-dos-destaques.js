/* carrossel dos destaques */
{
  const car = $('#car');
  if (car) {
    const tr = $('#car-tr'),
      all = $$('.card', tr),
      real = all.filter((c) => !c.dataset.clone),
      n = real.length,
      dots = $('#car-d'),
      pl = $('#car-pl');
    let i = 0,
      vis = 3,
      step = 0,
      timer = null,
      paused = false,
      hover = false,
      focus = false,
      inView = true,
      home = true,
      busy = false;
    dots.innerHTML = real
      .map(
        (c, k) =>
          `<button type="button" aria-label="${c.querySelector('h3').textContent}" data-k="${k}"></button>`
      )
      .join('');
    const measure = () => {
      const w = car.clientWidth;
      vis = w >= 960 ? 3 : w >= 620 ? 2 : 1;
      car.style.setProperty('--vis', vis);
      step = all[0].getBoundingClientRect().width + parseFloat(getComputedStyle(tr).columnGap || 16);
      place(false);
    };
    const place = (anim) => {
      tr.style.transition = anim && !still ? '' : 'none';
      tr.style.transform = `translateX(${-i * step}px)`;
      all.forEach((c, k) => {
        const on = k >= i && k < i + vis;
        if (!c.dataset.clone) {
          c.toggleAttribute('inert', !on);
          c.setAttribute('aria-hidden', String(!on));
        }
      });
      $$('button', dots).forEach((d, k) => d.setAttribute('aria-current', String(k === i % n)));
      if (!anim) void tr.offsetWidth;
      tr.style.transition = '';
    };
    const open = () => real.some((c) => !$('.more-box', c).hidden);
    const go = (k, anim = true) => {
      if (busy) return;
      if (k < 0) {
        i = n;
        place(false);
        k = n - 1;
      }
      i = k;
      busy = anim && !still;
      place(anim);
      if (!busy && i >= n) {
        i = 0;
        place(false);
      }
      if (busy)
        setTimeout(() => {
          if (busy) {
            busy = false;
            if (i >= n) {
              i -= n;
              place(false);
            }
          }
        }, 800);
    };
    tr.addEventListener('transitionend', (e) => {
      if (e.target !== tr) return;
      busy = false;
      if (i >= n) {
        i = i - n;
        place(false);
      }
    });
    const tick = () => {
      if (paused || hover || focus || !inView || !home || document.hidden || open()) return;
      go(i + 1);
    };
    const startT = () => {
      clearInterval(timer);
      if (!still && !paused) timer = setInterval(tick, 5000);
    };
    $('#car-x').addEventListener('click', () => {
      go(i + 1);
      startT();
    });
    $('#car-p').addEventListener('click', () => {
      go(i - 1);
      startT();
    });
    dots.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (b) {
        go(+b.dataset.k);
        startT();
      }
    });
    pl.addEventListener('click', () => {
      paused = !paused;
      pl.setAttribute('aria-pressed', String(paused));
      pl.textContent = paused ? 'Continuar' : 'Pausar';
      startT();
    });
    if (still) {
      paused = true;
      pl.hidden = true;
    }
    car.addEventListener('pointerenter', () => (hover = true));
    car.addEventListener('pointerleave', () => (hover = false));
    car.addEventListener('focusin', () => (focus = true));
    car.addEventListener('focusout', (e) => {
      if (!car.contains(e.relatedTarget)) focus = false;
    });
    let sx = null;
    tr.addEventListener(
      'touchstart',
      (e) => {
        sx = e.touches[0].clientX;
      },
      { passive: true }
    );
    tr.addEventListener('touchend', (e) => {
      if (sx == null) return;
      const dx = e.changedTouches[0].clientX - sx;
      sx = null;
      if (Math.abs(dx) > 40) {
        go(i + (dx < 0 ? 1 : -1));
        startT();
      }
    });
    if ('IntersectionObserver' in window)
      new IntersectionObserver((es) => es.forEach((e) => (inView = e.isIntersecting))).observe(car);
    document.addEventListener('route', (e) => {
      home = e.detail === '';
    });
    real.forEach((c) => {
      const b = $('.card-act .ghost', c),
        m = $('.more-box', c);
      b.addEventListener('click', () => {
        const o = m.hidden;
        m.hidden = !o;
        b.setAttribute('aria-expanded', String(o));
        b.textContent = o ? 'Ver menos' : 'Ver mais';
        c.classList.toggle('open', o);
      });
    });
    onSize(car, measure);
    measure();
    startT();
  }
}

/* dashboards ao vivo */
{
  let SPEC = null,
    cur = null,
    curHost = null,
    io = null,
    hostVis = false;
  const spec = () => SPEC || (SPEC = JSON.parse($('#pb-spec').textContent));
  const visibleHost = (route) => {
    const el = routes.find((r) => r.dataset.route === route);
    if (!el) return null;
    return $$('.pbhost', el).find((h) => !h.closest('[hidden]')) || null;
  };
  const unmount = () => {
    if (cur) {
      cur.destroy();
      cur = null;
    }
    if (curHost) {
      curHost.innerHTML = '<p class="pbload">Carregando o dashboard…</p>';
      curHost = null;
    }
    if (io) {
      io.disconnect();
      io = null;
    }
  };
  const mount = (h) => {
    if (!h || h === curHost) return;
    unmount();
    curHost = h;
    h.innerHTML = '';
    const touch = () => {
      h.dataset.touched = '1';
    };
    ['pointerdown', 'keydown', 'wheel'].forEach((ev) => h.addEventListener(ev, touch, { passive: true }));
    try {
      cur = PBIX.Report(h, h.dataset.rep, spec()[h.dataset.rep], {
        tour: !still,
        minScale: h.classList.contains('full') ? 0.5 : 0.42,
      });
    } catch (e) {
      h.innerHTML = '<p class="pbload">Não deu para abrir o dashboard neste navegador.</p>';
      cur = null;
      return;
    }
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((es) =>
        es.forEach((e) => {
          hostVis = e.isIntersecting;
          if (!cur) return;
          if (!hostVis) cur.stopTour();
          else if (!h.dataset.touched && !still && !cur.state.tour) cur.startTour();
        })
      );
      io.observe(h);
    }
  };
  let route = '';
  const sync = () => {
    const h = visibleHost(route);
    if (h)
      setTimeout(() => {
        if (visibleHost(route) === h) mount(h);
      }, 60);
    else unmount();
  };
  document.addEventListener('route', (e) => {
    route = e.detail;
    document.documentElement.classList.toggle('on-painel', route.startsWith('painel/'));
    sync();
  });
  document.addEventListener('tabchange', sync);
  route = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
  if (routes.some((r) => r.dataset.route === route)) sync();
}
