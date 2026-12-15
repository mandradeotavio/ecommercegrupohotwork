#!/usr/bin/env python3
"""Gera os documentos de apoio da Direção Visual: inventários (CSV/MD), pendências, mapeamento CSS,
medidas, tipografia, aplicações das cores e a prancha de fundos das fotografias."""
import csv, json, os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import sys
sys.path.insert(0, str(Path(__file__).parent))
from checklist_dados import AREAS, PENDENCIAS

DV = Path(__file__).resolve().parents[3]
PROJ = DV.parent
D = DV / '09 - Documentação Editável/Recursos/dados'
ld = lambda n: json.loads((D / n).read_text(encoding='utf-8'))
PAL = ld('paleta.json'); E14 = ld('estilos-computados-1440.json'); E375 = ld('estilos-computados-375.json'); ICO = ld('icones.json')
STATUS = {'ok': 'Implementado no protótipo', 'dir': 'Diretriz de design aprovada', 'pend': 'Pendente de implementação', 'int': 'Dependente de integração', 'val': 'Necessita validação'}

# ------------------------------------------------------------ Prancha de fundos das fotografias
fundos = ld('fundos-fotografias.json')
fonte = '/usr/share/fonts/google-noto/NotoSans-Regular.ttf'
if not os.path.exists(fonte):
    import subprocess; fonte = subprocess.run(['fc-match', '-f', '%{file}', 'sans-serif'], capture_output=True, text=True).stdout
