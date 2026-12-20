"""Cartões de projeto e a página de cada projeto, montados a partir de conteudo/projetos.json."""
from .base import ler, lista
from .codigo import visualizador
from .icones import bandeira

TOTAL = None  # preenchido pelo build com o número de projetos


def miniatura(m):
    """Miniatura com as telas do projeto. Com mais de uma tela, elas passam sozinhas e ganham pontinhos."""
    telas = m["telas"]
    varias = len(telas) > 1
    classe = "thumb" + (" multi" if varias else "") + (" fx" if m.get("fx", True) else "")
    quadros = "".join(f'<span class="f sh-{t}{" on" if i == 0 else ""}"></span>' for i, t in enumerate(telas))
    pontos = '<span class="dots" aria-hidden="true">' + "<i></i>" * len(telas) + "</span>" if varias else ""
    return f'<div class="{classe}" role="img" aria-label="{m["rotulo"]}">{quadros}{pontos}</div>'


def cartao_vitrine(p, k, total):
    """Cartão do carrossel "Principais projetos" da página inicial: k é a posição entre os escolhidos."""
    return (
        f'<article class="oc">{miniatura(p["miniatura"])}<p class="cat">{p["grupo"]} · {k} de {total}</p>'
        f'<h3><a href="#/{p["rota"]}">{p["titulo"]}</a></h3><p>{p["resumo"]}</p>'
        '<span class="go" aria-hidden="true">Ver o projeto</span></article>'
    )


def cartao_linha(p):
    """Cartão da linha do tempo, na página Projetos."""
    selo = ' <span class="live-b">ao vivo</span>' if p.get("ao_vivo") else ""
    return (
        f'<article class="tcard">{miniatura(p["miniatura"])}<h4><a href="#/{p["rota"]}">{p["titulo"]}</a>{selo}</h4>'
        f'<p class="twhen">{p["quando"]}</p><p class="hook">{p["resumo"]}</p>'
        + lista(p["ferramentas"], "tchips")
        + "</article>"
    )


def navegacao(anterior, proximo):
    """Links Anterior e Próximo no fim de cada página. Cada lado é (rota, texto) ou None."""
    def lado(classe, rotulo, alvo):
        if not alvo:
            return "<span></span>"
        return f'<a class="{classe}" href="#/{alvo[0]}"><span>{rotulo}</span>{alvo[1]}</a>'
    return '<nav class="pg" aria-label="Sequência do portfólio">' + lado("pgp", "Anterior", anterior) + lado("pgn", "Próximo", proximo) + "</nav>"


def trilha(*partes):
    """Trilha clicável do topo das subpáginas. Cada parte é (rota, texto); a última é a página atual e não leva a nada."""
    itens = "".join(f'<li><a href="#/{rota}">{texto}</a></li>' for rota, texto in partes[:-1])
    itens += f'<li><span aria-current="page">{partes[-1][1]}</span></li>'
    return f'<nav class="trilha" aria-label="Você está aqui"><ol>{itens}</ol></nav>'


def topo(titulo, voltar=True):
    """Linha do topo de uma subpágina: botão Voltar (nas páginas de projeto) e a trilha a partir do Início."""
    botao = '<a class="pvolta" href="#/projetos" data-volta>Voltar</a>' if voltar else ""
    return f'<div class="ptopo">{botao}{trilha(("", "Início"), ("projetos", "Projetos"), (None, titulo))}</div>'


def topo_simples(texto):
    """Linha do topo das páginas do menu (Sobre mim, Projetos, Contato): Início / página."""
    return f'<div class="ptopo">{trilha(("", "Início"), (None, texto))}</div>'


def fim_do_projeto():
    return f'<p class="flagend">{bandeira()}<span>Bandeirada! Você chegou ao fim deste projeto.</span></p>'


# ---------- blocos da página de projeto ----------

def bloco_parte(b, p):
    """Abertura de uma parte, nos projetos que têm mais de uma."""
    return (
        f'<section class="part rv" id="pt-{b["id"]}"><p class="pk">Parte {b["n"]} de {b["de"]}</p>'
        f'<h2>{b["titulo"]}</h2><p class="plead">{b["texto"]}</p></section>'
    )


def bloco_como(b, p):
    """Lista "Como funciona"."""
    return '<section class="blk rv"><h2>Como funciona</h2>' + lista(b["itens"], "how") + "</section>"


def bloco_muda(b, p):
    """Parágrafo "O que muda"."""
    return f'<section class="blk change rv"><h2>O que muda</h2><p>{b["texto"]}</p></section>'


def bloco_codigo(b, p):
    """Abas com os arquivos de código, lidos de conteudo/projetos/<id>/codigo/."""
    arquivos = [(nome, ler("conteudo", "projetos", p["id"], "codigo", nome)) for nome in b["arquivos"]]
    nota = b.get("nota", "Trechos adaptados do projeto com nomes de tabelas e campos genéricos.")
    return f'<section class="blk rv"><h2>O código</h2><p class="dl">{nota}</p>{visualizador(b["vid"], arquivos)}</section>'


def bloco_html(b, p):
    """Bloco sob medida (demonstrações): o HTML fica em conteudo/projetos/<id>/blocos/."""
    return ler("conteudo", "projetos", p["id"], "blocos", b["arquivo"])


BLOCOS = {"parte": bloco_parte, "como": bloco_como, "muda": bloco_muda, "codigo": bloco_codigo, "html": bloco_html}


def cabecalho_projeto(p):
    c = p["cabecalho"]
    extra = ""
    if c.get("principios"):
        extra += f'<p class="princ"><span>Princípios de design</span>{c["principios"]}</p>'
    if c.get("botao"):
        extra += f'<p class="cta"><a class="btn" href="{c["botao"]["link"]}">{c["botao"]["texto"]}</a></p>'
    ferramentas = c.get("ferramentas_texto") or ", ".join(p["ferramentas"])
    return (
        f'<header class="phead"><p class="cat">{c["area"]}</p><h1 id="h-{p["id"]}" tabindex="-1">{p["titulo"]}</h1>'
        f'<p class="lead">{c.get("lead", p["resumo"])}</p><p class="tools">{ferramentas}</p>'
        f'<p class="when"><span>Quando</span>{p["quando"]}</p>\n  '
        + lista(c["fatos"], "facts")
        + extra
        + "</header>"
    )


def historia(p):
    h = p["historia"]
    return (
        f'<section class="story"><div class="rv"><h2>O problema</h2><p>{h["problema"]}</p></div>'
        f'<div class="rv"><h2>O que eu construí</h2><p>{h["construcao"]}</p></div></section>'
    )


def pagina_projeto(p, anterior, proximo):
    """Página completa de um projeto: trilha, cabeçalho, história, blocos, fim e navegação."""
    blocos = "".join(BLOCOS[b["tipo"]](b, p) for b in p["blocos"])
    github = f'<p class="cta"><a class="btn ghost" href="{p["github"]}" rel="noopener">Ver no GitHub</a></p>' if p.get("github") else ""
    return (
        f'<article class="ppage page" data-route="{p["rota"]}" hidden aria-labelledby="h-{p["id"]}">\n'
        f"  {topo(p['titulo'])}\n"
        f'  <p class="crumb step"><span>{p["grupo"]}</span><span aria-hidden="true">·</span><span>Projeto {p["n"]} de {TOTAL}</span></p>\n'
        f"  {cabecalho_projeto(p)}\n"
        f"  {historia(p)}{blocos}{github}\n  \n"
        f"{fim_do_projeto()}{navegacao(anterior, proximo)}\n</article>"
    )
