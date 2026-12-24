#!/usr/bin/env python3
"""Gera o site publicado a partir de src/.

    python3 src/build.py              gera index.html, 404.html, planilha/index.html e assets/ na raiz do repositório
    python3 src/build.py --conferir   gera e confere se nada mudou em relação ao que já está na raiz
    python3 src/build.py --um-arquivo gera tudo embutido no HTML, sem assets/ (formato antigo, só para comparar)
    python3 src/build.py --traducao   lista textos da página sem tradução em i18n/en.json

Usa só a biblioteca padrão do Python 3.
"""
import argparse
import hashlib
import base64
import json
import os
import re
import sys

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQUI)

from componentes import projeto  # noqa: E402
from componentes.base import caminho, ler, ler_json  # noqa: E402
from componentes.layout import cabecalho, rodape  # noqa: E402
from componentes.paginas import contato, inicio, linha_do_tempo, painel, parcial  # noqa: E402

RAIZ = os.path.dirname(AQUI)
ICONES = (
    '<link rel="icon" href="/favicon.ico" sizes="32x32"><link rel="icon" href="/favicon.svg" type="image/svg+xml">'
    '<link rel="apple-touch-icon" href="/apple-touch-icon.png"><link rel="manifest" href="/site.webmanifest">'
    '<meta name="theme-color" content="#111315">'
)


# ---------- utilidades ----------

def preencher(modelo, **valores):
    """Troca cada {{nome}} do modelo pelo valor. Falha se sobrar algum {{...}}."""
    def troca(m):
        return valores[m.group(1)]
    saida = re.sub(r"\{\{(\w+)\}\}", troca, modelo)
    return saida


def json_embutido(texto_json):
    """JSON compacto para ir dentro de <script>: '</' vira '<\\/' para não fechar a tag."""
    return json.dumps(json.loads(texto_json), ensure_ascii=False).replace("</", "<\\/")


def juntar(pasta):
    """Junta os arquivos de uma pasta na ordem de ordem.txt. '@pasta/arquivo' aponta para scripts/<pasta>/arquivo."""
    partes = []
    for nome in ler(pasta, "ordem.txt").split():
        if nome.startswith("@"):
            partes.append(ler("scripts", *nome[1:].split("/")))
        else:
            partes.append(ler(pasta, nome))
    return "".join(partes)


def dados_script(nome):
    tipo = "text/plain" if nome.endswith(".html") else "application/json"
    base = os.path.splitext(nome)[0]
    conteudo = ler("dados", nome)
    if tipo == "application/json":
        conteudo = json_embutido(conteudo)
    else:
        conteudo = conteudo.replace("</script", "<!SCRIPTEND!")  # o site desfaz isso ao abrir o resumo
    ident = {"resumo_semanal": "res-src"}.get(base, base)
    return f'<script type="{tipo}" id="{ident}">{conteudo}</script>'


def trocar_dados(html):
    """<!--DADOS:nome--> vira o <script> com o conteúdo de dados/nome.json."""
    return re.sub(r"<!--DADOS:([\w-]+)-->", lambda m: dados_script(m.group(1) + ".json"), html)


def esconder(texto):
    """Embaralha um contato para os robôs não lerem. scripts/comum/contatos.js desfaz no navegador."""
    return base64.b64encode(texto[::-1].encode("ascii")).decode()


def proteger(html, *embutidas):
    """Põe a Content-Security-Policy no <head>: o navegador só roda os scripts do site e os do Clarity, e só
    manda dados para o próprio site e para o Clarity. Cada script embutido entra pelo hash do conteúdo.
    `embutidas` são páginas abertas dentro desta por srcdoc, que herdam a mesma regra."""
    hashes = []
    for pagina in (html, *embutidas):
        sem_dados = re.sub(r"<script type=.*?</script>", "", pagina, flags=re.S)
        for js in re.findall(r"<script>(.*?)</script>", sem_dados, flags=re.S):
            h = base64.b64encode(hashlib.sha256(js.encode("utf-8")).digest()).decode()
            hashes.append(f"'sha256-{h}'")
    clarity = "https://*.clarity.ms"
    regras = "; ".join([
        "default-src 'self'",
        " ".join(["script-src 'self'", *hashes, clarity]),
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' data: https://fonts.gstatic.com",
        f"img-src 'self' data: blob: {clarity} https://c.bing.com",
        f"connect-src 'self' {clarity} https://c.bing.com",
        "object-src 'none'",
        "base-uri 'none'",
        "form-action 'none'",
    ])
    marca = '<meta charset="utf-8">'
    return html.replace(marca, f'{marca}<meta http-equiv="Content-Security-Policy" content="{regras}">', 1)


# ---------- partes do site ----------

