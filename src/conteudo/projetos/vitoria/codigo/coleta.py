import unicodedata
import requests
from bs4 import BeautifulSoup

TEMPO_LIMITE = 20


def sem_acento(texto: str) -> str:
    base = unicodedata.normalize("NFD", texto)
    return base.encode("ascii", "ignore").decode().upper().strip()


def ler_pagina(url: str) -> BeautifulSoup:
    resposta = requests.get(url, timeout=TEMPO_LIMITE)
    resposta.raise_for_status()
    return BeautifulSoup(resposta.text, "html.parser")


def linha_do_time(url: str, time: str) -> dict | None:
    tabela = ler_pagina(url).find("table")
    if tabela is None:
        return None
    alvo = sem_acento(time)
    cabecalho = [sem_acento(th.get_text()) for th in tabela.find_all("th")]
    for tr in tabela.find_all("tr"):
        celulas = [td.get_text(strip=True) for td in tr.find_all("td")]
        if celulas and any(alvo in sem_acento(c) for c in celulas):
            return dict(zip(cabecalho, celulas))
    return None
