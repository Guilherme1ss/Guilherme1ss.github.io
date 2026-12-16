import pandas as pd
from cabecalho import achar_cabecalho
from codigos import tipo_do_codigo
from exportar import gravar_excel

PERFIS = {
    "GERAL": LOJAS_GERAL,
    "PREMIUM": LOJAS_PREMIUM,
    "GERAL/PREMIUM": LOJAS_GERAL + LOJAS_PREMIUM,
}


def completar_precos(df):
    for col in ["preço de:", "preço por:"]:
        for i in range(1, len(df)):
            atual, anterior = df.iloc[i], df.iloc[i - 1]
            mesma_familia = str(atual["ean"])[:7] == str(anterior["ean"])[:7]
            if pd.isna(atual[col]) and mesma_familia and not pd.isna(anterior[col]):
                df.iloc[i, df.columns.get_loc(col)] = anterior[col]
    return df


def processar(arquivo, aba, inicio, fim, obrigatorias):
    bruto = pd.read_excel(arquivo, sheet_name=aba, header=None, dtype=str)
    linha, erros = achar_cabecalho(bruto, obrigatorias)
    if erros:
        return [], erros

    df = pd.read_excel(arquivo, sheet_name=aba, header=linha, dtype={"ean": str})
    df.columns = df.columns.str.strip().str.replace(r"\s+", " ", regex=True).str.lower()
    df = completar_precos(df)
    df[["perfil de loja", "tipo ação"]] = df[["perfil de loja", "tipo ação"]].ffill()
    df = df[df["tipo ação"].str.contains("CRM", case=False, na=False)]

    arquivos = []
    for perfil, lojas in PERFIS.items():
        parte = df[df["perfil de loja"] == perfil]
        if parte.empty:
            continue
        final = montar_importacao(parte, lojas, inicio, fim)
        nome = f"promo_{perfil.replace('/', '_')}_CRM.xlsx"
        arquivos.append((nome, gravar_excel(final)))
    return arquivos, []
