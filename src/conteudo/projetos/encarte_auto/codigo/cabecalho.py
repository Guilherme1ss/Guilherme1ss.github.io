import pandas as pd
from texto import normalizar


def achar_cabecalho(planilha, obrigatorias, limite=20):
    melhor, linha, achadas = -1, None, []
    for i, registro in planilha.head(limite).iterrows():
        valores = [normalizar(str(c)) for c in registro if not pd.isna(c)]
        pontos = sum(normalizar(col) in valores for col in obrigatorias)
        if pontos > melhor:
            melhor, linha, achadas = pontos, i, valores

    if linha is None or not achadas:
        return None, ["Nenhuma linha com as colunas obrigatórias nas primeiras linhas."]

    faltam = [c for c in obrigatorias if normalizar(c) not in achadas]
    if faltam:
        return None, [f"Coluna '{c}' não encontrada na linha {linha + 1}." for c in faltam]
    return linha, []
