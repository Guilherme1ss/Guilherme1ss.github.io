from datetime import datetime
from texto import normalizar


def nome_do_evento(base):
    return f"{base.strip()} {datetime.now():%d%m%Y}"


def nome_do_time(evento, existentes, desejado=None):
    base = (desejado or "").strip() or f"{evento} Time"
    usados = {normalizar(t) for t in existentes}
    if normalizar(base) not in usados:
        return base
    n = 1
    while normalizar(f"{base} {n}") in usados:
        n += 1
    return f"{base} {n}"


def analisar(plataforma, base, loja, emails):
    por_login = {normalizar(u["login"]): u for u in plataforma.usuarios()}
    plano = []
    for email in filter(None, (e.strip() for e in emails)):
        usuario = por_login.get(normalizar(email))
        if usuario is None:
            plano.append({"status": "novo", "email": email, "nome": nome_pelo_email(email)})
            continue
        detalhe = plataforma.detalhe(usuario["id"])
        if not detalhe["ativo"]:
            plano.append({"status": "inativo", "email": email, "motivo": "usuário inativo"})
        elif loja not in detalhe["lojas"]:
            plano.append({"status": "sem_loja", "email": email, "id": usuario["id"]})
        else:
            plano.append({"status": "pronto", "email": email, "id": usuario["id"]})
    evento = nome_do_evento(base)
    return {"evento": evento, "time": nome_do_time(evento, plataforma.times()), "itens": plano}
