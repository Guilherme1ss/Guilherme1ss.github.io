"""Projeção da nota por Monte Carlo, com backtest da cobertura das faixas."""
import numpy as np
import pandas as pd

PERCENTIS = [10, 25, 50, 75, 90]


def projetar(serie: pd.Series, semanas: int = 8, n: int = 10_000,
             janela: int = 26, seed: int | None = None) -> pd.DataFrame:
    """Sorteia variações semanais do histórico recente e acumula a partir do último valor."""
    rng = np.random.default_rng(seed)
    variacoes = serie.diff().dropna().tail(janela).to_numpy()
    saltos = rng.choice(variacoes, size=(n, semanas), replace=True)
    trajetorias = np.clip(serie.iloc[-1] + saltos.cumsum(axis=1), 0, 100)
    faixas = np.percentile(trajetorias, PERCENTIS, axis=0)
    indice = pd.period_range(serie.index[-1] + 1, periods=semanas, freq=serie.index.freq)
    return pd.DataFrame(faixas.T, index=indice, columns=[f"p{p}" for p in PERCENTIS])


def chance_acima(serie: pd.Series, limite: float, **kw) -> float:
    rng = np.random.default_rng(kw.pop("seed", None))
    variacoes = serie.diff().dropna().tail(kw.get("janela", 26)).to_numpy()
    saltos = rng.choice(variacoes, size=(kw.get("n", 10_000), kw.get("semanas", 8)))
    finais = serie.iloc[-1] + saltos.sum(axis=1)
    return float((finais >= limite).mean())


def backtest(serie: pd.Series, semanas: int = 8, inicio: int = 30) -> pd.DataFrame:
    """Para cada ponto do passado, projeta e confere se o valor real caiu na faixa de 80%."""
    linhas = []
    for corte in range(inicio, len(serie) - semanas):
        proj = projetar(serie.iloc[:corte], semanas=semanas, n=4_000, seed=corte)
        real = serie.iloc[corte:corte + semanas].to_numpy()
        dentro = (real >= proj["p10"].to_numpy()) & (real <= proj["p90"].to_numpy())
        linhas.append({"corte": serie.index[corte], "cobertura_80": dentro.mean(),
                       "erro_mediana": np.abs(real - proj["p50"].to_numpy()).mean()})
    return pd.DataFrame(linhas)
