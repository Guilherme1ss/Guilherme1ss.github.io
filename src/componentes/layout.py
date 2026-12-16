"""Partes que aparecem em todas as páginas: cabeçalho, rodapé e contatos."""
from .base import ler
from .icones import LINK_FORA, PLANILHA, icone_rodape

LINK_EXTERNO = ' target="_blank" rel="noopener"'


def cabecalho(site):
    menu = "".join(f'<a href="#/{m["rota"]}">{m["texto"]}</a>' for m in site["menu"])
    return (
        '<a class="skip" href="#/" id="skip">Pular para o conteúdo</a>\n'
        f'<header class="bar"><div class="page"><a class="brand" href="#/">{site["nome"]}</a><nav aria-label="Seções">{menu}'
        f'<a class="hplan" href="/planilha/" aria-label="Ver em modo planilha" title="Ver em modo planilha">{PLANILHA}<span>Modo planilha</span></a>'
        '<a class="btn sm" href="#/contato">Contato</a></nav>'
        '<div class="lng" id="lng" role="group" aria-label="Idioma do site">'
        '<button type="button" data-l="pt" lang="pt-BR" aria-pressed="true" title="Português">PT</button>'
        '<button type="button" data-l="en" lang="en" aria-pressed="false" title="English">EN</button></div>'
        '<button type="button" class="thm" id="thm" aria-label="Mudar para o modo escuro"></button></div></header>'
        '<div class="mobnote" role="note" hidden><p>Para a melhor experiência, abra este site no computador.</p>'
        '<button type="button" class="mnx"><span aria-hidden="true">×</span><span class="mnv">Fechar aviso</span></button></div>'
    )


def lista_contatos(site):
    """Lista da página Contato."""
    itens = "".join(
        f'  <li><a href="{c["link"]}"{LINK_EXTERNO}><span>{c["nome"]}</span>{c["texto"]}{LINK_FORA}</a></li>\n' for c in site["contatos"]
    )
    return f'<ul class="contact">\n{itens}</ul>'


def rodape(site):
    r = site["rodape"]
    paginas = "".join(f'<li><a href="#/{m["rota"]}">{m["texto"]}</a></li>' for m in site["menu"] + [{"rota": "contato", "texto": "Contato"}])
    paginas += f'<li><a class="fplan" href="/planilha/">{icone_rodape("planilha")}Ver em modo planilha</a></li>'
    contatos = "".join(
        f'\n      <li><a href="{c["link"]}"{LINK_EXTERNO}>{icone_rodape(c["icone"])}{c["nome"]}</a></li>' for c in site["contatos"]
    )
    return (
        '<footer class="foot"><div class="page">\n  <div class="ftop">\n'
        f'    <div class="fid"><a class="fname" href="#/">{site["nome"]}</a><p>{r["descricao"]}</p></div>\n'
        f'    <nav class="fcol" aria-label="Páginas"><h2>Páginas</h2><ul>{paginas}</ul></nav>\n'
        f'    <nav class="fcol" aria-label="Contato no rodapé"><h2>Contato</h2><ul>{contatos}</ul></nav>\n  </div>\n'
        f'  <div class="fbot"><div><p>© {r["ano"]} {site["nome"]}</p><p class="fmus">{r["frase"]}</p></div>'
        f'<div class="fnw"><p class="fresp">{r["responsabilidade"]}</p><p class="fnote">{r["nota"]}</p></div></div>\n'
        + ler("conteudo", "rodape", "efeitos.html")
        + "</div></footer>"
    )
