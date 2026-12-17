"""Ícones SVG usados em mais de um lugar."""


def bandeira():
    """Bandeira quadriculada do fim de cada projeto."""
    quadros = []
    for linha, y in enumerate((4, 7, 10)):
        for col, x in enumerate((6.0, 9.5, 13.0, 16.5)):
            escuro = (linha + col) % 2 == 0
            quadros.append(f'<rect x="{x}" y="{y}" width="3.5" height="3"' + (' class="fk"' if escuro else "") + "/>")
    return '<svg class="flg" viewBox="0 0 24 24" aria-hidden="true"><path class="flp" d="M5 21V3"/>' + "".join(quadros) + "</svg>"


SETA_ESQ = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'
SETA_DIR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'
PLANILHA = (
    '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" '
    'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2"/>'
    '<path d="M3 9h18M3 14h18M9 4v16"/></svg>'
)

# Link externo nos cartões da página Contato: quadrado aberto com seta saindo
LINK_FORA = (
    '<svg class="cx" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" '
    'stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'
    '<path d="M12 4H7a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-5"/><path d="M11 13 20 4M14 4h6v6"/></svg>'
)

# Ícones de contato do rodapé (16 px, traço)
_CONTATO = {
    "email": '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
    "whatsapp": '<path d="M20 11.5a8 8 0 0 1-11.6 7.1L4 20l1.4-4.2A8 8 0 1 1 20 11.5Z"/>',
    "linkedin": '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
    "github": '<path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
    "planilha": '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 9h18M3 14h18M9 4v16"/>',
}


def icone_rodape(nome):
    return (
        '<svg class="fic" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" '
        f'stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">{_CONTATO[nome]}</svg>'
    )