f1 = ImageFont.truetype(fonte, 22); f2 = ImageFont.truetype(fonte, 17)
cols = 6; cw, ch = 400, 170; linhas = (len(fundos) + cols - 1) // cols
img = Image.new('RGB', (cols * cw + 60, linhas * ch + 140), '#ffffff'); dr = ImageDraw.Draw(img)
dr.text((30, 30), 'Fundos das fotografias de produto (cor média das bordas, aplicada como --fundo)', fill='#17252d', font=f1)
dr.text((30, 64), 'Fonte: assets/data/produtos.json → produtos[].imagens[].fundo', fill='#52646b', font=f2)
for i, (cod, cat, nome, n, cor) in enumerate(fundos):
    x = 30 + (i % cols) * cw; y = 110 + (i // cols) * ch
    dr.rectangle([x, y, x + cw - 20, y + 90], fill=cor, outline='#d5dbdd')
    dr.text((x, y + 98), f'{cor.upper()} · ID {cod} · foto {n}', fill='#17252d', font=f2)
    dr.text((x, y + 122), (nome[:40] + '…') if len(nome) > 40 else nome, fill='#52646b', font=f2)
(DV / '02 - Imagens/Fundos').mkdir(parents=True, exist_ok=True)
img.save(DV / '02 - Imagens/Fundos/fundos-das-fotografias.png')
with open(DV / '02 - Imagens/Fundos/fundos-das-fotografias.csv', 'w', newline='', encoding='utf-8') as fh:
    w = csv.writer(fh); w.writerow(['codigo', 'categoria', 'produto', 'foto', 'cor_de_fundo']); w.writerows(fundos)

# ------------------------------------------------------------ Inventário de Recursos (CSV)
base = {r['Caminho na Direção Visual']: r for r in ld('inventario-copias.json')}
def classificar(rel):
    p = rel.split('/')[0]
    m = {'01 - Identidade Visual': 'Identidade visual', '02 - Imagens': 'Imagem', '03 - Elementos Gráficos': 'Elemento gráfico', '04 - Layouts das Interfaces': 'Captura de layout',
         '05 - Biblioteca de Componentes': 'Captura de componente', '06 - Experiência do Usuário': 'Experiência do usuário', '07 - Especificações Visuais': 'Especificação', '08 - Implementação e Homologação': 'Homologação', '09 - Documentação Editável': 'Documentação editável'}
    return m.get(p, 'Documento')
def dims(f):
    try:
        with Image.open(f) as im: return f'{im.width}×{im.height}'
    except Exception: return ''
linhas = []
for f in sorted(DV.rglob('*')):
    if f.is_dir(): continue
    rel = str(f.relative_to(DV))
    if rel.startswith('09 - Documentação Editável/Recursos/imagens-manual') or rel.startswith('09 - Documentação Editável/Recursos/scripts/__pycache__'): continue
    if rel in base:
        linhas.append(base[rel]); continue
    partes = rel.split('/')
    interface = ''
    if partes[0] in ('04 - Layouts das Interfaces', '05 - Biblioteca de Componentes'): interface = partes[1] if len(partes) > 2 else ''
    fin = {'.png': 'Imagem gerada para a documentação', '.svg': 'Vetor', '.mp4': 'Vídeo da interação real', '.webm': 'Vídeo da interação real (original do navegador)', '.gif': 'Animação da interação real', '.json': 'Dados', '.css': 'Folha de estilos', '.md': 'Documento', '.csv': 'Tabela', '.pdf': 'Documento PDF', '.html': 'Fonte editável', '.py': 'Script', '.mjs': 'Script', '.txt': 'Texto'}.get(f.suffix.lower(), '')
    origem = 'Capturado do protótipo em Chromium (Playwright), 02/12/2026' if partes[0] in ('04 - Layouts das Interfaces', '05 - Biblioteca de Componentes', '06 - Experiência do Usuário') and f.suffix in ('.png', '.mp4', '.webm', '.gif') else 'Gerado a partir do código do protótipo'
    linhas.append({'Nome do recurso': f.name, 'Categoria': classificar(rel), 'Caminho original': '', 'Caminho na Direção Visual': rel, 'Formato': f.suffix.lstrip('.').upper(), 'Dimensões': dims(f) if f.suffix.lower() in ('.png', '.jpg', '.webp', '.gif') else '',
                   'Interface': interface, 'Finalidade': fin, 'Origem': origem, 'Licença': 'Grupo Hotwork Brasil (uso interno)' if f.suffix != '.txt' else 'SIL OFL 1.1', 'Observações': ''})
externos = [
    {'Nome do recurso': 'Manrope', 'Categoria': 'Recurso externo (fonte)', 'Caminho original': 'assets/fonts/manrope-*.woff2', 'Caminho na Direção Visual': '01 - Identidade Visual/Tipografia/Arquivos de Fonte', 'Formato': 'WOFF2', 'Dimensões': '', 'Interface': 'Todas', 'Finalidade': 'Texto e interface', 'Origem': 'https://fonts.google.com/specimen/Manrope', 'Licença': 'SIL OFL 1.1', 'Observações': 'Copiada (redistribuição permitida); licença incluída'},
    {'Nome do recurso': 'DM Mono', 'Categoria': 'Recurso externo (fonte)', 'Caminho original': 'assets/fonts/dm-mono-*.woff2', 'Caminho na Direção Visual': '01 - Identidade Visual/Tipografia/Arquivos de Fonte', 'Formato': 'WOFF2', 'Dimensões': '', 'Interface': 'Todas', 'Finalidade': 'Rótulos, códigos, dados', 'Origem': 'https://fonts.google.com/specimen/DM+Mono', 'Licença': 'SIL OFL 1.1', 'Observações': 'Copiada; licença incluída'},
    {'Nome do recurso': 'Barlow Condensed', 'Categoria': 'Recurso externo (fonte)', 'Caminho original': '— (declarada em --hw-font-display, não carregada)', 'Caminho na Direção Visual': '—', 'Formato': '', 'Dimensões': '', 'Interface': 'Títulos', 'Finalidade': 'Fonte de display declarada', 'Origem': 'https://fonts.google.com/specimen/Barlow+Condensed', 'Licença': 'SIL OFL 1.1', 'Observações': 'NÃO COPIADA: o projeto (e o site institucional) não a carregam; decisão pendente'},
    {'Nome do recurso': 'Impact', 'Categoria': 'Recurso externo (fonte do sistema)', 'Caminho original': '— (fallback de --hw-font-display)', 'Caminho na Direção Visual': '—', 'Formato': '', 'Dimensões': '', 'Interface': 'Títulos', 'Finalidade': 'Fallback dos títulos em Windows/macOS', 'Origem': 'Sistema operacional', 'Licença': 'Proprietária (Microsoft/Monotype)', 'Observações': 'NÃO COPIADA: não redistribuível'},
    {'Nome do recurso': 'Logotipo vetorial (SVG)', 'Categoria': 'Recurso externo', 'Caminho original': '—', 'Caminho na Direção Visual': '—', 'Formato': 'SVG', 'Dimensões': '', 'Interface': 'Header, footer', 'Finalidade': 'Versão vetorial da marca', 'Origem': 'Marketing / site institucional', 'Licença': 'Grupo Hotwork Brasil', 'Observações': 'Não existe no projeto; solicitar ao Marketing'},
]
campos = ['Nome do recurso', 'Categoria', 'Caminho original', 'Caminho na Direção Visual', 'Formato', 'Dimensões', 'Interface', 'Finalidade', 'Origem', 'Licença', 'Observações']
H = DV / '08 - Implementação e Homologação'
with open(H / 'Inventário de Recursos.csv', 'w', newline='', encoding='utf-8-sig') as fh:
    w = csv.DictWriter(fh, fieldnames=campos, delimiter=';'); w.writeheader(); w.writerows(linhas + externos)

# ------------------------------------------------------------ Inventário de Componentes (MD)
COMP = [
    ('Header (demonstrativo)', 'Navegação institucional, acesso ao carrinho', 'Todas', 'gerado por global.js', 'global.css', 'global.js', '.hw-header, .hw-header.is-scrolled, .hw-nav, .hw-nav > a.is-active, .hw-nav-contact, .hw-cart-btn, .hw-cart-count, .hw-menu', '--hw-header-h, --hw-bg-header, --hw-red, --hw-line-strong', 'transparente · sólido (rolagem) · menu aberto · contador vazio/preenchido · bump', 'abre mini carrinho; menu ≤ 1100', 'Header/'),
    ('Hero', 'Abertura editorial', 'Produtos', 'index.html', 'ecommerce.css', '—', '.pr-hero, .pr-hero__media, .pr-hero__copy, .pr-hero__foot, .pr-hero__cue', '--hw-fs-mega, --hw-grad-hero-overlay, --hw-red', 'chamada em hover', '"Ver catálogo" rola até #catalogo (HW.rolarPara)', 'Hero/ · 02 - Imagens/Hero'),
    ('Card de nicho', 'Entrada por categoria (filtro + âncora)', 'Produtos', 'montado por catalogo.js', 'ecommerce.css, movimento.css', 'catalogo.js', '.cat-nav, .cat-nav__grid, .cat-card, .cat-card--lg, .cat-card__n, .cat-card__title, .cat-card__count', '--fundo, --hw-paper-2, --hw-red, --hw-dur-drawer, --hw-dur-image', 'normal · hover · selecionado (aria-pressed) · recuado · foco', 'definirCategoria(slug, {rolar: "sempre"})', 'Escolha de Nichos/ · 02 - Imagens/Categorias'),
    ('Botão "Todos os Produtos"', 'Alternativa às categorias', 'Produtos', 'catalogo.js', 'ecommerce.css', 'catalogo.js', '.cat-nav__all button', '--hw-bg-header, --hw-brand-primary, --hw-red', 'ativo · inativo · hover · foco', 'remove a categoria e rola até o marketplace', 'Escolha de Nichos/'),
    ('Barra de ferramentas', 'Busca, filtros, ordenação, vista, carrinho', 'Produtos', 'index.html', 'ecommerce.css', 'catalogo.js', '.mk-bar, .mk-bar__main, .search, .mk-btn, .mk-sort, .view-toggle, .mk-cart, .mk-bar__sub', '--hw-surface-raised, --hw-z-sticky', 'busca vazia/preenchida/foco · contadores', 'fixa no desktop; estática ≤ 900', 'Busca e Filtros/'),
    ('Abas de categoria', 'Troca de categoria dentro da vitrine', 'Produtos', 'catalogo.js', 'ecommerce.css', 'catalogo.js', '.cat-tabs, .f-cat', '--cat-eletrica, --cat-suprimentos, --cat-instrumentacao', 'normal · hover · ativa', 'rola só se necessário', 'Busca e Filtros/'),
    ('Painel de filtros', 'Facetas contextuais', 'Produtos', 'index.html (#filtros) + catalogo.js', 'ecommerce.css, componentes.css', 'catalogo.js, filtros.js, global.js (HW.painel)', '.filters, .filters__head, .f-group, .hw-check, .filters__foot', '--hw-dur-drawer, --hw-ease-out', 'aberto · grupo aberto · opção marcada · sem resultados na opção', 'foco preso, Esc fecha', 'Busca e Filtros/'),
    ('Etiquetas de filtro', 'Mostrar e remover filtros ativos', 'Produtos', 'catalogo.js', 'componentes.css, ecommerce.css', 'catalogo.js', '.active-filters, .hw-chip, .clear-all', '—', 'entrada (hw-chip-in)', 'remove filtro; "Limpar filtros"', 'Botões/'),
    ('Card de produto', 'Unidade de venda', 'Produtos, Produto (relacionados)', 'global.js (HW.cardProduto)', 'ecommerce.css, movimento.css', 'global.js, carrinho.js', '.p-card, .p-card__media, .p-card__incart, .p-card__meta, .p-card__cat, .hw-tag--code, .p-card__name, .p-card__specs, .p-card__buy, .p-card__price, .p-card__add, .p-card__more', '--fundo, --hw-surface-raised, --hw-lift, --hw-dur-enter, --hw-stagger', 'normal · hover · foco · pressionado · adicionado · no carrinho · lista · celular', 'adicionar sem abrir o carrinho; entrada sequencial; FLIP', 'Cards de Produtos/'),
    ('Preço', 'Valor comercial (demonstrativo)', 'Várias', 'global.js (HW.precoHTML)', 'ecommerce.css', 'global.js (HW.moeda)', '.p-card__price, .hw-price, .pd-price, .hw-price-note', '--hw-red-bright', '—', 'formatação pt-BR', '03 - Elementos Gráficos/Outros Elementos'),
    ('Galeria e lightbox', 'Fotografias do produto', 'Produto', 'produto.js', 'ecommerce.css, componentes.css', 'produto.js', '.pd-stage, .pd-gallery__main, .pd-gallery__thumbs, .pd-gallery__zoom, .pd-gallery__count, .hw-lightbox', '--fundo, --hw-dur-image', 'hover · troca · ampliado', 'setas, Esc, foco devolvido', 'Galeria de Produtos/'),
    ('Opções do produto', 'Escolha de modelo/variação', 'Produto', 'produto.js', 'ecommerce.css', 'produto.js', '.pd-options, .pd-option', '—', 'normal · hover · selecionada · foco', 'grava a configuração no item', 'Galeria de Produtos/'),
    ('Seletor de quantidade', 'Quantidade', 'Produto, mini carrinho, carrinho', 'carrinho.js, produto.js', 'componentes.css', 'carrinho.js', '.hw-qty', '--hw-control-h', 'mínimo desabilitado · hover · pressionado', 'atualiza totais na hora', 'Botões/'),
    ('Abas da ficha técnica', 'Divulgação progressiva', 'Produto', 'produto.js', 'componentes.css, ecommerce.css', 'produto.js', '.hw-tabs, .hw-tabs__tab, .hw-tabs__panel, .hw-spec-table, .pd-tech', '—', 'aba ativa', 'teclado: setas, Home, End', 'Galeria de Produtos/'),
    ('Mini carrinho', 'Revisão rápida', 'Todas', 'carrinho.js', 'componentes.css, ecommerce.css, movimento.css', 'carrinho.js, global.js (HW.painel, HW.colapsar)', '.hw-drawer, .hw-drawer__head, .hw-mini-item, .hw-drawer__foot, .hw-drawer__total, .hw-overlay', '--hw-shadow-drawer, --hw-dur-drawer', 'vazio · preenchido · removendo', 'nunca abre sozinho; foco preso', 'Carrinho/'),
    ('Item do carrinho', 'Linha do pedido', 'Carrinho', 'carrinho.js', 'ecommerce.css', 'carrinho.js', '.cart-item, .cart-item__media, __name, __config, __unit, __controls, __sub, __obs', '—', 'observação aberta · removendo', 'quantidade e remoção no lugar', 'Carrinho/'),
    ('Resumo do pedido', 'Totais e ação final', 'Carrinho, checkout, confirmação', 'carrinho.js, cotacao.js', 'ecommerce.css', 'carrinho.js, cotacao.js', '.summary, .summary__lines, .summary__total, .summary__list', '--hw-paper-2, --hw-ink', 'fixo ao rolar', 'valores com tick', 'Carrinho/ · Checkout/'),
    ('Formulário de checkout', 'Dados e pagamento (simulado)', 'Checkout', 'cotacao.js', 'componentes.css, ecommerce.css', 'cotacao.js', '.form-section, .form-grid, .hw-field, .hw-input, .hw-select, .hw-textarea, .form-errors, .pay', '--hw-error, --hw-blue', 'foco · válido · erro · máscara · pagamento escolhido', 'validação (REGRAS) e resumo de erros focado', 'Formulários/ · Checkout/'),
    ('Notificação', 'Confirmação de adição', 'Produtos, Produto', 'carrinho.js', 'componentes.css, movimento.css', 'carrinho.js', '.hw-toast-region, .hw-toast', '--hw-z-toast', 'entrada · saída · recolhida com painel aberto', 'fecha em 6 s', 'Notificações/'),
    ('Etapas', 'Progresso da compra', 'Carrinho, checkout, confirmação', 'HTML das páginas', 'ecommerce.css', '—', '.steps', '--hw-red-bright', 'atual · concluída', '—', 'Carrinho/'),
    ('Faixa de chamada', 'Acesso ao carrinho no fim da página', 'Produtos', 'index.html', 'ecommerce.css', '—', '.cta-band', '--hw-grad-contact', 'botão claro hover', '—', 'Botões/'),
    ('Footer (demonstrativo)', 'Rodapé institucional', 'Todas', 'gerado por global.js', 'global.css', 'global.js', '.hw-footer, .hw-footer__grid, .hw-footer__links, .hw-footer__social, .hw-footer__cta', '--hw-grad-footer, --hw-ink', 'links hover', 'links não navegam', 'Footer/'),
    ('Botão WhatsApp (demonstrativo)', 'Contato flutuante', 'Todas', 'gerado por global.js', 'global.css', 'global.js', '.hw-whatsapp', '--hw-z-float', 'hover', 'não envia mensagens', 'Footer/'),
]
md = ['# Inventário de Componentes', '', 'E-commerce Grupo Hotwork Brasil · protótipo revisão 4 · 02/12/2026', '',
      'Referência rápida para o TI. Capturas de cada componente em `05 - Biblioteca de Componentes/<pasta>`; anatomia anotada no manual (PDF). Caminhos de arquivo são do projeto do protótipo (`assets/css`, `assets/js`).', '']
for n, fn, pg, html, css, js, cl, var, est, inter, rec in COMP:
    md += [f'## {n}', '', f'- **Função:** {fn}', f'- **Página:** {pg}', f'- **HTML:** {html}', f'- **CSS:** {css}', f'- **JavaScript:** {js}', f'- **Classes e seletores:** `{cl}`', f'- **Variáveis:** `{var}`', f'- **Estados:** {est}', f'- **Interações:** {inter}', f'- **Capturas e recursos:** `05 - Biblioteca de Componentes/{rec}`', '']
(H / 'Inventário de Componentes.md').write_text('\n'.join(md), encoding='utf-8')

# ------------------------------------------------------------ Pendências (MD)
md = ['# Pendências e Observações', '', 'Classificação: Implementado no protótipo · Diretriz de design aprovada · Pendente de implementação · Dependente de integração · Necessita validação.', '', '| Item | Descrição | Classificação |', '|---|---|---|']
md += [f'| {t} | {d} | {STATUS[s]} |' for t, d, s in PENDENCIAS]
md += ['', '## Divergências entre o solicitado e o implementado', '', 'Nenhuma divergência aberta. A interação nichos → marketplace (filtro sem recarregar + rolagem suave compensando o header) está implementada conforme a última solicitação; a falha relatada em uso real (inércia do touchpad cancelando a rolagem) foi corrigida e coberta por teste automatizado, mas ainda deve ser confirmada em um notebook com touchpad.', '',
       '## Observações sobre esta documentação', '', '- Capturas feitas em Chromium (Playwright) no Linux: os títulos em display aparecem com a fonte sans-serif do sistema, não com Impact (Windows/macOS).', '- O botão flutuante de WhatsApp foi ocultado apenas nos recortes de componentes de 1440 px, para não cobrir os elementos; ele aparece nas capturas de layout.', '- Estados de erro e carregamento foram capturados interceptando a requisição do catálogo no navegador de teste; os arquivos do projeto não foram alterados.', '- O estado "desabilitado" do botão primário foi demonstrado aplicando o atributo na captura; ele não ocorre no fluxo atual.', '']
(H / 'Pendências e Observações.md').write_text('\n'.join(md), encoding='utf-8')

# ------------------------------------------------------------ Mapeamento CSS
mp = ['# Mapeamento CSS', '', 'Onde cada propriedade visual documentada vive no protótipo.', '', '| Propriedade / componente | Arquivo | Seletor | Tokens |', '|---|---|---|---|']
for n, fn, pg, html, css, js, cl, var, est, inter, rec in COMP:
    mp.append(f'| {n} | {css} | `{cl.split(",")[0]}` (+{len(cl.split(",")) - 1}) | `{var}` |')
mp += ['', '## Arquivos', '', '| Arquivo | Conteúdo |', '|---|---|', '| assets/css/tokens.css | @font-face e todas as variáveis --hw-* (cores, tipografia, layout, sombras, movimento, camadas) + ajustes por breakpoint |',
       '| assets/css/global.css | reset, container, tipografia base, botões (.hw-btn), links, header, footer, WhatsApp, movimento reduzido |', '| assets/css/componentes.css | campos, checkbox, quantidade, etiquetas, painéis, mini carrinho, notificações, lightbox, abas, tabela de especificações, notas, cabeçalho das páginas internas |',
       '| assets/css/ecommerce.css | hero, nichos, marketplace, cards, faixa de chamada, página de produto, carrinho, checkout, confirmação, responsivo |', '| assets/css/movimento.css | estados (hover, pressionado, foco, desabilitado), keyframes, entrada dos cards, painéis, transições entre páginas, movimento reduzido |']
(DV / '07 - Especificações Visuais/Mapeamento CSS/mapeamento-css.md').write_text('\n'.join(mp), encoding='utf-8')

# ------------------------------------------------------------ Medidas, grids e breakpoints
def ln(k, e):
    v = e.get(k);
    if not v: return None
    return f"| {k} | `{v['seletor']}` | {v['caixa']['w']} × {v['caixa']['h']} | {v['font-family'].split(',')[0]} {v['font-size']} / {v['font-weight']} / lh {v['line-height']} / ls {v['letter-spacing']} | {v['padding']} | {v['gap']} | {v['color']} | {v['background-color']} |"
for w, e in (('1440', E14), ('375', E375)):
    md = [f'# Medidas computadas — viewport {w} px', '', 'Estilos computados pelo navegador (Chromium) na página Produtos. Largura útil = viewport − 15 px de reserva da barra de rolagem. Dados completos (27 propriedades por elemento) em `estilos-computados-*.json` nesta pasta.', '',
          '| Elemento | Seletor | Caixa (px) | Tipografia | Padding | Gap | Cor | Fundo |', '|---|---|---|---|---|---|---|---|']
    md += [x for x in (ln(k, e) for k in e) if x]
    (DV / f'07 - Especificações Visuais/Medidas e Espaçamentos/medidas-computadas-{w}.md').write_text('\n'.join(md), encoding='utf-8')
import shutil
for w in ('1440', '1024', '768', '375'):
    shutil.copy2(D / f'estilos-computados-{w}.json', DV / f'07 - Especificações Visuais/Medidas e Espaçamentos/estilos-computados-{w}.json')
shutil.copy2(D / 'retangulos.json', DV / '07 - Especificações Visuais/Medidas e Espaçamentos/retangulos-dos-componentes.json')
(DV / '07 - Especificações Visuais/Grids/grids.md').write_text('''# Grids

| Grade | Definição | Fonte |
|---|---|---|
| Container | max 1240 px (1440 a partir de 1600 px); margens = gutter / 2 (56 · 80 · 36 · 20 px) | tokens.css, global.css (.hw-container) |
| Produtos | 4 colunas > 1240 · 3 até 1240 · 2 até 900 · 1 (card horizontal 118 px + 1fr) até 560; gap 20 / 14 / 12 | ecommerce.css (.p-grid) |
| Vista em lista | 1 coluna; card em linha: foto 168 px + corpo em 3 colunas (1,1fr / 1fr / 230 px), gap 32 | ecommerce.css (.p-grid[data-view="lista"]) |
| Mosaico de nichos | 1,22fr / 1fr; linhas de 262 px; gap 6; primeiro card ocupa 2 linhas · 1 coluna, linhas de 176 px até 860 | ecommerce.css (.cat-nav__grid) |
| Página de produto | 1,06fr / 1fr (foto / informações) · 1 coluna até 900 | ecommerce.css (.pd) |
| Carrinho, checkout, confirmação | 1fr / 372 px; gap clamp(40, 6vw, 96) · 1 coluna até 1100 | ecommerce.css (.cart__layout…) |
| Formulário | 2 colunas, gap 22 × 18 · 1 coluna até 600 | ecommerce.css (.form-grid) |
| Footer | 1,25fr / ,75fr / ,75fr / 1,1fr · 2 colunas até 850 | global.css (.hw-footer__grid) |
| Ficha técnica | ,8fr / 1,6fr, gap 72 · 1 coluna até 1100 | ecommerce.css (.pd-tech__grid) |
''', encoding='utf-8')
(DV / '07 - Especificações Visuais/Breakpoints/breakpoints.md').write_text('''# Breakpoints (extraídos do CSS)

| Media query | Efeito | Arquivo |
|---|---|---|
| min-width: 1600px | container 1440, gutter 160 | tokens.css |
| max-width: 1240px | grade 3 colunas; total some do botão da barra; header sem certificações | ecommerce.css, global.css |
| max-width: 1100px | menu responsivo; gutter 72; hero com texto no fluxo; carrinho/checkout/confirmação em 1 coluna; ficha técnica em 1 coluna | global.css, tokens.css, ecommerce.css |
| max-width: 920px | header 72 px; seções 84 px | tokens.css |
| max-width: 900px | grade 2 colunas; barra estática e em linhas; sem grade/lista; produto em 1 coluna | ecommerce.css |
| max-width: 860px | mosaico de nichos em 1 coluna | ecommerce.css |
| max-width: 850px | footer 2 colunas | global.css |
| max-width: 720px | etapas mostram só a atual | ecommerce.css |
| max-width: 700px / 640px | lightbox compacto / tabela de especificações empilhada | componentes.css |
| max-width: 600px | celular: gutter 40, controles 48 px, formulário 1 coluna, barra de compra fixa no produto, footer com alvos de 44 px | vários |
| max-width: 560px | card horizontal; 2 atributos; preço 22 px | ecommerce.css |
| hover: hover and pointer: fine | hover com elevação do card só com mouse | movimento.css |
| prefers-reduced-motion: reduce | animações a 0,01 ms; sem transição de página; rolagem instantânea | global.css, movimento.css |

Larguras de referência das capturas: 1920, 1440, 1280 (desktop) · 1024, 768 (tablet) · 430, 375 (mobile).
''', encoding='utf-8')

# ------------------------------------------------------------ Tipografia e cores
(DV / '01 - Identidade Visual/Tipografia/tipografia.md').write_text('''# Tipografia

| Família | Pilha CSS | Pesos em uso | Origem | Licença | Arquivos |
|---|---|---|---|---|---|
| Manrope | `Manrope, Arial, Helvetica, sans-serif` | 400, 500, 600, 700, 800 (fonte variável 400–800) | https://fonts.google.com/specimen/Manrope | SIL OFL 1.1 (OFL-Manrope.txt) | Arquivos de Fonte/manrope-latin.woff2, manrope-latin-ext.woff2 |
| DM Mono | `"DM Mono", Consolas, monospace` | 400 | https://fonts.google.com/specimen/DM+Mono | SIL OFL 1.1 (OFL-DM-Mono.txt) | Arquivos de Fonte/dm-mono-latin.woff2, dm-mono-latin-ext.woff2 |
| Display | `"Barlow Condensed", Impact, sans-serif` | 800 | Barlow Condensed: https://fonts.google.com/specimen/Barlow+Condensed · Impact: sistema | OFL / proprietária | **Não incluídos**: o site institucional declara Barlow Condensed sem carregá-la; o e-commerce reproduz o mesmo comportamento. Em Windows/macOS os títulos usam Impact; em Linux, a sans-serif do sistema. Decisão pendente com o Marketing. |
| Interface | `Arial, Helvetica, sans-serif` | 400, 600 | sistema | — | — |

## Hierarquia
Ver `Pranchas/` (uma imagem por nível, renderizada com o CSS real) e o capítulo 05 do manual. Valores principais:

| Nível | Família / peso | Tamanho | Entrelinha | Espaçamento | Caixa |
|---|---|---|---|---|---|
| Headline | Display 800 | clamp(42px, 6.2vw, 92px) | .9 | -.02em | alta |
| Título de seção | Display 800 | clamp(38px, 5.4vw, 78px) | .92 | -.02em | alta |
| Título de nicho | Display 800 | clamp(44px, 6vw, 86px) / clamp(26px, 2.5vw, 36px) | .92 | -.015em | alta |
| Nome (produto) | Manrope 600 | clamp(30px, 3.5vw, 54px) | 1.06 | -.035em | — |
| Nome (card) | Manrope 700 | 17px (15px ≤ 560) | 1.3 | -.015em | — |
| Preço (card) | Manrope 700 | 26px (22px ≤ 560) | 1 | -.03em | — |
| Valor de especificação | Manrope 600 | 12.5px | 1.4 | — | — |
| Botões | Manrope 600/700 | 12–14px / 13px | 1.3 | — | — |
| Texto | Manrope 400 | 14px (resumo 15px) | 1.8 / 1.75 | — | — |
| Eyebrow | DM Mono 400 | 12px | 1.8 | .13em | alta |
| Rótulos e metadados | DM Mono 400 | 9–11px | 1.5–1.8 | .05–.1em | alta |
''', encoding='utf-8')
md = ['# Aplicações das cores', '', 'Todas as cores foram extraídas do CSS do protótipo (tokens.css e valores literais). Amostras em `Amostras/` (PNG e SVG), pranchas nesta pasta, variáveis em `cores.css` e `cores.json`.', '']
grupo = None
for g, n, hx, var, fn, ap in PAL['cores']:
    if g != grupo: md += ['', f'## {g}', '', '| Cor | HEX | RGB | Variável | Função | Onde é aplicada |', '|---|---|---|---|---|---|']; grupo = g
    rgb = ', '.join(str(int(hx[i:i + 2], 16)) for i in (1, 3, 5))
    md.append(f'| {n} | `{hx.upper()}` | {rgb} | `{var}` | {fn} | {ap} |')
md += ['', '## Transparências, bordas, overlays e desabilitados', '', '| Grupo | Nome | Valor | Origem | Uso |', '|---|---|---|---|---|'] + [f'| {g} | {n} | `{v}` | `{o}` | {u} |' for g, n, v, o, u in PAL['transparencias']]
md += ['', '## Gradientes', '', '| Nome | Variável | Valor | Uso | Status |', '|---|---|---|---|---|'] + [f'| {n} | `{v}` | `{val}` | {u} | {s} |' for n, v, val, u, s in PAL['gradientes']]
md += ['', '## Regras de combinação', '', '- **Fundos:** #080d11 (hero, produto), #0b1014 (marketplace, painéis), #111a20 (faixas), #16212a (cards e barra); #f2f4f4 para seções claras (nichos, resumo).', '- **Ações comerciais:** #c73636 com texto branco; hover #3a8cc8; pressionado #1d6f9f; confirmado #4cc38a com texto #06281a.', '- **Informação secundária:** #b6c2c7 sobre escuro; #52646b sobre claro; rótulos em DM Mono.', '- **Estados de interação:** foco com contorno 2 px #f2f5f4 (escuro) ou #bf3131 (claro); fundos azuis translúcidos (8–20%) para hover e foco de campos.', '- **Categorias:** Elétrica #3a8cc8 · Suprimentos Gerais #f05a28 · Instrumentação e Controle #b9dcf4 (só como marcador de 7 × 7 px).']
(DV / '01 - Identidade Visual/Paleta de Cores/aplicacoes-das-cores.md').write_text('\n'.join(md), encoding='utf-8')
(DV / '03 - Elementos Gráficos/Ícones/icones.md').write_text('# Ícones\n\nDesenho próprio do projeto (sem biblioteca externa), traço fino em grade 24 × 24, cor herdada (`currentColor`). SVG individuais nesta pasta e em `../SVG`; PNG transparentes (96 px, versões escura #0b1014 e clara #f2f5f4) em `PNG/`.\n\n| Ícone | Arquivo | Tamanho de uso | Traço | Aplicação | Situação |\n|---|---|---|---|---|---|\n' + '\n'.join(f"| {i['nome']} | `{i['arquivo']}` | {i['tamanho']} | {i['traco']} | {i['uso']} | {i['status']} |" for i in ICO) + '\n\nComportamentos: seta +3 px no hover (220 ms); seta diagonal +2 px ↗; voltar −3 px; fechar gira 90°; remover sobe 1 px e gira −8°; carrinho do card −3 px; confirmação entra com "pop" (360 ms).\n\nCaracteres usados como ícone: → (avanço), ↓ (descer), × (remover/limpar), − e + (quantidade, grupos de filtro), ✓ (selo "No carrinho").\n', encoding='utf-8')
print('documentos ok ·', len(linhas) + len(externos), 'linhas no inventário de recursos')
