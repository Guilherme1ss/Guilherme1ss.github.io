import hashlib
import hmac

import pandas as pd
import streamlit as st

from dados import carregar_familias, carregar_usuarios
from sinais import classificar

ITERACOES = 300_000

st.set_page_config(page_title="Mesa de avaliação", layout="wide")


def senha_confere(senha: str, sal_hex: str, hash_hex: str) -> bool:
    calculado = hashlib.pbkdf2_hmac("sha256", senha.encode(), bytes.fromhex(sal_hex), ITERACOES)
    return hmac.compare_digest(calculado.hex(), hash_hex)


def login() -> bool:
    if st.session_state.get("usuario"):
        return True
    with st.form("login"):
        usuario = st.text_input("Usuário")
        senha = st.text_input("Senha", type="password")
        if st.form_submit_button("Entrar"):
            registro = carregar_usuarios().get(usuario.lower().strip())
            if registro and senha_confere(senha, registro["sal"], registro["hash"]):
                st.session_state["usuario"] = usuario
                st.rerun()
            st.error("Usuário ou senha incorretos.")
    return False


if login():
    familias = classificar(carregar_familias())
    contagem = familias["sinal"].value_counts()
    c = st.columns(4)
    for col, sinal in zip(c, ["priorizar", "observar", "segurar", "neutro"]):
        col.metric(sinal.capitalize(), int(contagem.get(sinal, 0)))

    abas = st.tabs(["Priorizar", "Observar", "Segurar", "Todas", "Como ler"])
    for aba, sinal in zip(abas[:3], ["priorizar", "observar", "segurar"]):
        with aba:
            st.dataframe(familias[familias["sinal"] == sinal], hide_index=True, use_container_width=True)
    with abas[3]:
        st.dataframe(familias, hide_index=True, use_container_width=True)
    with abas[4]:
        st.markdown(open("como_ler.md", encoding="utf-8").read())
