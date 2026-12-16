def separar(codigos):
    texto = str(codigos or "").replace("/", ";")
    return [c.strip() for c in texto.split(";") if c.strip()]


def tipo_do_codigo(codigos):
    lista = separar(codigos)
    if lista and len(lista[0]) < 10:
        return "Interno", "Quilograma"
    return "EAN", "Unidade"
