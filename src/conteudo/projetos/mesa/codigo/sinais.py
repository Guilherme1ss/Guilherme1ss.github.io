import numpy as np
import pandas as pd

CORTES = {"nota_min": 75, "vendas_min": 10, "cobertura_max": 35, "nota_risco": 50}


def classificar(familias: pd.DataFrame, cortes: dict = CORTES) -> pd.DataFrame:
    f = familias.copy()
    boa = f["nota"] >= cortes["nota_min"]
    vende = f["vendas_90d"] >= cortes["vendas_min"]
    curta = f["dias_de_cobertura"] <= cortes["cobertura_max"]

    f["sinal"] = np.select(
        [boa & vende & curta, boa & ~curta, (f["nota"] < cortes["nota_risco"]) & (f["estoque"] > 0)],
        ["priorizar", "observar", "segurar"],
        default="neutro",
    )
    f["motivo"] = np.select(
        [f["sinal"] == "priorizar", f["sinal"] == "observar", f["sinal"] == "segurar"],
        [
            "nota alta, vende bem e estoque curto",
            "nota alta, mas já há estoque para mais de " + str(cortes["cobertura_max"]) + " dias",
            "nota baixa com carros parados",
        ],
        default="",
    )
    ordem = {"priorizar": 0, "observar": 1, "segurar": 2, "neutro": 3}
    return f.sort_values(["sinal", "nota"], key=lambda c: c.map(ordem) if c.name == "sinal" else -c)
