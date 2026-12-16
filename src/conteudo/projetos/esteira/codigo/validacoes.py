from datetime import date, timedelta

import pandas as pd
from pypdf import PdfReader

COLUNAS_OBRIGATORIAS = {"regional", "loja", "chassi", "idade_dias", "custo"}


def validar_dados(relatorio: str, dados: pd.DataFrame) -> list[str]:
    problemas = []
    faltam = COLUNAS_OBRIGATORIAS - set(dados.columns)
    if faltam:
        problemas.append(f"colunas ausentes: {sorted(faltam)}")
        return problemas
    ontem = date.today() - timedelta(days=1)
    if dados["dt_posicao"].max().date() < ontem:
        problemas.append(f"posição desatualizada: {dados['dt_posicao'].max():%d/%m}")
    if dados["chassi"].duplicated().any():
        problemas.append(f"{dados['chassi'].duplicated().sum()} chassis repetidos")
    sem_regional = dados["regional"].isna().sum()
    if sem_regional:
        problemas.append(f"{sem_regional} carros sem regional")
    return problemas


def validar_documento(pdf, esperado: pd.DataFrame) -> list[str]:
    texto = "\n".join(p.extract_text() for p in PdfReader(pdf).pages)
    erros = []
    total = f"{len(esperado):,}".replace(",", ".")
    if total not in texto:
        erros.append(f"total de carros ({total}) não aparece no PDF")
    for loja in esperado["loja"].unique():
        if loja not in texto:
            erros.append(f"loja {loja} sem seção")
    return erros
