"""Funções pequenas usadas por todos os componentes."""
import html
import json
import os

SRC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def caminho(*partes):
    """Caminho absoluto de um arquivo dentro de src/."""
    return os.path.join(SRC, *partes)


def ler(*partes):
    """Lê um arquivo de texto de src/ sem mexer nas quebras de linha."""
    with open(caminho(*partes), encoding="utf-8", newline="") as f:
        return f.read()


def ler_json(*partes):
    return json.loads(ler(*partes))


def esc(texto):
    """Escapa texto puro para HTML (sem aspas, como no site original)."""
    return html.escape(texto, quote=False)


def lista(itens, classe=None, rotulo=None):
    """<ul> com um <li> por item. Os itens já vêm em HTML."""
    attrs = ""
    if classe:
        attrs += f' class="{classe}"'
    if rotulo:
        attrs += f' aria-label="{rotulo}"'
    return f"<ul{attrs}>" + "".join(f"<li>{i}</li>" for i in itens) + "</ul>"
