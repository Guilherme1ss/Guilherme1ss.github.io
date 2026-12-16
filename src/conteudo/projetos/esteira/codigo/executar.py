"""Roda um relatório semanal: consulta, valida, monta os documentos e prepara o envio."""
import argparse
import logging
import sys
from dataclasses import dataclass
from enum import IntEnum
from pathlib import Path

from consultas import consultar
from documentos import montar_pdf, montar_excel
from envio import preparar_rascunho
from validacoes import validar_dados, validar_documento

log = logging.getLogger("relatorios")


class Saida(IntEnum):
    OK = 0
    DADOS_BLOQUEADOS = 2
    DOCUMENTO_REPROVADO = 3
    FALHA_NO_ENVIO = 4


@dataclass(frozen=True)
class Regional:
    nome: str
    gestor: str
    email: str
    copia: tuple[str, ...] = ()


def executar(relatorio: str, regionais: list[Regional], pasta: Path, enviar: bool) -> Saida:
    dados = consultar(relatorio)
    problemas = validar_dados(relatorio, dados)
    if problemas:
        for p in problemas:
            log.error("dados: %s", p)
        return Saida.DADOS_BLOQUEADOS

    prontos = []
    for regional in regionais:
        parte = dados[dados["regional"] == regional.nome]
        pdf = montar_pdf(relatorio, parte, destino=pasta / f"{relatorio}_{regional.nome}.pdf")
        xlsx = montar_excel(parte, destino=pasta / f"{relatorio}_{regional.nome}.xlsx")
        erros = validar_documento(pdf, esperado=parte)
        if erros:
            log.error("%s: documento reprovado: %s", regional.nome, "; ".join(erros))
            return Saida.DOCUMENTO_REPROVADO
        prontos.append((regional, pdf, xlsx))

    if not enviar:
        log.info("%d documentos prontos, nada enviado (sem --enviar)", len(prontos))
        return Saida.OK

    falhas = []
    for regional, pdf, xlsx in prontos:
        try:
            preparar_rascunho(para=regional.email, copia=regional.copia,
                              saudacao=regional.gestor.split()[0], anexos=[pdf, xlsx])
        except OSError as erro:
            falhas.append(regional.nome)
            log.error("%s: falha no envio: %s", regional.nome, erro)
    return Saida.FALHA_NO_ENVIO if falhas else Saida.OK


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("relatorio")
    ap.add_argument("--enviar", action="store_true")
    args = ap.parse_args()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    from config import carregar_regionais, pasta_da_semana
    sys.exit(executar(args.relatorio, carregar_regionais(), pasta_da_semana(), args.enviar))
