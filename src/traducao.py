"""Confere se todo texto em português do index tem tradução no i18n/en.json.

Usado por `python3 src/build.py --traducao`. Segue as mesmas regras do scripts/i18n.js:
lê os nós de texto e os atributos aria-label, title, alt e placeholder, pula script, style,
pre, code, svg e os blocos .demo, .pbhost, .nmx, #cs-b e [data-noi18n], e aceita os padrões
fixos do i18n.js (como "Projeto 3 de 14"). Nomes de arquivo (como app.py) e os textos
listados em i18n/iguais.txt (nomes de ferramentas, marcas, contatos) ficam iguais em inglês.
"""
import re
from html.parser import HTMLParser

from componentes.base import ler

PULAR_TAGS = {"script", "style", "pre", "code", "textarea", "iframe", "template", "svg"}
PULAR_CLASSES = {"demo", "pbhost", "nmx"}
ATRIBUTOS = ("aria-label", "title", "alt", "placeholder")
VAZIAS = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


def _padroes():
    """Os regex da lista R do i18n.js, convertidos para Python."""
    js = ler("scripts", "i18n.js")
    return [re.compile(m.replace("\\/", "/")) for m in re.findall(r"\[\s*/(\^.*?\$)/,", js)]


def _iguais():
    linhas = ler("i18n", "iguais.txt").splitlines()
    return {l.strip() for l in linhas if l.strip() and not l.startswith("#")}


ARQUIVO = re.compile(r"^[\w.-]+\.\w{1,4}$")


def _tem_portugues(texto):
    return bool(re.search(r"[A-Za-zÀ-ú]{2,}", texto))


class _Leitor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.pilha = []  # True quando o elemento (ou um pai) deve ser pulado
        self.textos = []

    def _pulando(self):
        return bool(self.pilha) and self.pilha[-1]

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        classes = set((a.get("class") or "").split())
        pular = (
            self._pulando()
            or tag in PULAR_TAGS
            or bool(classes & PULAR_CLASSES)
            or a.get("id") == "cs-b"
            or "data-noi18n" in a
        )
        if not pular:
            for nome in ATRIBUTOS:
                if a.get(nome):
                    self.textos.append(a[nome])
        if tag not in VAZIAS:
            self.pilha.append(pular)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VAZIAS and self.pilha:
            self.pilha.pop()

    def handle_endtag(self, tag):
        if tag not in VAZIAS and self.pilha:
            self.pilha.pop()

    def handle_data(self, data):
        if not self._pulando() and data.strip():
            self.textos.append(data)


def faltando(html, dicionario):
    """Lista, sem repetir, os textos que o inglês deixaria em português."""
    leitor = _Leitor()
    leitor.feed(html)
    padroes, iguais = _padroes(), _iguais()
    falta = []
    for texto in leitor.textos:
        t = texto.strip()
        if not _tem_portugues(t) or t in dicionario or t in iguais or ARQUIVO.match(t) or any(p.match(t) for p in padroes):
            continue
        if t not in falta:
            falta.append(t)
    return falta
