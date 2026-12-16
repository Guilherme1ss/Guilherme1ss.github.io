def indice(carros):
    """Nota do estoque: média das notas das famílias, ponderada pelo valor de cada carro."""
    valor = sum(c.valor for c in carros)
    return sum(c.valor * c.nota for c in carros) / valor if valor else None


def decompor(anterior, atual):
    """Divide a variação da nota em passos que somam exatamente o total (resíduo zero)."""
    ant = {c.chassi: c for c in anterior}
    atu = {c.chassi: c for c in atual}
    entradas = [atu[ch] for ch in atu.keys() - ant.keys()]
    saidas = set(ant.keys() - atu.keys())

    passo0 = dict(ant)
    passo1 = {**passo0, **{c.chassi: c for c in entradas}}               # 1. entram os carros novos
    passo2 = {ch: c for ch, c in passo1.items() if ch not in saidas}     # 2. saem os vendidos e as outras saídas
    passo3 = {ch: (c if ch not in ant else ant[ch]._replace(nota=atu[ch].nota))
              for ch, c in passo2.items()}                                # 3. as famílias mudam de nota
    passo4 = dict(atu)                                                    # 4. muda o valor dos carros que ficaram

    g = [indice(list(p.values())) for p in (passo0, passo1, passo2, passo3, passo4)]
    partes = {"entradas": g[1] - g[0], "saidas": g[2] - g[1],
              "nota_familias": g[3] - g[2], "valor_dos_que_ficaram": g[4] - g[3]}
    assert abs(sum(partes.values()) - (g[4] - g[0])) < 1e-9
    return partes
