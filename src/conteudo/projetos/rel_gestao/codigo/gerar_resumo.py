"""Gera o resumo semanal em uma página HTML única, sem servidor."""
from pathlib import Path

import pandas as pd
from jinja2 import Environment, FileSystemLoader, select_autoescape

PASTA = Path(__file__).parent
env = Environment(loader=FileSystemLoader(PASTA / "modelos"), autoescape=select_autoescape())


def variacao(atual: float, anterior: float) -> dict:
    if not anterior:
        return {"texto": "sem base", "classe": "neutro"}
    delta = atual - anterior
    return {"texto": f"{delta:+,.0f}".replace(",", "."), "classe": "sobe" if delta > 0 else "desce"}


def cartoes(semana: pd.Period, vendas: pd.DataFrame, estoque: pd.DataFrame) -> list[dict]:
    atual, anterior = semana, semana - 1
    v = vendas.groupby("semana").agg(vendas=("chassi", "count"), margem=("margem", "mean"))
    e = estoque.groupby("semana").agg(carros=("chassi", "count"),
                                     parados=("dias", lambda d: (d > 60).sum()))
    return [
        {"titulo": "Vendas", "valor": int(v.at[atual, "vendas"]),
         **variacao(v.at[atual, "vendas"], v.at[anterior, "vendas"])},
        {"titulo": "Margem média", "valor": f"{v.at[atual, 'margem']:.1%}",
         **variacao(v.at[atual, "margem"] * 100, v.at[anterior, "margem"] * 100)},
        {"titulo": "Estoque", "valor": int(e.at[atual, "carros"]),
         **variacao(e.at[atual, "carros"], e.at[anterior, "carros"])},
        {"titulo": "Parados há 60+ dias", "valor": int(e.at[atual, "parados"]),
         **variacao(e.at[atual, "parados"], e.at[anterior, "parados"])},
    ]


def gerar(vendas_csv: Path, estoque_csv: Path, saida: Path) -> Path:
    vendas = pd.read_csv(vendas_csv, parse_dates=["data"])
    estoque = pd.read_csv(estoque_csv, parse_dates=["dt_posicao"])
    vendas["semana"] = vendas["data"].dt.to_period("W-SUN")
    estoque["semana"] = estoque["dt_posicao"].dt.to_period("W-SUN")
    semana = vendas["semana"].max()
    html = env.get_template("resumo.html").render(
        semana=semana, cartoes=cartoes(semana, vendas, estoque),
        serie=vendas.groupby("semana").size().tail(12).to_dict(),
    )
    saida.write_text(html, encoding="utf-8")
    return saida
