/* referências: a descida até a cena pós-créditos (1 créditos, 2 luzes do cinema, 3 velocidade da luz) */
{
  const d = document.querySelector('.descent');
  if (d) {
    const ov = document.createElement('div');
    ov.className = 'dsov';
    ov.setAttribute('aria-hidden', 'true');
    document.body.appendChild(ov);
    const cv = document.createElement('canvas');
    cv.className = 'dswarp';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const ph = d.querySelector('.dsph'),
      ps = [...ph.querySelectorAll('p')],
      rm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      cx = cv.getContext('2d');
    let last = scrollY,
      vel = 0,
      loop = 0,
      stars = [],
      W = 0,
      H = 0,
      dk = 0,
      spd = 1,
      seq = 0,
      lockY = 0,
      tm = [];
    const gal = d.querySelector('.dsgal'),
      pc = document.querySelector('.postcred');
    const cl = (v) => Math.min(1, Math.max(0, v));
    function prog() {
      const r = d.getBoundingClientRect();
      return r.height ? cl((innerHeight - r.top) / r.height) : 0;
    }
    function size() {
      const k = Math.min(2, devicePixelRatio || 1);
      W = innerWidth;
      H = innerHeight;
      cv.width = W * k;
      cv.height = H * k;
      cx.setTransform(k, 0, 0, k, 0, 0);
    }
    function seed() {
      stars = [];
      for (let i = 0; i < 260; i++)
        stars.push({
          x: (Math.random() - 0.5) * 2,
          y: (Math.random() - 0.5) * 2,
          z: Math.random() * 0.95 + 0.05,
        });
    }
    function draw(p) {
      const f = Math.max(W, H) * 0.5,
        sp = (0.002 + 0.016 * cl(p / 0.3) + (seq ? 0 : Math.min(0.05, Math.abs(vel) * 0.0005))) * spd,
        cxp = W / 2,
        cyp = H / 2,
        amb = cl((p - 0.15) / 0.3);
      cx.clearRect(0, 0, W, H);
      cx.lineCap = 'round';
      for (const s of stars) {
        const z0 = s.z;
        if (s.o) s.age++;
        const ps = s.o ? (s.age < 0 ? 0 : Math.min(1.5, 0.06 + s.age * 0.03)) : 1;
        if (!rm) s.z -= sp * ps;
        if (s.z <= 0.02) {
          if (s.o) {
            s.dead = 1;
            continue;
          }
          s.x = (Math.random() - 0.5) * 2;
          s.y = (Math.random() - 0.5) * 2;
          s.z = 1;
          continue;
        }
        const x1 = cxp + (s.x / s.z) * f * 0.5,
          y1 = cyp + (s.y / s.z) * f * 0.5,
          x0 = cxp + (s.x / (z0 + (s.o ? sp * ps * 1.5 : 0))) * f * 0.5,
          y0 = cyp + (s.y / (z0 + (s.o ? sp * ps * 1.5 : 0))) * f * 0.5,
          a = s.o ? cl(1.4 - s.z * 0.4) : cl(1.2 - s.z) * amb;
        if (a < 0.02) continue;
        cx.strokeStyle = 'rgba(' + (s.c || '226,234,255') + ',' + a + ')';
        cx.lineWidth = s.o ? Math.max(0.9, s.w * (1.35 - s.z)) : Math.max(0.6, 1.8 * (1 - s.z));
        cx.beginPath();
        cx.moveTo(x0, y0);
        cx.lineTo(x1 + (Math.abs(x1 - x0) + Math.abs(y1 - y0) < 0.5 ? 0.6 : 0), y1);
        cx.stroke();
      }
    }
    let els = [],
      lit = 0,
      y0s = 0;
    function spawn() {
      els = [];
      y0s = scrollY;
      const sk = '.bar,.descent,.postcred,#dsprev,.ptl,.ptfx,.mobnote,.dsov,.dswarp',
        D = Math.hypot(W / 2, H / 2);
      for (const e of document.querySelectorAll(
        'main h1,main h2,main h3,main p,main li,main img,main figure,main .btn,main .tag,.foot h2,.foot p,.foot li,.foot .fname'
      )) {
        if (els.length >= 160) break;
        if (e.closest(sk)) continue;
        const r = e.getBoundingClientRect();
        if (!r.width || !r.height || r.bottom < 0 || r.top > H || e.closest('[hidden]')) continue;
        if (els.some((o) => o.e.contains(e))) continue;
        const ex = r.left + r.width / 2 - W / 2,
          ey = r.top + r.height / 2 - H / 2,
          dist = Math.hypot(ex, ey) || 1,
          ux = ex / dist,
          uy = ey / dist,
          along = Math.abs(ux) * r.width + Math.abs(uy) * r.height;
        els.push({
          e,
          r,
          ux,
          uy,
          dist,
          along,
          n: cl(dist / D),
          fired: 0,
          inl: getComputedStyle(e).display === 'inline',
        });
      }
      lit = 1;
    }
    function fire(o) {
      const { r } = o,
        F = Math.max(W, H) * 0.25,
        n = Math.max(6, Math.min(60, Math.round((r.width * r.height) / 450)));
      for (let i = 0; i < n; i++) {
        const px = r.left + Math.random() * r.width,
          py = r.top + (o.dy0 || 0) + Math.random() * r.height,
          b = Math.random();
        stars.push({
          x: (px - W / 2) / F,
          y: (py - H / 2) / F,
          z: 0.93 + Math.random() * 0.06,
          o: 1,
          age: -Math.random() * 8,
          w: 0.8 + Math.random() * 1.3,
          c: b < 0.6 ? '255,255,255' : b < 0.85 ? '208,224,255' : '255,238,210',
        });
      }
    }
    function melt(p) {
      const dy = scrollY - y0s;
      let done = els.length > 0;
      for (const o of els) {
        const st = o.e.style;
        if (p <= 0) {
          st.transform =
            st.filter =
            st.opacity =
            st.color =
            st.textShadow =
            st.position =
            st.zIndex =
            st.transition =
            st.willChange =
            st.display =
              '';
          o.fired = 0;
          continue;
        }
        if (o.inl) st.display = 'inline-block';
        const g = cl(p / 0.05),
          k = rm ? (p > 0.2 ? 1 : 0) : cl((p - 0.04 - o.n * 0.08) / 0.12),
          gl = cl(k / 0.35),
          sx = cl((k - 0.35) / 0.3),
          e2 = sx * sx;
        if (k < 1) done = false;
        st.position = getComputedStyle(o.e).position === 'static' ? 'relative' : st.position;
        st.zIndex = '101';
        st.transition = 'none';
        st.willChange = 'transform,opacity,filter';
        st.color = '#F4F7FF';
        st.textShadow =
          '0 0 ' + (3 + g * 4 + gl * 10) + 'px rgba(200,220,255,' + (0.3 + g * 0.3 + gl * 0.4) + ')';
        const sA = (1 - 0.1 * gl) * (1 + e2 * 2.2),
          sP = (1 - 0.1 * gl) * (1 - sx * 0.6),
          ux = o.ux,
          uy = o.uy,
          ma = sA * ux * ux + sP * uy * uy,
          mb = (sA - sP) * ux * uy,
          md = sA * uy * uy + sP * ux * ux,
          t = e2 * (o.dist * 0.25 + 60);
        st.transform =
          'translate(' +
          ux * t +
          'px,' +
          (uy * t + dy) +
          'px) matrix(' +
          ma +
          ',' +
          mb +
          ',' +
          mb +
          ',' +
          md +
          ',0,0)';
        st.filter = 'brightness(' + (1 + g * 0.5 + gl * 1.4) + ') blur(' + sx * 1.2 + 'px)';
        st.opacity = String(1 - cl((k - 0.4) / 0.22));
        if (k > 0.38 && !o.fired) {
          o.fired = 1;
          o.dy0 = 0;
          fire(o);
        } else if (k < 0.2) o.fired = 0;
      }
      return done;
    }
    function cancel() {
      if (!seq) return;
      seq = 0;
      spd = 1;
      tm.forEach(clearTimeout);
      tm = [];
      gal.classList.remove('on');
      if (pc) pc.classList.remove('play', 'fx');
    }
    function start() {
      seq = 1;
      lockY = scrollY;
      spd = 1;
      const t0 = performance.now(),
        dec = () => {
          if (!seq) return;
          const e = (performance.now() - t0) / 2600;
          spd = rm ? 0.03 : 0.03 + 0.97 * Math.pow(1 - cl(e), 2);
          if (e < 1) requestAnimationFrame(dec);
        };
      dec();
      tm.push(
        setTimeout(() => gal.classList.add('on'), rm ? 0 : 2300),
        setTimeout(() => gal.classList.remove('on'), rm ? 2500 : 6600),
        setTimeout(
          () => {
            if (pc) {
              pc.classList.add('fx');
              void pc.offsetWidth;
              pc.classList.add('play');
            }
          },
          rm ? 3000 : 7900
        )
      );
    }
    addEventListener(
      'wheel',
      (e) => {
        if (seq && e.deltaY > 0) e.preventDefault();
      },
      { passive: false }
    );
    function tick() {
      loop = 0;
      const m = d.dataset.m,
        p = prog();
      vel *= 0.9;
      if (stars.some((s) => s.dead)) stars = stars.filter((s) => !s.dead);
      if (m === '3' && p > 0) {
        draw(p);
        if (!rm) loop = requestAnimationFrame(tick);
      } else cx.clearRect(0, 0, W, H);
    }
    function upd() {
      const m = d.dataset.m,
        p = prog();
      vel += scrollY - last;
      last = scrollY;
      dk = m === '1' ? cl(p / 0.24) : m === '2' ? cl(p / 0.85) : cl(p / 0.12);
      ov.style.opacity = dk;
      cv.style.display = m === '3' ? 'block' : 'none';
      cv.style.opacity = m === '3' ? dk : 0;
      if (m === '2') {
        ph.classList.toggle('lt', dk > 0.5);
        for (const e of ps) {
          e.classList.toggle('on', p >= +e.dataset.a && p < +e.dataset.b);
        }
      }
      if (m === '3') {
        if (seq) {
          if (scrollY > lockY + 1) {
            scrollTo(0, lockY);
            return;
          }
          if (scrollY < lockY - 50) cancel();
        }
        if (!stars.length) {
          size();
          seed();
        }
        if (p > 0.002 && !lit) spawn();
        if (p <= 0.002 && lit) {
          melt(0);
          els = [];
          lit = 0;
          stars = stars.filter((s) => !s.o);
        }
        if (lit && melt(p * 0.28) && !seq && p > 0.3) start();
        if (!loop) tick();
      } else {
        cancel();
        if (lit) {
          melt(0);
          els = [];
          lit = 0;
          stars = stars.filter((s) => !s.o);
        }
      }
    }
    addEventListener('scroll', upd, { passive: true });
    addEventListener('resize', () => {
      if (stars.length) size();
      upd();
    });
    addEventListener('hashchange', () => {
      cancel();
      setTimeout(upd, 60);
    });
    window.__dsUpd = upd;
    upd();
  }
}
