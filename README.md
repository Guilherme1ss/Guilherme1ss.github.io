# Guilherme Ferreira · Portfólio

Site do meu portfólio de projetos de dados: dashboards em Power BI, consultas em BigQuery e automações em Python.

Todos os números, lojas e pessoas que aparecem nas telas, relatórios e demonstrações são **inventados**. A estrutura e as regras são as do trabalho real; os valores não.

Site em português e inglês: https://guilherme1ss.github.io. Ele abre em português (o site e a planilha); se a pessoa trocar para inglês, a escolha fica salva no navegador. Tem também uma versão extra em modo planilha: https://guilherme1ss.github.io/planilha/.

## Como o repositório está organizado

O código-fonte fica em `src/`. Os arquivos da raiz `index.html`, `404.html`, `planilha/index.html`, `relatorios/resumo_semanal.html` e a pasta `assets/` são **gerados** a partir dele pelo `src/build.py`. O GitHub Pages publica a raiz, então não edite esses arquivos à mão: edite `src/` e rode o build.

```
src/
├── build.py              monta as páginas a partir das peças abaixo
├── traducao.py           confere se todo texto novo tem inglês
├── modelo.html           esqueleto do index.html ({{titulo}}, {{estilos}}, {{corpo}}...)
├── componentes/          funções Python que geram cada parte da página
│   ├── base.py           ler arquivos, escapar texto, montar listas
│   ├── layout.py         cabeçalho, rodapé e lista de contatos
│   ├── projeto.py        cartões, miniaturas, página de projeto e seus blocos
│   ├── paginas.py        Início, Projetos (linha do tempo), Contato e dashboards em tela cheia
│   ├── codigo.py         visualizador de código com cores por linguagem
│   └── icones.py         ícones SVG
├── conteudo/             o texto do site, separado do código
│   ├── site.json         nome, menu, contatos e rodapé
│   ├── projetos.json     os projetos, na ordem em que aparecem
│   ├── linha_do_tempo.json  capítulos e etapas da página Projetos
│   ├── paginas/          trechos fixos (abertura do Início, Sobre mim, Finanças, rota 404)
│   ├── projetos/<id>/    por projeto: blocos/ (HTML das demonstrações) e codigo/ (arquivos mostrados)
│   └── rodape/           efeitos do rodapé (créditos e cenas extras)
├── estilos/              CSS do site, um arquivo por assunto; ordem.txt diz a ordem
├── scripts/
│   ├── site/             JS que compartilha funções ($, fmt, onSize...) num mesmo escopo
│   ├── avulsos/          JS independente (chatbot, carrossel, referências...)
│   ├── comum/            JS usado pelo site e pela página 404 (e acompanhamento.js, usado nas três páginas)
│   ├── powerbi/          o motor que desenha os dashboards ao vivo
│   └── i18n.js           troca PT/EN usando i18n/en.json
├── dados/                dados inventados dos dashboards e do resumo semanal
├── i18n/                 en.json (português → inglês) e iguais.txt (o que não muda em inglês)
├── planilha/             a versão em modo planilha (modelo, CSS, JS e dados)
├── erro404/              a página 404 (modelo, CSS e JS)
├── bibliotecas/          GSAP e SplitText (gsap.com, pacote gsap 3.15.1), para o ponto que pula no título do Início
└── fontes/               fontes woff2: Selawik, News Cycle (texto do pós-créditos) e titulo-creditos (título do pós-créditos)
```

## Tema

O site tem só o tema escuro, no site, no modo planilha e na página 404. Não há botão de trocar o tema, e a página abre escura mesmo com o sistema no modo claro.

## Como gerar e publicar

Precisa só de Python 3, sem instalar nada.

```
python3 src/build.py
```

Isso reescreve os arquivos gerados na raiz. Depois é só fazer o commit e o push: o GitHub Pages publica sozinho a partir da `main`.

Outras opções:

```
python3 src/build.py --conferir     confere se a raiz está em dia com src/ (não escreve nada)
python3 src/build.py --traducao     lista textos da página que ainda não têm inglês
python3 src/build.py --um-arquivo --saida /tmp/site   gera tudo embutido no HTML, como era antes
```

Para ver no navegador antes de publicar, rode um servidor na raiz do repositório e abra http://localhost:8000:

```
python3 -m http.server 8000
```

## Acompanhamento das visitas (Microsoft Clarity)

