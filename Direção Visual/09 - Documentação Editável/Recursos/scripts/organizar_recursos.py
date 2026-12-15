#!/usr/bin/env python3
"""Copia os recursos visuais do e-commerce para a pasta Direção Visual.

Não move nem altera nenhum arquivo do projeto: apenas copia.
Uso (na raiz do projeto):  python3 "Direção Visual/09 - Documentação Editável/Recursos/scripts/organizar_recursos.py"
"""
import json, shutil, os, csv
from pathlib import Path
from PIL import Image

PROJ = Path(__file__).resolve().parents[4]
DV = PROJ / 'Direção Visual'
A = PROJ / 'assets'
cat = json.loads((A / 'data' / 'produtos.json').read_text(encoding='utf-8'))

PASTA_CAT = {'eletrica': 'Elétrica', 'suprimentos-gerais': 'Suprimentos Gerais', 'instrumentacao-controle': 'Instrumentação e Controle'}
inventario = []  # linhas do Inventário de Recursos

def dims(p):
    try:
        with Image.open(p) as im: return f'{im.width}×{im.height}'
    except Exception: return ''

def copiar(orig, dest, categoria, interface, finalidade, origem='Projeto (protótipo)', licenca='', obs=''):
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(orig, dest)
    inventario.append({
        'Nome do recurso': dest.name, 'Categoria': categoria,
        'Caminho original': str(Path(orig).relative_to(PROJ)) if str(orig).startswith(str(PROJ)) else str(orig),
        'Caminho na Direção Visual': str(dest.relative_to(DV)), 'Formato': dest.suffix.lstrip('.').upper(),
        'Dimensões': dims(dest), 'Interface': interface, 'Finalidade': finalidade, 'Origem': origem, 'Licença': licenca, 'Observações': obs,
    })

MARCA = 'Grupo Hotwork Brasil — uso restrito à marca'

# ---- Logotipos -----------------------------------------------------------
L = DV / '01 - Identidade Visual' / 'Logotipos'
copiar(A / 'images/brand/logo-simbolo.webp', L / 'logo-simbolo.webp', 'Logotipo', 'Header (todas as páginas); favicon', 'Símbolo da marca no header (64 px desktop, 54 px celular) e ícone da aba', 'Site institucional grupohotwork.vercel.app', MARCA, 'Original com transparência (RGBA)')
copiar(A / 'images/brand/logo-completo.png', L / 'logo-completo.png', 'Logotipo', 'Footer (todas as páginas)', 'Logotipo completo vertical no footer (178 px de largura)', 'Site institucional grupohotwork.vercel.app', MARCA, 'Original com transparência (RGBA)')
with Image.open(A / 'images/brand/logo-simbolo.webp') as im:
    im.save(L / 'logo-simbolo.png')  # conveniência: mesmo arquivo em PNG, transparência preservada
inventario.append({'Nome do recurso': 'logo-simbolo.png', 'Categoria': 'Logotipo', 'Caminho original': 'assets/images/brand/logo-simbolo.webp', 'Caminho na Direção Visual': str((L / 'logo-simbolo.png').relative_to(DV)), 'Formato': 'PNG', 'Dimensões': dims(L / 'logo-simbolo.png'), 'Interface': 'Header', 'Finalidade': 'Cópia em PNG do símbolo, para ferramentas que não leem WebP', 'Origem': 'Convertido sem perdas do WebP original', 'Licença': MARCA, 'Observações': 'Não há versão vetorial (SVG) do logotipo no projeto'})

# ---- Hero / institucionais -------------------------------------------------
copiar(A / 'images/institucional/hotwork-plant.jpg', DV / '02 - Imagens/Hero/hotwork-plant.jpg', 'Imagem institucional', 'Página Produtos — hero', 'Fotografia de fundo do hero (object-fit: cover; object-position: 74% 40%) sob o overlay --hw-grad-hero-overlay', 'Site institucional grupohotwork.vercel.app', MARCA)

# ---- Categorias ------------------------------------------------------------
for c in cat['categorias']:
    thumb = PROJ / c['imagem']; full = thumb.with_name(thumb.name.replace('-600', ''))
    for src in (full, thumb):
        copiar(src, DV / '02 - Imagens/Categorias' / f"categoria-{c['slug']}-{src.name}", 'Imagem de categoria', 'Página Produtos — escolha de nichos',
               f"Fotografia do card do nicho {c['nome']} (fundo do card {c['imagemFundo']}); máscara radial aplicada por CSS", 'Catálogo hotworkbrasil.com.br', MARCA,
               'Versão 600 px é a usada no card; a maior é a referência' if '-600' in src.name else 'Versão 1080 px (referência)')

# ---- Produtos --------------------------------------------------------------
originais = A / 'images/produtos/_originais'
fundos = []
for p in cat['produtos']:
    pasta = DV / '02 - Imagens/Produtos' / PASTA_CAT[p['categoria']['slug']] / f"{p['codigo']}-{p['slug']}"
    for i, im in enumerate(p['imagens'], 1):
        for k in ('src', 'thumb'):
            src = PROJ / im[k]
            copiar(src, pasta / src.name, 'Fotografia de produto', 'Cards, página de produto, carrinho, checkout',
                   ('Fotografia ampliada (galeria e lightbox)' if k == 'src' else 'Miniatura 600 px (cards, carrinho, resumo)') + f" — {p['nome']}",
                   im.get('origem', 'Catálogo hotworkbrasil.com.br'), MARCA, f"Superfície de fundo {im['fundo']}")
        nome_orig = Path(im.get('origem', '')).name
        o = originais / nome_orig
        if nome_orig and o.exists():
            copiar(o, pasta / f'original-{nome_orig}', 'Fotografia de produto (original)', 'Fonte das versões WebP', f"Arquivo original baixado do catálogo antigo — {p['nome']}", im.get('origem', ''), MARCA, 'Resolução e formato originais preservados')
        fundos.append((p['codigo'], p['categoria']['nome'], p['nome'], i, im['fundo']))

# ---- Fontes ----------------------------------------------------------------
T = DV / '01 - Identidade Visual/Tipografia/Arquivos de Fonte'
OFL = 'SIL Open Font License 1.1 (redistribuição permitida)'
for f in sorted((A / 'fonts').glob('*.woff2')):
    fam = 'Manrope' if 'manrope' in f.name else 'DM Mono'
    copiar(f, T / f.name, 'Fonte', 'Todas as páginas', f'{fam} — subconjunto ' + ('latin-ext' if 'ext' in f.name else 'latin'), 'Google Fonts (mesmos arquivos do site institucional)', OFL)

# ---- Referências institucionais -------------------------------------------
for f in sorted((PROJ / 'docs/capturas/referencia-site-novo').glob('*')):
    copiar(f, DV / '01 - Identidade Visual/Referências Institucionais' / f.name, 'Referência', 'Site institucional (referência)', 'Captura do site institucional usada como referência de direção visual', 'https://grupohotwork.vercel.app/ (capturado durante o desenvolvimento)', MARCA)

# ---- Saídas auxiliares -----------------------------------------------------
dados = DV / '09 - Documentação Editável/Recursos/dados'
dados.mkdir(parents=True, exist_ok=True)
(dados / 'fundos-fotografias.json').write_text(json.dumps(fundos, ensure_ascii=False, indent=1), encoding='utf-8')
(dados / 'inventario-copias.json').write_text(json.dumps(inventario, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(inventario), 'recursos copiados')
