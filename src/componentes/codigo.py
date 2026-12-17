"""Visualizador de código: destaca a sintaxe e monta as abas de arquivos."""
import html
import re

PALAVRAS = {
    "sql": r"\b(?:SELECT|FROM|WHERE|AND|OR|NOT|IN|GROUP BY|ORDER BY|CASE|WHEN|THEN|ELSE|END|AS|WITH|LEFT JOIN|USING|BETWEEN|OVER|PARTITION BY|DESC|INTERVAL|DAY)\b",
    "py": r"\b(?:def|class|return|if|elif|else|for|while|in|not|and|or|with|as|import|from|None|True|False|try|except|raise|lambda|continue|break|yield)\b",
    "dax": r"\b(?:VAR|RETURN|TRUE|IN|NOT)\b",
    "m": r"\b(?:let|in|each|if|then|else|type|null)\b",
    "js": r"\b(?:export|function|const|let|return|if|else|for|import|from|new|throw|null|true|false|typeof)\b",
}
FUNCAO = r"\b([A-Za-z_][A-Za-z0-9_.]*)(?=\s*\()"
# extensão do arquivo -> regras de destaque (.txt usa as regras de JS: comentários com //)
LINGUAGEM = {".sql": "sql", ".py": "py", ".dax": "dax", ".m": "m", ".pq": "m", ".js": "js", ".mjs": "js", ".tsx": "js", ".txt": "js"}
# rótulo ao lado do nome, para extensões que não dizem a linguagem sozinhas
ROTULO = {"m": "Power Query (M)"}
LINHAS_CURTO = 24  # acima disso o arquivo abre recolhido, com o botão "Mostrar o arquivo inteiro"


def linguagem(nome):
    for ext, lang in LINGUAGEM.items():
        if nome.endswith(ext):
            return lang
    raise ValueError(f"extensão sem destaque de sintaxe: {nome}")


def destacar(lang, fonte):
    """Devolve (número de linhas, HTML com uma <span class="ln"> por linha)."""
    fonte = fonte.strip("\n")
    doc = r'("""[\s\S]*?""")|' if lang == "py" else r"(/\*[\s\S]*?\*/)|" if lang == "js" else r"((?!))|"
    com = r"(#[^\n]*)" if lang == "py" else r"(//[^\n]*)"
    padrao = re.compile(doc + com + r"|(\"[^\"\n]*\"|'[^'\n]*')|(" + PALAVRAS[lang] + r")|" + FUNCAO + r"|(\b\d[\d_.]*\b)")
    saida, pos = [], 0
    for m in padrao.finditer(fonte):
        if not m.group(0):
            continue
        d, c, s, k, f, n = m.groups()
        saida.append(html.escape(fonte[pos:m.start()]))
        classe = "c" if (d or c) else "s" if s else "k" if k else "f" if f else "n"
        saida.append(f'<span class="{classe}">{html.escape(m.group(0))}</span>')
        pos = m.end()
    saida.append(html.escape(fonte[pos:]))
    # um comentário de várias linhas é fechado e reaberto em cada linha
    linhas, aberto = [], None
    for linha in "".join(saida).split("\n"):
        if aberto:
            linha, aberto = aberto + linha, None
        o = linha.rfind('<span class="c">')
        if o != -1 and linha.find("</span>", o) == -1:
            aberto = '<span class="c">'
            linha += "</span>"
        linhas.append(linha)
    return len(linhas), "".join(f'<span class="ln">{l}</span>\n' for l in linhas)


def visualizador(pid, arquivos):
    """arquivos: lista de (nome exibido, texto do arquivo)."""
    abas, paineis = [], []
    for i, (nome, fonte) in enumerate(arquivos):
        lang = linguagem(nome)
        n, corpo = destacar(lang, fonte)
        rotulo = f' <span class="tlang">{ROTULO[lang]}</span>' if lang in ROTULO else ""
        primeiro = i == 0
        abas.append(
            f'<button type="button" role="tab" id="ct-{pid}-{i}" aria-controls="cp-{pid}-{i}" '
            f'aria-selected="{str(primeiro).lower()}" tabindex="{0 if primeiro else -1}">{nome}{rotulo}</button>'
        )
        longo = n > LINHAS_CURTO
        paineis.append(
            f'<div class="cpane{" long" if longo else ""}" role="tabpanel" id="cp-{pid}-{i}" aria-labelledby="ct-{pid}-{i}"'
            f'{"" if primeiro else " hidden"}><pre class="code"><code>{corpo}</code></pre>'
            + (f'<button type="button" class="more" aria-expanded="false">Mostrar o arquivo inteiro, {n} linhas</button>' if longo else "")
            + "</div>"
        )
    return (
        '<div class="viewer"><div class="vbar"><div class="tabs" role="tablist" aria-label="Arquivos">'
        + "".join(abas)
        + '</div><button type="button" class="copy">Copiar</button></div>'
        + "".join(paineis)
        + "</div>"
    )