def css(embutir_fontes):
    texto = juntar("estilos")

    def fonte(m):
        nome = m.group(1)
        if embutir_fontes:
            b64 = base64.b64encode(open(caminho("fontes", nome), "rb").read()).decode()
            return f"url(data:font/woff2;base64,{b64})"
        return f'url("fontes/{nome}")'
    texto = re.sub(r"""url\(["']@fonte:([\w.-]+)["']\)""", fonte, texto)
    if not embutir_fontes:
        # o arquivo vai para assets/, então as imagens (img/...) ficam uma pasta acima
        texto = re.sub(r"""url\((["']?)img/""", r"url(\1../img/", texto)
    return texto


def js_site():
    """Scripts do site: os de scripts/site dividem um mesmo escopo { ... }; os avulsos vêm depois, cada um no seu."""
    return (
        "{\n" + juntar(os.path.join("scripts", "site")) + "}" + juntar(os.path.join("scripts", "avulsos"))
        + "\n\nwindow.__I18N=" + json_embutido(ler("i18n", "en.json")) + ";\n"
        + ler("scripts", "i18n.js")
    )


def js_powerbi():
    return juntar(os.path.join("scripts", "powerbi"))


def corpo_index(site, projetos, capitulos):
    projeto.TOTAL = len(projetos)
    por_id = {p["id"]: p for p in projetos}
    seq = [("", "Início"), ("sobre", "Sobre mim"), ("projetos", "Projetos")] + [(p["rota"], p["titulo"]) for p in projetos] + [("contato", "Contato")]

    def nav(rota):
        i = [r for r, _ in seq].index(rota)
        return (seq[i - 1] if i > 0 else None, seq[i + 1] if i + 1 < len(seq) else None)

    paginas_projeto = "".join(projeto.pagina_projeto(p, *nav(p["rota"])) for p in projetos if "pagina" not in p)
    paineis = "".join(painel(p) for p in projetos if p.get("painel"))
    proprias = [parcial(p["pagina"], nav(p["rota"])).rstrip("\n") for p in projetos if "pagina" in p]
    rotas = [
        inicio(projetos, nav("")),
        linha_do_tempo(capitulos, por_id, (nav("projetos")[0], ("contato", "Contato"))),
        paginas_projeto + paineis,
        *proprias,
        parcial("sobre.html", nav("sobre")).rstrip("\n"),
        parcial("rota-404.html").rstrip("\n"),
        contato(site, (("projetos", "Projetos"), None)),
    ]
    html = (
        cabecalho(site) + '\n<main id="main">\n' + "\n".join(rotas) + "\n</main>\n"
        + rodape(site) + '\n<canvas id="bgfx" aria-hidden="true"></canvas>\n'
    )
    return trocar_dados(html)


def clarity_id():
    """ID do projeto no Microsoft Clarity: site.json, "acompanhamento" > "clarity_id".
    A variável de ambiente GF_CLARITY_ID passa na frente (usada só para gerar a prévia)."""
    site = ler_json("conteudo", "site.json")
    return os.environ.get("GF_CLARITY_ID", site.get("acompanhamento", {}).get("clarity_id", "")).strip()


def acompanhamento():
    """Script do Clarity com o aviso de privacidade. Vazio enquanto não houver ID: nada é medido."""
    i = clarity_id()
    if not i:
        return ""
    js = ler("scripts", "comum", "acompanhamento.js").replace("__CLARITY_ID__", json.dumps(i))
    return f"<script>{js}</script>"


def versao(conteudo):
    """Marca curta tirada do conteúdo do arquivo. Vai no endereço (?v=...) para o navegador
    buscar o arquivo novo sempre que ele muda, em vez de usar a cópia guardada (17/12/2026)."""
    return hashlib.sha1(conteudo.encode("utf-8")).hexdigest()[:10]


def index(um_arquivo):
    site = ler_json("conteudo", "site.json")
    site.setdefault("acompanhamento", {})["clarity_id"] = clarity_id()
    projetos = ler_json("conteudo", "projetos.json")
    capitulos = ler_json("conteudo", "linha_do_tempo.json")
    if um_arquivo:
        estilos = f"<style>{css(True)}</style>"
        libs = "".join(f"<script>{ler('bibliotecas', n)}</script>\n" for n in BIBLIOTECAS)
        scripts = libs + f"<script>{js_powerbi()}</script>\n<script>{js_site()}</script>"
    else:
        estilos = f'<link rel="stylesheet" href="assets/site.css?v={versao(css(False))}">'
        libs = "".join(
            f'<script src="assets/bibliotecas/{n}?v={versao(ler("bibliotecas", n))}"></script>\n' for n in BIBLIOTECAS
        )
        scripts = libs + (
            f'<script src="assets/powerbi.js?v={versao(js_powerbi())}"></script>\n'
            f'<script src="assets/site.js?v={versao(js_site())}"></script>'
        )
    return preencher(
        ler("modelo.html"), titulo=site["titulo"], icones=ICONES, estilos=estilos,
        corpo=corpo_index(site, projetos, capitulos),
        dados=dados_script("pb-spec.json") + "\n" + dados_script("resumo_semanal.html"), scripts=scripts,
        acompanhamento=acompanhamento(),
    )


