import webbrowser
import pandas as pd
import pyperclip
from tela import escolher_imagem, esperar


def processar_planilha(arquivo, pasta_saida, app=None):
    planilha = pd.read_excel(arquivo)
    total, sucessos, falhas = len(planilha), 0, []

    for i in range(total):
        if app and app.parar:
            break
        while app and app.pausado:
            esperar(0.1)

        if pd.notna(planilha.loc[i, "URL da imagem"]):
            continue

        produto = planilha.loc[i, "Nome"]
        if app:
            app.progresso(arquivo, i + 1, total)
            app.log(f"Processando linha {i + 1}/{total} - Produto: {produto}")

        webbrowser.open(f"https://www.google.com/search?tbm=isch&q={produto}")
        esperar(3)
        escolher_imagem()
        link = pyperclip.paste()

        if link.startswith("https://encrypted-tbn0"):
            falhas.append((produto, "Link de miniatura"))
            continue

        planilha.loc[i, "URL da imagem"] = link
        sucessos += 1

    planilha.to_excel(f"{pasta_saida}/{nome_do_arquivo(arquivo)}", index=False)
    salvar_resumo(arquivo, pasta_saida, total, sucessos, falhas)
