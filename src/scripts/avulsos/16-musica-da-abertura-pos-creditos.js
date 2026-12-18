/* pós-créditos: a música da abertura começa junto com o nome. O arquivo vem do data-musica da .postcred.
   A cena fica parada (sem a classe go) até a música tocar de verdade, para o nome aparecer no primeiro som.
   A música só toca enquanto o texto sobe: quando ele termina (fim da animação do .pcc), o som some em FADE ms e para.
   Navegador só deixa tocar som depois de um clique ou tecla; se ele bloquear, a cena segue sem som e o botão fica em "Ligar o som". */
{
  const pc = document.querySelector('.postcred'),
    bt = pc && pc.querySelector('.pcsom'),
    src = pc && pc.dataset.musica;
  if (pc && bt && src) {
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches,
      ATRASO = 400,
      ESPERA = 1500,
      FADE = 3000,
      crawl = pc.querySelector('.pcc');
    let au = null,
      t0 = 0,
      tm = 0,
      te = 0,
      tf = 0,
      ti = 0,
      vez = 0;
    /* quanto tempo (ms) depois do início da cena o texto termina de subir: atraso + duração da animação do .pcc */
    const fimDoTexto = () => {
      if (!crawl) return Infinity;
      const cs = getComputedStyle(crawl),
        ms = (v) => parseFloat(v) * (/ms$/.test(v) ? 1 : 1000);
      const d = ms(cs.animationDelay.split(',')[0]) + ms(cs.animationDuration.split(',')[0]);
      return d > 0 ? d : Infinity;
    };
    const somePorFade = () => {
      if (!au || au.paused) return;
      const v0 = au.volume,
        ini = Date.now();
      clearInterval(ti);
      ti = setInterval(() => {
        const k = Math.min(1, (Date.now() - ini) / FADE);
        au.volume = Math.max(0, v0 * (1 - k));
        if (k >= 1) {
          clearInterval(ti);
          au.pause();
          au.volume = 1;
          marca(false);
        }
      }, 50);
    };
    const agendaFade = () => {
      clearTimeout(tf);
      const falta = fimDoTexto() - FADE - (Date.now() - t0);
      if (falta !== Infinity) tf = setTimeout(somePorFade, Math.max(0, falta));
    };
    const quer = () => {
      try {
        return localStorage.getItem('pcsom') !== '0';
      } catch (e) {
        return true;
      }
    };
    const guarda = (v) => {
      try {
        localStorage.setItem('pcsom', v ? '1' : '0');
      } catch (e) {}
    };
    const marca = (v) => bt.setAttribute('aria-pressed', v ? 'true' : 'false');
    const audio = () => {
      if (!au) {
        au = new Audio(src);
        au.preload = 'auto';
        au.load();
        au.addEventListener('ended', () => marca(false));
      }
      return au;
    };
    const solta = () => {
      clearTimeout(te);
      if (pc.classList.contains('play') && !pc.classList.contains('go')) {
        t0 = Date.now();
        pc.classList.add('go');
        agendaFade();
      }
    };
    const tocar = (doInicio) => {
      const a = audio();
      if (doInicio) a.currentTime = 0;
      else {
        const s = (Date.now() - t0) / 1000;
        if ((a.duration && s >= a.duration) || s * 1000 >= fimDoTexto() - FADE) return marca(false);
        if (s > 0) a.currentTime = s;
      }
      clearInterval(ti);
      a.volume = 1;
      const p = a.play();
      marca(true);
      if (p && p.catch)
        p.catch(() => {
          marca(false);
          solta();
        });
    };
    const parar = () => {
      clearTimeout(tm);
      clearTimeout(te);
      clearTimeout(tf);
      clearInterval(ti);
      if (au) {
        au.pause();
        au.volume = 1;
        au.currentTime = 0;
      }
      marca(false);
    };
    if ('IntersectionObserver' in window) {
      const alvo = pc.previousElementSibling && pc.previousElementSibling.classList.contains('descent') ? pc.previousElementSibling : pc;
      const io = new IntersectionObserver(
        (es) => {
          if (es.some((e) => e.isIntersecting)) {
            if (!rm && quer()) audio();
            io.disconnect();
          }
        },
        { rootMargin: '0px 0px 900px 0px' }
      );
      io.observe(alvo);
    }
    let tocando = false;
    new MutationObserver(() => {
      const on = pc.classList.contains('play');
      if (on === tocando) return;
      tocando = on;
      parar();
      pc.classList.remove('go');
      if (!on) return;
      const v = ++vez;
      if (rm || !quer()) {
        tm = setTimeout(solta, ATRASO);
        return;
      }
      const a = audio();
      const ok = () => {
        a.removeEventListener('playing', ok);
        if (v === vez) solta();
      };
      a.addEventListener('playing', ok);
      tm = setTimeout(() => tocar(true), ATRASO);
      te = setTimeout(solta, ATRASO + ESPERA);
    }).observe(pc, { attributes: true, attributeFilter: ['class'] });
    const rb = pc.querySelector('.pcrep');
    rb && rb.addEventListener('click', () => (tocando = false));
    bt.addEventListener('click', () => {
      if (bt.getAttribute('aria-pressed') === 'true') {
        guarda(false);
        if (au) au.pause();
        marca(false);
      } else {
        guarda(true);
        if (pc.classList.contains('go')) tocar(false);
        else tocar(true);
      }
    });
  }
}
