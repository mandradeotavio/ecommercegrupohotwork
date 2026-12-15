#!/usr/bin/env python3
"""Gera o Checklist de Implementação (HTML → PDF) a partir de checklist_dados.py."""
import sys, re
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import manual_lib as M
from checklist_dados import AREAS, PENDENCIAS

M.capitulo('', '')
M.pagina(f'''<div class="capa__veu" style="background:#0b1014"></div><div class="capa__conteudo" style="width:220mm">
  <div class="capa__marca"><img src="{M.url(M.ID + '/Logotipos/logo-simbolo.png')}" alt=""><span>GRUPO HOTWORK BRASIL<small>ECOSSISTEMA INDUSTRIAL</small></span></div>
  <h1>Checklist de<span>homologação</span></h1><div class="capa__sub">E-commerce Industrial · implementação definitiva</div>
  <p style="margin-top:5mm;font-size:9pt;color:#b6c2c7;max-width:170mm">Para uso conjunto do Marketing e do TI. Marque cada critério apenas depois de verificado na implementação; nada vem pré-aprovado. Referência: 00 - Manual de Direção Visual.pdf (capítulos indicados entre parênteses no manual).</p>
  <div class="capa__rod"><span><b>Versão</b>1.0</span><span><b>Data</b>02/12/2026</span><span><b>Responsáveis</b>Marketing · TI</span><span><b>Projeto</b>____________________</span><span><b>Ambiente avaliado</b>____________________</span></div></div>''', 'capa', cabecalho=False)
M.capitulo('CK', 'Checklist de implementação e homologação')
chk = '<span class="chk"></span>'
grupos, atual, cont = [], [], 0
for ar in AREAS:
    if cont + len(ar[1]) + 1 > 21 and atual: grupos.append(atual); atual, cont = [], 0
    atual.append(ar); cont += len(ar[1]) + 1
if atual: grupos.append(atual)
for i, g in enumerate(grupos):
    linhas = []
    for area, itens in g:
        linhas.append([f'<b style="font-size:7.4pt">{area}</b>', '', '', '', '', ''])
        for it in itens: linhas.append(['', it, chk, chk, chk, ''])
    M.pagina(M.corpo(M.titulo('Checklist', 'Implementação e homologação', f'({i + 1}/{len(grupos)}).') + M.tabela(['Área', 'Critério de aceite', 'Implementado', 'Em revisão', 'Aprovado', 'Observações'], linhas, 'tbl--tight', ['12%', '50%', '8%', '8%', '8%', '14%'])))
M.capitulo('PD', 'Pendências conhecidas')
meio = len(PENDENCIAS) // 2 + 1
for i, bloco in enumerate([PENDENCIAS[:meio], PENDENCIAS[meio:]]):
    M.pagina(M.corpo(M.titulo('Pendências', 'Pendências e limitações conhecidas', f'({i + 1}/2).') + M.tabela(['Item', 'Descrição', 'Classificação', 'Tratamento / responsável'], [[f'<b>{t}</b>', d, M.st(s), ''] for t, d, s in bloco], 'tbl--tight', ['18%', '50%', '16%', '16%'])))
M.pagina(M.corpo(M.titulo('Aprovação', 'Registro', 'de homologação.') + M.tabela(['Etapa', 'Responsável (Marketing)', 'Responsável (TI)', 'Data', 'Assinatura / observações'], [[e, '', '', '', ''] for e in ['Identidade visual e componentes', 'Experiência do usuário e movimento', 'Responsividade', 'Acessibilidade', 'Integração comercial (preços, estoque, pagamento, frete)', 'Aprovação final para publicação']], '', ['26%', '18%', '18%', '10%', '28%']).replace('<td></td>', '<td style="height:14mm"></td>')))
html = M.montar()
html = re.sub(r'data-pagina="(\d+)"', lambda m: f'id="p{m.group(1)}" data-pagina="{m.group(1)}"', html)
out = M.DV / '09 - Documentação Editável/HTML/checklist.html'
out.write_text(html, encoding='utf-8'); print(len(M.PAGINAS), 'páginas ·', out)
