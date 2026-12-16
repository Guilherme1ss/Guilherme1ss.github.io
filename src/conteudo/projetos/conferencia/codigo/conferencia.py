"""Confere a nota reconstruída contra a planilha oficial, valor a valor."""
from dataclasses import dataclass

import pandas as pd

CHAVES = ["semana", "familia", "metrica"]


@dataclass
class Resultado:
    comparados: int
    diferencas: pd.DataFrame
    so_no_calculo: pd.DataFrame
    so_na_oficial: pd.DataFrame

    @property
    def ok(self) -> bool:
        return self.diferencas.empty and self.so_no_calculo.empty and self.so_na_oficial.empty


def normalizar(df: pd.DataFrame) -> pd.DataFrame:
    df = df.copy()
    df["familia"] = df["familia"].str.strip().str.upper()
    df["semana"] = pd.to_datetime(df["semana"]).dt.to_period("W-SUN")
    return df.dropna(subset=["valor"])


def conferir(calculado: pd.DataFrame, oficial: pd.DataFrame, tolerancia: float = 1e-6) -> Resultado:
    calc, ofic = normalizar(calculado), normalizar(oficial)
    m = calc.merge(ofic, on=CHAVES, how="outer", suffixes=("_calc", "_ofic"), indicator=True)

    ambos = m[m["_merge"] == "both"].copy()
    ambos["diferenca"] = (ambos["valor_calc"] - ambos["valor_ofic"]).abs()
    diferencas = ambos[ambos["diferenca"] > tolerancia].sort_values("diferenca", ascending=False)

    return Resultado(
        comparados=len(ambos),
        diferencas=diferencas[CHAVES + ["valor_calc", "valor_ofic", "diferenca"]],
        so_no_calculo=m[m["_merge"] == "left_only"][CHAVES],
        so_na_oficial=m[m["_merge"] == "right_only"][CHAVES],
    )


def relatorio(r: Resultado) -> str:
    linhas = [f"{r.comparados:,} valores comparados".replace(",", ".")]
    linhas.append(f"{len(r.diferencas)} diferenças acima da tolerância")
    if not r.diferencas.empty:
        por_metrica = r.diferencas.groupby("metrica").size().sort_values(ascending=False)
        linhas += [f"  {metrica}: {n}" for metrica, n in por_metrica.items()]
    if not r.so_no_calculo.empty or not r.so_na_oficial.empty:
        linhas.append(f"{len(r.so_no_calculo)} chaves só no cálculo, {len(r.so_na_oficial)} só na planilha")
    return "\n".join(linhas)
