"""Páginas montadas a partir dos dados: início, linha do tempo dos projetos, dashboards em tela cheia e contato."""
from . import projeto
from .base import ler
from .icones import SETA_DIR, SETA_ESQ
from .layout import lista_contatos
from .projeto import cartao_linha, cartao_vitrine, navegacao, topo_simples, trilha

AVISO_FICTICIO = '<p class="fict"><span>Dados fictícios</span> Números inventados, sem relação com valores reais.</p>'


def parcial(nome, nav=None):
    """Lê conteudo/paginas/<nome> e troca <!--NAVEGACAO--> pelos links Anterior e Próximo."""
    texto = ler("conteudo", "paginas", nome)
    if nav is not None:
        texto = texto.replace("<!--NAVEGACAO-->", navegacao(*nav))
    return texto


# Projetos do carrossel "Principais projetos" do Início, nesta ordem (17/12/2026).
PRINCIPAIS = ["saude", "esteira", "conferencia", "rel_gestao", "aging", "chatbot"]


def inicio(projetos, nav):
    por_id = {p["id"]: p for p in projetos}
    escolhidos = [por_id[i] for i in PRINCIPAIS]
    cartoes = "".join(cartao_vitrine(p, k, len(escolhidos)) for k, p in enumerate(escolhidos, 1))
    vitrine = (
        '<section class="page sec" id="vitrine" aria-labelledby="h-vit"><div class="sech"><h2 id="h-vit">Principais projetos</h2>'
        f'<p class="dl">Os que mais mostram o meu trabalho. Clique para abrir ou veja todos em Projetos.</p></div>'
        '<div class="oca" id="oca"><div class="ogrid oca-t" id="oca-t" tabindex="0" role="group" aria-roledescription="carrossel" '
        f'aria-label="Principais projetos que passam sozinhos">{cartoes}</div>'
        f'<div class="oca-ctl"><button type="button" class="oca-b" id="oca-pv" aria-label="Projeto anterior">{SETA_ESQ}</button>'
        '<div class="oca-dots" id="oca-dots" role="group" aria-label="Escolher a posição do carrossel"></div>'
        f'<button type="button" class="oca-b" id="oca-nx" aria-label="Próximo projeto">{SETA_DIR}</button></div></div></section>'
    )
    return (
        '<div data-route="" class="home">\n  '
        + ler("conteudo", "paginas", "inicio-abertura.html")
        .replace("<h1 ", "<script>document.documentElement.classList.add('cifrando')</script><h1 ", 1)
        .replace("</h1>", "</h1><script>" + ler("scripts", "comum", "titulo-cifrado.js") + "</script>", 1)
        + "\n  "
        + vitrine
        + f'\n  <div class="page homepg">{navegacao(*nav)}</div>\n</div>'
    )


def linha_do_tempo(capitulos, por_id, nav):
    """Página Projetos: capítulos em ordem, cada um com etapas e cartões."""
    itens = []
    for c in capitulos:
        etapas = ""
        for e in c["etapas"]:
            rotulo = f'<h4 class="tsl">{e["rotulo"]}</h4>' if e.get("rotulo") else ""
            etapas += f'<div class="tstep" data-n="{min(len(e["projetos"]), 3)}">{rotulo}<div class="tgrid">' + "".join(cartao_linha(por_id[i]) for i in e["projetos"]) + "</div></div>"
        itens.append(
            f'<li class="tch rv"><span class="tdot" aria-hidden="true"></span><p class="tyr">{c["periodo"]}<span>{c["onde"]}</span></p>'
            f'<h2>{c["titulo"]}</h2><p class="tstory">{c["texto"]}</p><div class="tsteps">{etapas}</div></li>'
        )
    return (
        '<div data-route="projetos" class="page allp" hidden>\n  '
        + topo_simples("Projetos")
        + "\n"
        + ler("conteudo", "paginas", "projetos-abertura.html")
        + '<ol class="tline">'
        + "".join(itens)
        + f"</ol>\n  {navegacao(*nav)}\n</div>"
    )


def painel(p):
    """Dashboard em tela cheia (rota #/painel/<id>)."""
    pid = p["id"]
    return (
        f'<article class="painel" data-route="painel/{pid}" hidden aria-labelledby="h-pn-{pid}">\n'
        f'  <div class="ptopo">{trilha(("", "Início"), ("projetos", "Projetos"), (p["rota"], p["titulo"]), (None, "Dashboard"))}</div>\n'
        f'  <div class="pnhead"><a class="back" href="#/p/{pid}">Sobre o projeto</a><h1 id="h-pn-{pid}" tabindex="-1">{p["painel"]["titulo"]}</h1></div>\n'
        f"  {AVISO_FICTICIO}"
        '<p class="dl pnhint">A estrutura é a do dashboard real. Todos os números são inventados. Clique numa barra, linha ou célula '
        "para filtrar a página, dê dois cliques para abrir o detalhe carro a carro e passe o mouse para ver os números. "
        "Enquanto você não mexe, a demonstração navega sozinha.</p>\n"
        f'  <div class="pbhost full" data-rep="{pid}"><p class="pbload">Carregando o dashboard…</p></div>\n</article>'
    )


def contato(site, nav):
    c = site["contato"]
    return (
        '<div data-route="contato" class="page contp" hidden>\n'
        f'  {topo_simples("Contato")}\n  <header class="chead"><div><p class="cat">Contato</p>\n'
        f'  <h1 id="h-cont" tabindex="-1">{c["titulo"]}</h1>\n  <p class="lead">{c["lead"]}</p>\n'
        f'  <p class="cvask">{c["curriculo"]}</p></div>\n'
        '  <figure class="bigph cfoto"><div class="pop"><img src="img/guilherme-estudio-1128.webp" srcset="img/guilherme-estudio-564.webp 564w, img/guilherme-estudio-1128.webp 1128w" sizes="(max-width: 760px) 300px, 320px" width="1128" height="1457" alt="Foto de Guilherme Ferreira" loading="lazy"></div></figure></header>\n'
        f'  {lista_contatos(site)}\n  {navegacao(*nav)}\n</div>'
    )