def pagina_404():
    return preencher(
        ler("erro404", "modelo.html"), icones=ICONES, estilo=ler("erro404", "estilo.css"), corpo=ler("erro404", "corpo.html"),
        script1=ler("erro404", "1-idioma.js"), easter_egg=ler("scripts", "comum", "easter-egg.js"),
        script2=ler("erro404", "2-nome-volta-ao-inicio.js"), acompanhamento=acompanhamento(),
    )


def js_planilha():
    return ler("scripts", "comum", "contatos.js") + ler("planilha", "app.js")


def planilha(um_arquivo):
    if um_arquivo:
        estilos = f'<style>{ler("planilha", "estilo.css")}</style>'
        scripts = f"<script>{js_planilha()}</script>"
    else:
        estilos = f'<link rel="stylesheet" href="../assets/planilha.css?v={versao(ler("planilha", "estilo.css"))}">'
        scripts = f'<script src="../assets/planilha.js?v={versao(js_planilha())}"></script>'
    return preencher(
        ler("planilha", "modelo.html"), icones=ICONES, estilos=estilos, corpo=ler("planilha", "corpo.html"),
        dados=json_embutido(ler("planilha", "dados.json")), scripts=scripts, acompanhamento=acompanhamento(),
    )


# ---------- saída ----------

# GSAP e SplitText (gsap.com), copiados do pacote gsap 3.15.1 do npm. Licença gratuita da GSAP.
BIBLIOTECAS = ["gsap.min.js", "SplitText.min.js"]


def gerar(um_arquivo=False):
    """Devolve {caminho relativo à raiz: conteúdo (str ou bytes)}."""
    saida = {
        "index.html": proteger(index(um_arquivo), ler("dados", "resumo_semanal.html")),
        "404.html": proteger(pagina_404()),
        "planilha/index.html": proteger(planilha(um_arquivo)),
        "relatorios/resumo_semanal.html": ler("dados", "resumo_semanal.html"),
    }
    if not um_arquivo:
        saida["assets/site.css"] = css(False)
        saida["assets/site.js"] = js_site()
        saida["assets/powerbi.js"] = js_powerbi()
        saida["assets/planilha.css"] = ler("planilha", "estilo.css")
        saida["assets/planilha.js"] = js_planilha()
        for nome in BIBLIOTECAS:
            saida["assets/bibliotecas/" + nome] = ler("bibliotecas", nome)
        for nome in sorted(os.listdir(caminho("fontes"))):
            saida["assets/fontes/" + nome] = open(caminho("fontes", nome), "rb").read()
    return saida


def escrever(saida, raiz):
    for rel, conteudo in saida.items():
        destino = os.path.join(raiz, rel)
        os.makedirs(os.path.dirname(destino), exist_ok=True)
        if isinstance(conteudo, bytes):
            open(destino, "wb").write(conteudo)
        else:
            open(destino, "w", encoding="utf-8", newline="").write(conteudo)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--conferir", action="store_true", help="não escreve nada; falha se a raiz estiver desatualizada")
    ap.add_argument("--um-arquivo", action="store_true", help="embute CSS, JS e fontes no HTML")
    ap.add_argument("--saida", default=RAIZ, help="pasta onde escrever (padrão: raiz do repositório)")
    ap.add_argument("--traducao", action="store_true", help="lista textos sem tradução para o inglês")
    ap.add_argument("--esconder", metavar="TEXTO", help="mostra o código de um contato para o site.json e a planilha")
    a = ap.parse_args()
    if a.esconder:
        print(esconder(a.esconder))
        return 0
    saida = gerar(a.um_arquivo)
    if a.traducao:
        from traducao import faltando
        falta = faltando(saida["index.html"], ler_json("i18n", "en.json"))
        print("\n".join(falta) or "Tudo traduzido.")
        return 1 if falta else 0
    if a.conferir:
        diferentes = []
        for rel, conteudo in saida.items():
            destino = os.path.join(a.saida, rel)
            atual = open(destino, "rb").read() if os.path.exists(destino) else None
            novo = conteudo if isinstance(conteudo, bytes) else conteudo.encode("utf-8")
            if atual != novo:
                diferentes.append(rel)
        print("Desatualizado: " + ", ".join(diferentes) if diferentes else "Tudo em dia.")
        return 1 if diferentes else 0
    escrever(saida, a.saida)
    print(f"{len(saida)} arquivos gerados em {os.path.relpath(a.saida)}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
