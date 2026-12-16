from io import BytesIO
import openpyxl
from openpyxl.styles import PatternFill

VERMELHO = PatternFill(start_color="FF0000", end_color="FF0000", fill_type="solid")
AMARELO = PatternFill(start_color="FFFF00", end_color="FFFF00", fill_type="solid")


def vazio(valor):
    return valor is None or str(valor).strip().lower() in ("", "nan")


def gravar_excel(df):
    saida = BytesIO()
    df.to_excel(saida, index=False, engine="openpyxl")
    livro = openpyxl.load_workbook(saida)
    aba = livro.active
    col = {c.value: c.column for c in aba[1]}

    for linha in range(2, aba.max_row + 1):
        for nome in ["Códigos dos produtos", "Preço", "Preço promocional"]:
            celula = aba.cell(row=linha, column=col[nome])
            if vazio(celula.value):
                celula.fill = VERMELHO
        if str(aba.cell(row=linha, column=col["Unidade"]).value).upper() == "QUILOGRAMA":
            aba.cell(row=linha, column=col["Unidade"]).fill = AMARELO
        if str(aba.cell(row=linha, column=col["Tipo do código"]).value).upper() == "INTERNO":
            aba.cell(row=linha, column=col["Tipo do código"]).fill = AMARELO

    final = BytesIO()
    livro.save(final)
    return final.getvalue()
