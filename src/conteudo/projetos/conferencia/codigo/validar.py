def validar(dados, cfg):
    """O que não passa bloqueia o relatório: nada sai com dado velho ou conta que não fecha."""
    erros = []
    dias = (hoje() - dados.posicao).days
    if dias > cfg.frescor_max_dias:
        erros.append(f"posição com {dias} dia(s), limite {cfg.frescor_max_dias}")
    if dados.indice_atual is None or dados.indice_anterior is None:
        erros.append("índice vazio em um dos períodos")
    residuo = dados.variacao - sum(dados.partes.values())
    if abs(residuo) > cfg.residuo_max:
        erros.append(f"a decomposição não fecha: resíduo de {residuo:.4f} ponto")
    for nome, soma in (("loja", dados.soma_por_loja), ("praça", dados.soma_por_praca), ("diretor", dados.soma_por_diretor)):
        if abs(soma - dados.variacao) > 1e-9:
            erros.append(f"a soma por {nome} não bate com a variação")
    if erros:
        raise Bloqueio(erros)
