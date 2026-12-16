/* chatbot de atendimento no WhatsApp: simulação do fluxo, com dados inventados */
{
  const q = (s, r = document) => r.querySelector(s);
  const box = q('#wa');
  if (box) {
    const log = q('#wa-log'),
      opts = q('#wa-opts'),
      form = q('#wa-f'),
      inp = q('#wa-t'),
      mapa = q('#wa-map'),
      vars = q('#wa-vars'),
      crm = q('#wa-crm'),
      st = q('#wa-st');
    const esc = (s) =>
      String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
    const MODELOS = [
      'Hatch compacto',
      'Sedã compacto',
      'SUV compacto',
      'SUV médio',
      'SUV grande',
      'Elétrico',
      'Utilitário',
    ];
    const TIME = { novos: 'Novos', semi: 'Seminovos', vd: 'Venda direta', serv: 'Serviços' };
    let S,
      wait = null,
      quando = { d: 2, h: 10 },
      origem = 'wpp',
      seq = 0;
    const hhmm = () => {
      const m = String(10 + (seq % 40)).padStart(2, '0');
      return `${String(quando.h).padStart(2, '0')}:${m}`;
    };
    function setVar(k, v) {
      S.v[k] = v;
      drawVars();
    }
    function drawVars() {
      const L = [
        ['setor', 'opcao'],
        ['modelo', 'modelo'],
        ['câmbio', 'cambio'],
        ['ano', 'ano'],
        ['faixa de preço', 'faixa'],
        ['serviço', 'servico'],
        ['data', 'data'],
        ['horário', 'horario'],
        ['dia da semana', 'dia'],
        ['hora', 'hora'],
        ['etiqueta', 'etiqueta'],
        ['lembretes', 'espera'],
      ];
      const r = L.filter(([, k]) => S.v[k] != null && S.v[k] !== '');
      vars.innerHTML = r.length
        ? r.map(([n, k]) => `<div><dt>${n}</dt><dd>${esc(S.v[k])}</dd></div>`).join('')
        : '<div><dt>nada ainda</dt><dd>—</dd></div>';
    }
    function act(t) {
      const li = document.createElement('li');
      li.textContent = t;
      crm.appendChild(li);
    }
    function node(n) {
      S.path.add(n);
      S.cur = n;
      mapa.querySelectorAll('[data-n]').forEach((e) => {
        e.classList.toggle('on', e.dataset.n === n);
        e.classList.toggle('seen', S.path.has(e.dataset.n) && e.dataset.n !== n);
      });
    }
    function msg(who, html) {
      seq++;
      const d = document.createElement('div');
      d.className = 'wab ' + who;
      d.innerHTML = `<p>${html}</p><time>${hhmm()}</time>`;
      log.appendChild(d);
      log.scrollTop = log.scrollHeight;
      requestAnimationFrame(() => (log.scrollTop = log.scrollHeight));
    }
    function bot(html) {
      msg('b', html);
    }
    function me(t) {
      msg('u', esc(t));
    }
    /* pergunta com opções numeradas (o cliente clica ou digita o número) */
    function ask(html, list, cb) {
      bot(html + '<br>' + list.map((o, i) => `<b>${i + 1}</b> ${esc(o)}`).join('<br>'));
      wait = { list, cb, html };
      opts.innerHTML = list.map((o, i) => `<button type="button" data-i="${i}">${esc(o)}</button>`).join('');
      inp.placeholder = 'Digite o número da opção';
      inp.disabled = false;
    }
    /* pergunta aberta */
    function askText(html, ex, cb) {
      bot(html);
      wait = { text: true, cb };
      opts.innerHTML = ex
        ? `<button type="button" class="ex" data-ex="${esc(ex)}">Responder “${esc(ex)}”</button>`
        : '';
      inp.placeholder = 'Digite a resposta';
      inp.disabled = false;
    }
    function stop() {
      wait = null;
      opts.innerHTML = '';
      inp.disabled = true;
      inp.placeholder = 'Conversa com o time';
    }
    function answer(raw) {
      const t = raw.trim();
      if (!t || !wait) return;
      const w = wait;
      me(t);
      if (w.text) {
        wait = null;
        opts.innerHTML = '';
        setTimeout(() => w.cb(t), 350);
        return;
      }
      let i = w.list.findIndex((o) => o.toLowerCase() === t.toLowerCase());
      if (i < 0 && /^\d+$/.test(t)) i = +t - 1;
      if (i < 0 || i >= w.list.length) {
        wait = null;
        opts.innerHTML = '';
        setTimeout(() => {
          bot('Por favor, digite só o número da opção na lista que vou reenviar abaixo, ok? ⬇');
          ask(w.html, w.list, w.cb);
        }, 350);
        return;
      }
      wait = null;
      opts.innerHTML = '';
      setTimeout(() => w.cb(w.list[i], i), 350);
    }
    opts.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b || !wait) return;
      answer(b.dataset.ex != null ? b.dataset.ex : wait.list[+b.dataset.i]);
    });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = inp.value;
      inp.value = '';
      answer(v);
    });

    function menu() {
      node('menu');
      setVar('opcao', '');
      ask(
        'Com que setor você quer falar?<br><i>Para PCD, taxista, produtor rural, CNPJ ou frota, escolha Venda direta.</i>',
        ['Novos', 'Seminovos', 'Venda direta', 'Agendar serviços', 'Consórcio', 'Peças'],
        (o, i) => {
          setVar('opcao', o);
          [novos, semi, vd, serv, setor('cons', 'Consórcio'), setor('pecas', 'Peças')][i]();
        }
      );
    }
    function novos() {
      node('novos');
      ask('Certo! Qual modelo te interessa?', MODELOS, (o) => {
        setVar('modelo', o);
        modelo();
      });
    }
    function modelo() {
      ask(
        `Vamos lá! O que você quer saber sobre o <b>${esc(S.v.modelo)}</b>?`,
        ['Características', 'Falar com vendedor', 'Trocar modelo', 'Voltar ao menu'],
        (o, i) => {
          if (i === 0) {
            bot(
              `O ${esc(S.v.modelo)} em resumo: versões, motor, câmbio e itens de série. <i>(ficha de exemplo)</i>`
            );
            setTimeout(modelo, 500);
          } else if (i === 1) hand('novos');
          else if (i === 2) novos();
          else menu();
        }
      );
    }
    function semi() {
      node('semi');
      askText(
        'Ótimo! Nossos seminovos têm garantia e procedência. Qual modelo você procura? 💡 Escreva tudo numa mensagem só.',
        'SUV automático',
        (t) => {
          setVar('modelo', t);
          ask('Qual câmbio você prefere?', ['Manual', 'Automático', 'CVT'], (o) => {
            setVar('cambio', o);
            askText('Certo, de que ano, mais ou menos?', '2022', (t2) => {
              setVar('ano', t2);
              ask(
                'Para fechar, qual a faixa de preço?',
                ['Até R$ 60 mil', 'De R$ 60 a 90 mil', 'De R$ 90 a 130 mil', 'Acima de R$ 130 mil'],
                (o2) => {
                  setVar('faixa', o2);
                  ask(
                    'Estamos separando as melhores opções com essas informações. Para conhecer os carros, fale com um vendedor.',
                    ['Falar com vendedor', 'Voltar ao menu'],
                    (o3, i) => (i === 0 ? hand('semi') : menu())
                  );
                }
              );
            });
          });
        }
      );
    }
    function vd() {
      node('vd');
      ask(
        'Você é PCD (pessoa com deficiência), produtor rural, taxista ou empresa (CNPJ)?',
        ['Sim', 'Não'],
        (o, i) => {
          if (i === 0) hand('vd');
          else {
            bot(
              'Sem problema! Para compra como pessoa física, o melhor caminho é o setor de Novos ou de Seminovos.'
            );
            setTimeout(menu, 500);
          }
        }
      );
    }
    function serv() {
      node('serv');
      ask(
        'Qual serviço você quer agendar?',
        ['Recall', 'Revisão periódica', 'Diagnóstico', 'Troca de óleo', 'Voltar ao menu'],
        (o, i) => {
          if (i === 4) return menu();
          setVar('servico', o);
          askText(
            'Me diga a marca e o modelo do carro. 💡 Escreva tudo numa mensagem só.',
            'Sedã compacto 2021',
            (t) => {
              setVar('modelo', t);
              if (i === 0 || i === 2) return hand('serv');
              askText(
                'Para qual data? <i>Use o formato dd/mm/aaaa, mesmo sem certeza do dia.</i> 😉',
                '20/12/2026',
                (d) => {
                  setVar('data', d);
                  askText('E o melhor horário? <i>Use o formato hh:mm.</i>', '09:30', (h) => {
                    setVar('horario', h);
                    hand('serv');
                  });
                }
              );
            }
          );
        }
      );
    }
    function setor(n, nome) {
      return () => {
        node(n);
        bot(
          `Assuntos de ${nome.toLowerCase()} são atendidos direto pelo setor responsável, que te passa as condições pelo telefone do setor. <i>(número omitido)</i>`
        );
        act('resolve a conversa');
        setVar('etiqueta', nome.toLowerCase());
        stop();
        st.textContent = 'conversa resolvida';
        fim();
      };
    }
    /* entrega ao time: confere o dia e a hora antes */
    function hand(n) {
      node('hora');
      const dia = DIAS[quando.d],
        h = quando.h;
      setVar('dia', dia);
      setVar('hora', h + 'h');
      const fora = dia === 'Domingo' || (dia === 'Sábado' && (h < 9 || h >= 13)) || h < 9 || h >= 18;
      setVar('etiqueta', { novos: 'novos', semi: 'seminovos', vd: 'venda_direta', serv: 'servicos' }[n]);
      act('etiqueta: ' + S.v.etiqueta);
      act('time: ' + TIME[n]);
      setTimeout(() => {
        if (fora) {
          node('fora');
          act('abre a conversa para o time ver ao chegar');
          bot(
            'Oi! Nosso time ainda não está no horário, mas recebemos a sua mensagem e logo voltamos para te atender! 🙌<br><br>Atendemos de segunda a sexta, das 9h às 18h, e aos sábados, das 9h às 13h.'
          );
          st.textContent = 'fora do horário';
        } else {
          node('vend');
          act('transfere ao time de ' + TIME[n]);
          bot(
            '<b>Já transferi você…</b><br><br>⏳ Pode usar o celular normalmente. Assim que o vendedor estiver livre, ele te chama aqui.'
          );
          st.textContent = 'na fila do time de ' + TIME[n];
        }
        stop();
        espera();
      }, 500);
    }
    function espera() {
      opts.innerHTML = '<button type="button" class="ex" id="wa-sil">Simular cliente sem responder</button>';
      q('#wa-sil').onclick = () => {
        node('espera');
        const n = (S.v.espera || 0) + 1;
        setVar('espera', n);
        if (n >= 3) {
          bot('Caso não haja respostas nas próximas horas, este atendimento será encerrado por inatividade.');
          act('encerra por inatividade');
          opts.innerHTML = '';
          fim();
        } else
          bot(
            n === 1
              ? 'Oi! Continuo por aqui, é só responder quando puder. 🙂'
              : 'Ainda está aí? Se quiser, é só mandar uma mensagem.'
          );
      };
    }
    function fim() {
      opts.insertAdjacentHTML(
        'beforeend',
        '<button type="button" class="ex" id="wa-nv">Começar de novo</button>'
      );
      q('#wa-nv').onclick = start;
    }

    function start() {
      S = { v: {}, path: new Set(), cur: '' };
      seq = 0;
      wait = null;
      log.innerHTML = '';
      crm.innerHTML = '';
      opts.innerHTML = '';
      st.textContent = 'assistente virtual';
      inp.disabled = false;
      inp.value = '';
      drawVars();
      node('ent');
      if (origem === 'ad') {
        me('Olá! Vi o anúncio do SUV zero km no Instagram e queria mais informações. (link do anúncio)');
        setTimeout(() => {
          act('mensagem de anúncio: lê as palavras-chave');
          act('achou "zero km": vai para o time de Novos');
          setVar('opcao', 'Novos (anúncio)');
          node('priv');
          bot('Ao continuar esta conversa, você concorda com a nossa Política de Privacidade 🔒');
          setTimeout(() => {
            bot(
              'Olá! Que bom te receber aqui 🙂 Vi que você veio pelo nosso anúncio de zero km. Vou te passar direto para o time de Novos.'
            );
            node('novos');
            setVar('modelo', 'SUV (do anúncio)');
            setTimeout(() => hand('novos'), 500);
          }, 500);
        }, 450);
        return;
      }
      me('Oi, boa tarde!');
      setTimeout(() => {
        node('priv');
        bot('Ao continuar esta conversa, você concorda com a nossa Política de Privacidade 🔒');
        setTimeout(() => {
          bot(
            'Olá! Tudo bem? 🙂 Que bom te receber aqui. Sou a assistente virtual da concessionária e vou te ajudar neste atendimento. 🚗'
          );
          setTimeout(menu, 400);
        }, 400);
      }, 400);
    }
    function seg(id, fn) {
      const g = q(id);
      g.addEventListener('click', (e) => {
        const b = e.target.closest('button');
        if (!b) return;
        g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
        fn(b);
        start();
      });
    }
    seg('#wa-when', (b) => {
      quando = { d: +b.dataset.d, h: +b.dataset.h };
    });
    seg('#wa-src', (b) => {
      origem = b.dataset.s;
    });
    q('#wa-re').addEventListener('click', start);
    start();
  }
}
