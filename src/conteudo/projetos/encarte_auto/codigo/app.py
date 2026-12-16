import threading
import tkinter as tk
from tkinter import ttk, messagebox
from buscar_imagens import processar_planilha


class App:
    def __init__(self, raiz):
        self.raiz, self.arquivos = raiz, []
        self.pausado = self.parar = False
        self.iniciar = ttk.Button(raiz, text="Iniciar Busca de Imagens", command=self.rodar)
        self.pausar = ttk.Button(raiz, text="Pausar", command=self.alternar, state="disabled")
        raiz.bind("<space>", lambda _: self.alternar())

    def alternar(self):
        self.pausado = not self.pausado
        self.pausar.configure(text="Continuar" if self.pausado else "Pausar")

    def rodar(self):
        if not self.arquivos:
            messagebox.showerror("Erro", "Selecione pelo menos uma planilha")
            return
        self.iniciar.configure(state="disabled")
        self.pausar.configure(state="normal")
        threading.Thread(target=self._trabalho, daemon=True).start()

    def _trabalho(self):
        for arquivo in self.arquivos:
            processar_planilha(arquivo, self.pasta_saida.get(), app=self)
        self.iniciar.configure(state="normal")
        self.pausar.configure(state="disabled")
