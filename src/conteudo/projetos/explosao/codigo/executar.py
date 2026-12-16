def executar(plataforma, plano, loja, avisar):
    passos = 3 + len(plano["itens"])
    avisar(0, passos, f"Criando o evento {plano['evento']}...")
    evento = plataforma.criar_evento(plano["evento"], loja)

    avisar(1, passos, f"Criando o time {plano['time']}...")
    time = plataforma.criar_time(plano["time"], evento)

    for i, item in enumerate(plano["itens"], start=2):
        if item["status"] == "novo":
            usuario = plataforma.criar_usuario(item["email"], item["nome"], loja)
            plataforma.adicionar_ao_time(time, usuario)
        elif item["status"] == "sem_loja":
            plataforma.vincular_loja(item["id"], loja)
            plataforma.adicionar_ao_time(time, item["id"])
        elif item["status"] == "pronto":
            plataforma.adicionar_ao_time(time, item["id"])
        avisar(i, passos, f"{item['email']}: {item['status']}")

    avisar(passos - 1, passos, "Conferindo eventos duplicados...")
    plataforma.corrigir_duplicados(evento)
    avisar(passos, passos, "Pronto.")
