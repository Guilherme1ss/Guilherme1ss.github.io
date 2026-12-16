/* v28: o resumo semanal em foco, com zoom, rolagem, baixar e fechar */
{
  const fo = $('#res-fo');
  if (fo) {
    const lb = document.createElement('div');
    lb.className = 'pdflb rflb';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'resumo_semanal.html em foco');
    lb.innerHTML =
      '<div class="lbbar"><div class="lbinfo"><b>resumo_semanal.html</b><span>Role para ver tudo. Dados fictícios.</span></div><div class="lbzm" role="group" aria-label="Zoom"><button type="button" class="zo" aria-label="Diminuir o zoom">&#8722;</button><button type="button" class="zr" aria-label="Voltar ao tamanho original">100%</button><button type="button" class="zi" aria-label="Aumentar o zoom">+</button></div><a class="lbdl" href="relatorios/resumo_semanal.html" download="resumo_semanal.html">Baixar</a><button type="button" class="lbx">Fechar</button></div><div class="rfbody"><iframe title="Resumo semanal em foco, com dados fictícios"></iframe></div>';
    document.body.appendChild(lb);
    const fr = lb.querySelector('iframe'),
      zr = lb.querySelector('.zr'),
      zo = lb.querySelector('.zo'),
      zi = lb.querySelector('.zi'),
      ST = [0.5, 0.67, 0.8, 0.9, 1, 1.1, 1.25, 1.5, 1.75, 2];
    let k = 4;
    const zset = (i) => {
      k = Math.max(0, Math.min(ST.length - 1, i));
      zr.textContent = Math.round(ST[k] * 100) + '%';
      zo.disabled = k === 0;
      zi.disabled = k === ST.length - 1;
      try {
        fr.contentDocument.documentElement.style.zoom = ST[k];
      } catch (e) {}
    };
    fr.addEventListener('load', () => {
      zset(k);
      try {
        fr.contentDocument.addEventListener('keydown', key);
      } catch (e) {}
    });
    const close = () => {
      lb.classList.remove('on');
      document.body.style.overflow = '';
      fr.removeAttribute('srcdoc');
      fo.focus();
    };
    const key = (e) => {
      if (!lb.classList.contains('on')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if ((e.key === '+' || e.key === '=') && !e.target.closest?.('input,select,textarea')) {
        e.preventDefault();
        zset(k + 1);
      } else if (e.key === '-' && !e.target.closest?.('input,select,textarea')) {
        e.preventDefault();
        zset(k - 1);
      }
    };
    fo.addEventListener('click', () => {
      k = 4;
      fr.srcdoc = resHtml();
      lb.classList.add('on');
      document.body.style.overflow = 'hidden';
      zset(k);
      requestAnimationFrame(() => lb.querySelector('.lbx').focus());
    });
    lb.querySelector('.lbx').addEventListener('click', close);
    zi.addEventListener('click', () => zset(k + 1));
    zo.addEventListener('click', () => zset(k - 1));
    zr.addEventListener('click', () => zset(4));
    lb.addEventListener('click', (e) => {
      if (e.target === lb || e.target.classList.contains('rfbody')) close();
    });
    document.addEventListener('keydown', key);
    lb.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const f = [...lb.querySelectorAll('button:not([disabled]),a,iframe')];
      const a = f[0],
        z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) {
        e.preventDefault();
        z.focus();
      } else if (!e.shiftKey && document.activeElement === z) {
        e.preventDefault();
        a.focus();
      }
    });
  }
}

/* app de cadastros */
const LOG = [
  ['Campanha 1 de 4: evento criado'],
  ['Time montado com 5 vendedores'],
  ['1 vendedor já cadastrado, pulado', 'w'],
  ['64 leads importados'],
  ['Campanha 2 de 4: evento, time de 7 e 38 leads'],
  ['Campanha 3 de 4: evento, time de 6 e 51 leads'],
  ['3 leads sem e-mail, pulados', 'w'],
  ['Campanha 4 de 4: evento, time de 4 e 29 leads'],
];
let appBusy = false;
$('#app-go') &&
  $('#app-go').addEventListener('click', async () => {
    if (appBusy) return;
    appBusy = true;
    const b = $('#app-go'),
      lg = $('#app-log'),
      pb = $('#app-pb'),
      st = $('#app-st');
    b.disabled = true;
    lg.innerHTML = '';
    pb.style.width = '0';
    st.textContent = 'Importando…';
    for (let k = 0; k < LOG.length; k++) {
      await new Promise((r) => setTimeout(r, still ? 0 : 420));
      const li = document.createElement('li');
      li.textContent = LOG[k][0];
      if (LOG[k][1]) li.className = 'w';
      lg.appendChild(li);
      pb.style.width = ((k + 1) / LOG.length) * 100 + '%';
    }
    st.textContent =
      'Pronto: 4 campanhas, 22 vendedores e 182 leads (números fictícios), sem nenhum clique à mão.';
    b.disabled = false;
    b.textContent = 'Rodar de novo';
    appBusy = false;
  });
