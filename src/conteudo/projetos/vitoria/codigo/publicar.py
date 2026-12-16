import json
import logging
from pathlib import Path

log = logging.getLogger("robo")
ULTIMO = Path("ultimo_post.json")


def mudou(atual: dict) -> bool:
    if not ULTIMO.exists():
        return True
    anterior = json.loads(ULTIMO.read_text(encoding="utf-8"))
    return anterior != atual


def guardar(atual: dict) -> None:
    ULTIMO.write_text(json.dumps(atual, ensure_ascii=False, indent=2), encoding="utf-8")


def rodar(coletar, montar_texto, postar, teste: bool = False) -> str:
    dados = coletar()
    if not mudou(dados):
        log.info("Nada mudou desde o último post. Nada a publicar.")
        return "sem mudança"
    texto = montar_texto(dados)
    if teste:
        print(texto)
        return "teste"
    postar(texto)
    guardar(dados)
    log.info("Post publicado.")
    return "publicado"
