/* IA de ligação: simulação do roteiro, com dados inventados */
{
  const q = (s, r = document) => r.querySelector(s);
  const box = q('#lg');
  if (box) {
    const log = q('#lg-log'),
      opts = q('#lg-opts'),
      mapa = q('#lg-map'),
      rule = q('#lg-rule'),
      out = q('#lg-out'),
      st = q('#lg-st'),
      pan = q('#lg-pan'),
      cn = q('#lg-cn');
    const esc = (s) =>
      String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
    const DIAS = ['doze', 'treze', 'quatorze'];
    let H,
      hoje = 0,
      tentou = false,
      busy = false,
      T = 0;
    /* painel do evento: toda fala lê daqui */
    const P = (k) => {
      const i = pan.querySelector(`[data-k="${k}"]`);
      return esc((i && i.value.trim()) || '');
    };
    const cli = () => P('cli') || 'cliente';
    const datas = () => 'de doze a quatorze de dezembro';
    function draw() {
      log.innerHTML = H.map(
        (m) =>
          `<div class="lgm ${m.w}"><span>${m.w === 'ia' ? P('ia') || 'Assistente' : m.w === 'cli' ? cli() : ''}</span><p>${m.f()}</p></div>`
      ).join('');
      log.scrollTop = log.scrollHeight;
      requestAnimationFrame(() => (log.scrollTop = log.scrollHeight));
      cn.textContent = pan.querySelector('[data-k="cli"]').value.trim() || 'cliente';
    }
    function ia(f) {
      H.push({ w: 'ia', f });
      draw();
    }
    function me(t) {
      H.push({ w: 'cli', f: () => esc(t) });
      draw();
    }
    function why(t) {
      rule.textContent = t;
    }
    function reg(t) {
      const li = document.createElement('li');
      li.textContent = t;
      out.appendChild(li);
    }
    function node(n) {
      mapa.querySelectorAll('[data-n]').forEach((e) => {
        const on = e.dataset.n === n;
        if (on) e.classList.add('seen');
        e.classList.toggle('on', on);
      });
    }
    /* opções do cliente: cada uma tem a fala e o que vem depois */
    function ask(list) {
      opts.innerHTML = list
        .map(([t], i) => `<button type="button" data-i="${i}">${esc(t)}</button>`)
        .join('');
      opts.onclick = (e) => {
        const b = e.target.closest('button');
        if (!b || busy || b.dataset.i == null) return;
        const [t, fn] = list[+b.dataset.i];
        opts.innerHTML = '';
        busy = true;
        me(t);
        setTimeout(() => {
          busy = false;
          fn();
        }, 380);
      };
    }

    function e0() {
      node('e0');
      st.textContent = 'em andamento';
      reg('ligação atendida');
      ia(() => `Aqui é a ${P('ia')}, da ${P('emp')}. Consigo falar com ${cli()}?`);
      why('Antes de tudo, confere se quem atendeu é o cliente certo.');
      ask([
        ['Sou eu, pode falar', e0b],
        ['Não, é engano', errado],
        ['Agora não posso falar', retorno],
      ]);
    }
    function e0b() {
      ia(
        () =>
          `Estou ligando para te convidar para o ${P('ev')}. Vai ser uma oportunidade para conhecer os carros de perto e aproveitar as condições especiais que preparamos para você. Vamos aproveitar essa oportunidade?`
      );
      why('O nome completo do evento só aparece na abertura. Depois, a IA fala apenas "o evento".');
      ask([
        [
          'Pode ser!',
          () => {
            why('Resposta curta vale para a última pergunta: é um sim ao convite.');
            e1();
          },
        ],
        ['Que oportunidade é essa?', explica],
        ['Não tenho interesse', nao],
      ]);
    }
    function explica() {
      ia(() => `É o ${P('ev')}, com ${P('of')}. Vamos deixar sua visita confirmada?`);
      why('Perguntar do que se trata é interesse, não objeção: explica com o painel e já convida.');
      ask([
        [
          'Pode confirmar',
          () => {
            why('Aceitou a visita: vai direto para a Etapa 3, começando pela pergunta do dia.');
            e3();
          },
        ],
        ['Hum, me conta mais', e1],
      ]);
    }
    function e1() {
      node('e1');
      ia(() => `Que bacana! Aproveitando o contato, você já conhece a ${P('loja')} pessoalmente?`);
      ask([
        [
          'Já conheço',
          () => {
            ia(
              () =>
                'Ah, excelente! Então você já conhece a nossa estrutura. Aproveito para te convidar para as condições especiais do evento.'
            );
            why('Reage ao que o cliente disse antes de seguir.');
            setTimeout(e2, 450);
          },
        ],
        [
          'Ainda não',
          () => {
            ia(
              () =>
                `Então vai ser uma ótima oportunidade! O evento acontece ${datas()}, na ${P('loja')}, na ${P('end')}.`
            );
            why('Primeira visita: a IA passa datas, loja e endereço, tudo lido do painel.');
            setTimeout(e2, 450);
          },
        ],
        [
          'Tô de olho num SUV',
          () => {
            ia(
              () =>
                'Que legal! No evento você vê o SUV de perto e, se quiser, pode pedir um test-drive. A equipe da loja confirma a disponibilidade do carro.'
            );
            why(
              'Citar um modelo conta como interesse: pula para o dia da visita. O test-drive é só um convite, sem prometer carro.'
            );
            reg('cliente citou um modelo');
            setTimeout(e3, 450);
          },
        ],
      ]);
    }
    function e2() {
      node('e2');
      ia(
        () =>
          `Então aproveita, ${cli()}! No evento você vê os carros de perto, confere as ${P('of')} e conversa direto com a nossa equipe. Ficou alguma dúvida?`
      );
      ask([
        [
          'Nenhuma',
          () => {
            why('"Nenhuma" quer dizer sem dúvidas, não é recusa: segue para a Etapa 3.');
            e3();
          },
        ],
        ['Vou pensar', duvida],
        [
          'Quanto custa o carro?',
          () => {
            node('obj');
            ia(
              () =>
                'Essa é uma ótima pergunta para o nosso consultor te mostrar de pertinho no evento, com todos os detalhes. Vamos deixar sua visita confirmada?'
            );
            why('Preço, versão e ficha técnica não são passados por telefone: a pergunta vira convite.');
            retoma();
          },
        ],
        [
          'Que horas abre?',
          () => {
            node('obj');
            const h = P('hr');
            ia(() =>
              h
                ? `O evento funciona ${h}. A visita é livre, sem horário marcado. Vamos deixar sua visita confirmada?`
                : 'Esse horário a equipe da loja confirma com você. A visita é livre, sem horário marcado. Vamos deixar sua visita confirmada?'
            );
            why(
              h
                ? 'O horário vem do painel do evento.'
                : 'O horário está em branco no painel, então a IA não inventa: a equipe da loja confirma.'
            );
            retoma();
          },
        ],
        [
          'Posso levar meu cachorro?',
          () => {
            node('obj');
            ia(
              () =>
                'Essa informação eu não tenho confirmada. A equipe da loja pode te orientar sobre isso. Vamos deixar sua visita confirmada?'
            );
            why('O painel não confirma pets, então a IA não afirma nada.');
            retoma();
          },
        ],
        [
          'Você é um robô?',
          () => {
            node('obj');
            ia(
              () =>
                `Sou sim! Eu sou a ${P('ia')}, assistente virtual com inteligência artificial da ${P('emp')}. A equipe te recebe pessoalmente no evento. Vamos deixar sua visita confirmada?`
            );
            why('A IA não esconde que é uma IA e volta ao convite.');
            retoma();
          },
        ],
        ['Não quero, valeu', nao],
      ]);
    }
    function duvida() {
      node('obj');
      tentou = true;
      ia(
        () =>
          `Entendo! Só lembrando que o evento é só ${datas()}, e a visita não tem compromisso nenhum de compra. Vamos deixar sua visita confirmada?`
      );
      why('Na dúvida, reforça um ou dois benefícios do painel, sem pressionar, e tenta mais uma vez.');
      retoma();
    }
    function retoma() {
      ask([
        [
          'Pode confirmar',
          () => {
            why('Aceite do "vamos deixar sua visita confirmada?": vai direto para a Etapa 3.');
            e3();
          },
        ],
        [
          'Ainda não sei',
          () => {
            if (!tentou) duvida();
            else {
              why('Já houve uma nova tentativa e o cliente segue indeciso: encerra sem insistir.');
              nao(true);
            }
          },
        ],
        ['Não, valeu', nao],
      ]);
    }
    function e3() {
      node('e3');
      const rest = DIAS.slice(hoje);
      if (rest.length === 1) {
        why('Só resta um dia do evento: não pergunta, confirma com ele.');
        setTimeout(() => confirma(rest[0]), 200);
        return;
      }
      ia(
        () =>
          `Perfeito! Qual desses dias fica melhor pra você: ${rest.slice(0, -1).join(', ')} ou ${rest[rest.length - 1]} de dezembro?`
      );
      if (hoje) why('Os dias que já passaram não são oferecidos. E a IA nunca escolhe o dia pelo cliente.');
      else if (!rule.textContent.includes('Etapa 3'))
        why('A IA oferece os dias do evento e nunca escolhe pelo cliente.');
      ask(rest.map((d) => [`Dia ${d}`, () => confirma(d)]));
    }
    function confirma(d) {
      ia(
        () =>
          `Show, ${cli()}! Já confirmei sua presença no ${P('ev')}, no dia ${d} de dezembro, na ${P('loja')}.`
      );
      reg('visita confirmada: dia ' + d);
      reg('lead qualificado');
      setTimeout(() => {
        node('wpp');
        ia(() => `Os detalhes do evento já estão no seu WhatsApp, ${cli()}.`);
        reg('detalhes enviados no WhatsApp');
        ask([
          [
            'Valeu, tchau!',
            () => {
              ia(
                () =>
                  'Vai ser um prazer receber você no evento. Qualquer dúvida, é só chamar por lá. Até mais!'
              );
              why('Despedida detectada: a IA chama a função que encerra a ligação.');
              fim('ligação encerrada · visita confirmada');
            },
          ],
        ]);
      }, 500);
    }
    function retorno() {
      node('ret');
      ia(
        () =>
          `Sem problema, ${cli()}! Os detalhes do evento vão no seu WhatsApp pra você ver com calma. Qual o melhor horário pra eu te ligar de novo?`
      );
      why('Cliente ocupado: manda os detalhes no WhatsApp e combina o retorno.');
      reg('detalhes enviados no WhatsApp');
      ask([
        [
          'Amanhã às dez',
          () => {
            ia(
              () =>
                `Perfeito, ${cli()}. Entro em contato nesse horário, então. Muito obrigada pelo seu tempo e até mais!`
            );
            why('Na nova ligação, a IA recomeça sempre pela Etapa 0.');
            reg('retorno agendado: amanhã às dez');
            fim('ligação encerrada · retorno agendado');
          },
        ],
      ]);
    }
    function errado() {
      node('e0');
      ia(() => 'Ah, desculpa o engano. Obrigada pela atenção e tenha um ótimo dia. Até mais!');
      why('Não é o cliente: agradece e encerra, sem fazer o convite para outra pessoa.');
      reg('pessoa errada, sem convite');
      fim('ligação encerrada · pessoa errada');
    }
    function nao(seg) {
      node('nao');
      ia(() => `Tudo bem, ${cli()}. Obrigada pelo seu tempo e tenha um ótimo dia!`);
      if (seg !== true) why('Recusa clara: agradece e encerra, sem insistir.');
      reg('sem interesse');
      fim('ligação encerrada · sem interesse');
    }
    function fim(s) {
      reg('função: encerrar a ligação');
      st.textContent = s;
      opts.innerHTML = '<button type="button" class="ex" id="lg-nv">Ligar de novo</button>';
      q('#lg-nv').onclick = start;
    }

    function start() {
      clearTimeout(T);
      H = [];
      tentou = false;
      busy = false;
      out.innerHTML = '';
      rule.textContent = '—';
      opts.innerHTML = '';
      st.textContent = 'chamando…';
      mapa.querySelectorAll('[data-n]').forEach((e) => e.classList.remove('on', 'seen'));
      draw();
      T = setTimeout(e0, 500);
    }
    pan.addEventListener('input', draw);
    const g = q('#lg-hoje');
    g.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      g.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b));
      hoje = +b.dataset.h;
      start();
    });
    q('#lg-re').addEventListener('click', start);
    start();
  }
}
