#!/usr/bin/env python3
"""Gera 09 - Documentação Editável/HTML/manual.html (depois convertido em PDF por gerar_pdf.mjs)."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import manual_lib as M
import manual_p1, manual_p2, manual_p3

manual_p1.gerar()
manual_p2.gerar()
manual_p3.gerar()

# Sumário clicável com números de página reais
mapa = {}
linhas = []
parte_atual = None
nomes = {'I': 'Parte I · Fundamentos', 'II': 'Parte II · Design system', 'III': 'Parte III · Interfaces', 'IV': 'Parte IV · Experiência', 'V': 'Parte V · Implementação'}
for n, t, pg, parte in M.SUMARIO:
    if not n or n == '': continue
    mapa[n] = pg
    if parte != parte_atual:
        linhas.append(f'<span class="parte-t">{nomes.get(parte, parte)}</span>'); parte_atual = parte
    linhas.append(f'<a href="#p{pg}"><span>{n}</span>{M.esc(t)}<em>{pg:03d}</em></a>')
html = M.montar()
html = html.replace('{SUMARIO}', ''.join(linhas))
for n, pg in mapa.items():
    html = html.replace('{P' + n + '}', f'{pg:03d}')
# âncoras por página
import re
html = re.sub(r'data-pagina="(\d+)"', lambda m: f'id="p{m.group(1)}" data-pagina="{m.group(1)}"', html)
out = M.DV / '09 - Documentação Editável/HTML/manual.html'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding='utf-8')
print(len(M.PAGINAS), 'páginas ·', out)