O site, o modo planilha e a página 404 podem medir as visitas com o [Microsoft Clarity](https://clarity.microsoft.com) (gratuito): cidade e país, de onde a pessoa veio (LinkedIn, Google, link direto), páginas vistas, cliques, tempo de cada visita, mapas de calor e a gravação de cada página com o movimento do mouse. Ele não mostra o nome de quem acessou.

- **Onde fica o ID:** em `src/conteudo/site.json`, campo `"acompanhamento": {"clarity_id": ""}`. Hoje ele é `zv6ji0s6cb` (projeto "Portfólio Guilherme Ferreira" no Clarity). Se ficar vazio, nada é medido e o aviso de privacidade não aparece.
- **O código:** `src/scripts/comum/acompanhamento.js`, embutido pelo `build.py` no fim das três páginas.
- **Sem cookies e sem pop-up:** o Clarity roda sempre no modo sem cookies (`consentv2` negado), então cada página conta separada e nenhum aviso aparece sozinho. O botão "Privacidade" no rodapé abre um bloco curto (PT/EN) que explica a medição e tem "Não medir minhas visitas", que grava `gf-sem-medicao` no navegador (o mesmo do `?medicao=off`).
- **Visitas que não contam:** navegadores automatizados (robôs, testes, agentes de IA como o Claude: `navigator.webdriver` ligado ou navegador headless) não carregam o Clarity nem o aviso. Para desligar a medição no seu próprio navegador, abra o site uma vez com `?medicao=off` (ex.: `https://guilherme1ss.github.io/?medicao=off`): fica gravado no navegador (`gf-sem-medicao`) e vale no site, no modo planilha e na 404. `?medicao=on` liga de novo.
- **Eventos e marcadores no Clarity:** `rota <nome>` a cada página do site; `contato e-mail`, `contato WhatsApp`, `contato LinkedIn`, `contato GitHub`, `abrir modo planilha`, `pdf <arquivo>` e `idioma en`/`idioma pt` nos cliques. Marcadores (tags): `pagina` (site, planilha, 404), `rota` e `idioma`.
- **Gravações guardadas:** clique em contato (e-mail, WhatsApp, LinkedIn, GitHub) chama `clarity("upgrade", ...)`, para o Clarity guardar essa gravação mesmo depois do prazo normal.
- **Origem do LinkedIn:** o LinkedIn nem sempre manda a origem. Use links com `?utm_source=linkedin` no perfil e `?utm_source=curriculo` no currículo (ex.: `https://guilherme1ss.github.io/?utm_source=linkedin`) para o Clarity separar as visitas.
- **Prévia:** `GF_CLARITY_ID=previa python3 src/build.py --saida /tmp/previa` gera o site com o bloco de privacidade sem carregar o Clarity.

## Proteção do site

O repositório é público e o GitHub Pages publica tudo que está nele, inclusive `src/`. Por isso, nunca ponha aqui nada que não possa ser visto por qualquer pessoa.

- **Contatos escondidos dos robôs:** o e-mail e o WhatsApp ficam embaralhados em `src/conteudo/site.json` (`texto_cod` e `link_cod`), em `src/planilha/dados.json` (`cod`) e em `src/planilha/app.js`. O `src/scripts/comum/contatos.js` mostra os dois no primeiro gesto da pessoa (mouse, toque, rolagem ou teclado). Isso para os robôs simples; não é criptografia. Para trocar um contato, gere o código com `python3 src/build.py --esconder "texto"` (use também para o link).
- **Scripts de fora bloqueados:** o `build.py` põe nas três páginas uma Content-Security-Policy, que só deixa rodar os scripts do site e os do Clarity. Se um dia entrar um serviço novo (fonte, vídeo, formulário), inclua o endereço dele em `proteger()` no `build.py`.
- **`robots.txt`:** pede aos robôs que coletam páginas para treinar IA ou montar bases de dados que não leiam o site. Google, Bing e as buscas seguem liberados. Só funciona com robôs que respeitam o pedido.

## Como adicionar um projeto novo

1. Em `src/conteudo/projetos.json`, copie o bloco de um projeto parecido e mude os campos:
   - `id`, `rota` (`"p/<id>"`), `n` (a posição na lista), `grupo`, `titulo`, `resumo`, `quando` e `ferramentas`. O total do "Projeto N de M" é contado sozinho;
   - `miniatura`: o texto alternativo e os nomes das telas em `img/`;
   - `cabecalho`: área, três fatos curtos, princípios de design (opcional) e botão (opcional);
   - `historia`: o problema e o que foi construído;
   - `blocos`: as partes da página, na ordem. Os tipos prontos são:
     - `{"tipo": "como", "itens": [...]}`: a lista "Como funciona";
     - `{"tipo": "muda", "texto": "..."}`: o parágrafo "O que muda";
     - `{"tipo": "codigo", "vid": "<id>", "arquivos": ["exemplo.py"]}`: abas com os arquivos de `conteudo/projetos/<id>/codigo/`;
     - `{"tipo": "parte", "id": "...", "n": 1, "de": 2, "titulo": "...", "texto": "..."}`: abertura de uma parte, para projetos com mais de uma;
     - `{"tipo": "html", "arquivo": "01-nome.html"}`: uma demonstração sob medida, em `conteudo/projetos/<id>/blocos/`.
2. Ponha os arquivos de código em `src/conteudo/projetos/<id>/codigo/` (com nomes de tabelas e campos genéricos) e as demonstrações em `blocos/`.
3. Em `src/conteudo/linha_do_tempo.json`, ponha o `id` na etapa certa da página Projetos.
4. Ponha o inglês de cada texto novo em `src/i18n/en.json` e rode `python3 src/build.py --traducao` até aparecer "Tudo traduzido.". Nomes que ficam iguais em inglês (ferramentas, marcas) vão em `src/i18n/iguais.txt`.
5. Se quiser o projeto também no modo planilha, adicione em `src/planilha/dados.json`.
6. Rode `python3 src/build.py`, confira no navegador e faça o commit.

Lembre: números sempre inventados e sinalizados como tal; nada de nomes reais de lojas, pessoas ou valores.

## Marcadores usados nos arquivos

- `{{nome}}` nos arquivos `modelo.html`: lugar onde o build põe uma parte gerada.
- `<!--DADOS:nome-->`: vira o `<script>` com o conteúdo de `src/dados/nome.json`.
- `<!--NAVEGACAO-->` em `conteudo/paginas/`: vira os links Anterior e Próximo.

Os links Anterior e Próximo seguem a ordem Início → Sobre mim → Projetos → cada projeto → Contato (`corpo_index` em `src/build.py`). Duas exceções: o Próximo da página Projetos leva direto ao Contato, e o Anterior do Contato volta para Projetos.
- `@pasta/arquivo` num `ordem.txt`: inclui `src/scripts/pasta/arquivo` naquele ponto.
- `@fonte:arquivo.woff2` no CSS: aponta para `src/fontes/`.

## Formatação

O CSS e o JS seguem o Prettier, com a configuração em `.prettierrc.json`:

```
npx prettier --write "src/**/*.{css,js}"
```

## Outros arquivos

- `img/`: telas e fotos usadas no site e no modo planilha.
- `audio/`: a música da abertura do pós-créditos (`abertura-creditos.mp3`).
- `relatorios/`: os PDFs de exemplo e o resumo semanal (gerado de `src/dados/resumo_semanal.html`).
- Ícone do site (G com ponto vermelho): `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` e `site.webmanifest`. As tags do `<head>` vêm do `build.py`.
- As telas dos dashboards, o `src/dados/pb-spec.json` e o resumo semanal saem de um processo privado que usa os dados reais e troca tudo por valores inventados; aqui só entra o resultado.

## Pós-créditos (página Contato)

Depois de "Há pouco tempo...", o nome aparece grande em amarelo, fica parado um tempinho e depois se afasta cada vez mais rápido, enquanto o texto começa a subir. A cena espera a música começar de verdade para o nome aparecer no primeiro som (o arquivo é baixado quando o visitante chega perto do fim da página); se o som for bloqueado ou demorar mais de 1,5 s, a cena segue sem esperar. A música só toca enquanto o texto sobe: quando ele termina, o som some em 3 s e para (`FADE` em `src/scripts/avulsos/16-musica-da-abertura-pos-creditos.js`); a composição tem 48 s para cobrir a cena toda. O nome começa 2,4 vezes maior; em telas estreitas (celular) a fonte diminui sozinha para o nome caber inteiro na tela, sem quebrar (`src/scripts/avulsos/17-tamanho-do-titulo-pos-creditos.js`). Os navegadores só deixam tocar som depois de um clique ou tecla do visitante, então o botão no canto (Ligar o som / Desligar o som) fica sempre disponível e guarda a escolha. Com movimento reduzido, o título não aparece e a música só toca pelo botão.

Para trocar depois:

- **Nome do título:** `src/conteudo/rodape/efeitos.html`, linha com `class="pctl"` (cada `<span>` é uma linha). Vale para PT e EN.
- **Fonte do título:** hoje é a `Starjedi.ttf`. Ponha o arquivo novo em `src/fontes/` e troque o nome dele na linha `src: url('@fonte:Starjedi.ttf') format('truetype');` de `src/estilos/00-fontes.css`. Se a fonte for `.woff2`, troque também `format('truetype')` por `format('woff2')`. O nome da família (`Titulo creditos`) fica igual.
- **Amarelo:** `--cor-creditos` em `src/estilos/00-fontes.css`.
- **Música:** ponha o arquivo em `audio/` e troque o `data-musica` da linha `class="postcred"` em `src/conteudo/rodape/efeitos.html`.

Depois de qualquer troca, rode `python3 src/build.py`.

## Créditos

- Fonte [Selawik](https://github.com/microsoft/Selawik), da Microsoft, sob a SIL Open Font License 1.1.
- Fonte [News Cycle](https://github.com/google/fonts/tree/main/ofl/newscycle), de Nathan Willis, sob a SIL Open Font License 1.1 (`src/fontes/newscycle-OFL.txt`).
- Fonte [Archivo Black](https://github.com/Omnibus-Type/ArchivoBlack), da Omnibus-Type, sob a SIL Open Font License 1.1 (`src/fontes/titulo-creditos-OFL.txt`).
- Música da abertura do pós-créditos: composição original feita para este site, montada com os timbres do FluidR3_GM (Frank Wen), sob a [Creative Commons Attribution 3.0](https://creativecommons.org/licenses/by/3.0/), a partir dos arquivos de [midi-js-soundfonts](https://github.com/gleitz/midi-js-soundfonts).
