#!/usr/bin/env python3
"""Gera os diagramas da Direção Visual em SVG (arquitetura, jornada, fluxos, curva de rolagem).

Os PNGs em alta resolução são renderizados depois pelo roteiro de captura
(renderizar_diagramas.mjs), que abre cada SVG no navegador com as fontes do projeto.
"""
import base64, io, json
from pathlib import Path
from PIL import Image

DV = Path(__file__).resolve().parents[3]
UX = DV / '06 - Experiência do Usuário'
L = DV / '04 - Layouts das Interfaces'
C = DV / '05 - Biblioteca de Componentes'
dados = DV / '09 - Documentação Editável/Recursos/dados'

INK, RED, BLUE, MUT, LINE, PAPER, DARK = '#0b1014', '#c73636', '#3a8cc8', '#52646b', '#c9d1d4', '#f2f4f4', '#16212a'
FONT = 'Manrope, Arial, Helvetica, sans-serif'; MONO = '"DM Mono", Consolas, monospace'

def esc(s): return s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def thumb(path, w=300, crop=None):
    im = Image.open(path).convert('RGB')
    if crop: im = im.crop(crop)
    im.thumbnail((w, w * 3))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=82)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode(), im.size

def svg(w, h, corpo, titulo):
    return f'''<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="{w}" height="{h}" viewBox="0 0 {w} {h}" font-family='{FONT}'>
<title>{esc(titulo)}</title>
<defs>
 <marker id="seta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="{INK}"/></marker>
 <marker id="setaA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="{BLUE}"/></marker>
 <marker id="setaV" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0 10 5 0 10z" fill="{RED}"/></marker>
</defs>
<rect width="{w}" height="{h}" fill="#ffffff"/>
{corpo}
</svg>
'''

def texto(x, y, s, size=14, peso=400, cor=INK, anchor='start', mono=False, ls=0):
    fam = f" font-family='{MONO}'" if mono else ''
    return f'<text x="{x}" y="{y}" font-size="{size}" font-weight="{peso}" fill="{cor}" text-anchor="{anchor}"{fam} letter-spacing="{ls}">{esc(s)}</text>'

def caixa(x, y, w, h, titulo, sub='', tipo='pagina', n=None):
    estilos = {
        'pagina': (INK, INK, '#ffffff', '#b6c2c7', ''),
        'componente': ('#ffffff', INK, INK, MUT, ''),
        'overlay': ('#ffffff', BLUE, INK, MUT, ' stroke-dasharray="7 5"'),
        'demo': (PAPER, '#9aa7ac', MUT, MUT, ' stroke-dasharray="3 4"'),
        'acao': (RED, RED, '#ffffff', '#ffd9d7', ''),
        'resposta': ('#e8f2f9', BLUE, INK, MUT, ''),
    }
    fill, stroke, tc, sc, dash = estilos[tipo]
    out = f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill}" stroke="{stroke}" stroke-width="1.5"{dash}/>'
    ty = y + (h / 2 + 5 if not sub else h / 2 - 4)
    if n is not None:
        out += f'<rect x="{x}" y="{y}" width="26" height="22" fill="{RED if tipo != "acao" else INK}"/>' + texto(x + 13, y + 15.5, str(n), 11, 400, '#fff', 'middle', True)
    out += texto(x + w / 2, ty, titulo, 15, 700, tc, 'middle')
    if sub: out += texto(x + w / 2, ty + 19, sub, 11, 400, sc, 'middle', True)
    return out

def linha(x1, y1, x2, y2, cor=INK, tracejado=False, marcador='seta', rotulo='', rx=None, ry=None):
    m = {'#0b1014': 'seta', BLUE: 'setaA', RED: 'setaV'}.get(cor, marcador)
    d = ' stroke-dasharray="6 5"' if tracejado else ''
    out = f'<path d="M{x1} {y1} L{x2} {y2}" stroke="{cor}" stroke-width="1.6" fill="none" marker-end="url(#{m})"{d}/>'
    if rotulo:
        out += texto(rx if rx is not None else (x1 + x2) / 2, ry if ry is not None else (y1 + y2) / 2 - 6, rotulo, 11, 400, MUT, 'middle', True)
    return out

def caminho(d, cor=INK, tracejado=False, rotulo='', rx=0, ry=0):
    m = {INK: 'seta', BLUE: 'setaA', RED: 'setaV'}[cor]
    t = ' stroke-dasharray="6 5"' if tracejado else ''
    return f'<path d="{d}" stroke="{cor}" stroke-width="1.6" fill="none" marker-end="url(#{m})"{t}/>' + (texto(rx, ry, rotulo, 11, 400, MUT, 'middle', True) if rotulo else '')

def cabecalho(w, eyebrow, titulo, sub=''):
    return (f'<rect x="0" y="0" width="{w}" height="6" fill="{RED}"/>' + texto(48, 54, eyebrow, 12, 400, RED, mono=True, ls=1.5)
            + texto(48, 92, titulo, 32, 800) + (texto(48, 120, sub, 14, 400, MUT) if sub else ''))

# ---------------------------------------------------------------- Arquitetura
def arquitetura():
    W, H = 1700, 1000
    c = cabecalho(W, 'GRUPO HOTWORK BRASIL · ARQUITETURA DA INFORMAÇÃO', 'Estrutura do e-commerce (protótipo)', 'Páginas independentes, componentes internos, sobreposições e elementos institucionais demonstrativos')
    # Página Produtos (contêiner)
    c += f'<rect x="420" y="160" width="560" height="760" fill="{PAPER}" stroke="{INK}" stroke-width="2"/>'
    c += f'<rect x="420" y="160" width="560" height="52" fill="{INK}"/>' + texto(440, 192, 'PÁGINA PRODUTOS', 16, 800, '#fff') + texto(960, 192, 'index.html', 12, 400, '#b6c2c7', 'end', True)
    y = 232
    blocos = [('Hero', 'abertura editorial · âncora "Ver catálogo"', 70), ('Escolha de nichos', '3 nichos + "Todos os Produtos" · filtro + âncora', 110)]
    for t, s, h in blocos:
        c += caixa(450, y, 500, h, t, s, 'componente'); y += h + 16
    # marketplace
    c += f'<rect x="450" y="{y}" width="500" height="380" fill="#fff" stroke="{INK}" stroke-width="1.5"/>' + texto(470, y + 28, 'Marketplace', 17, 800) + texto(930, y + 28, '#catalogo', 11, 400, MUT, 'end', True)
    sub = [('Busca', 'nome, código, NCM, marca…'), ('Filtros', 'painel lateral · facetas'), ('Ordenação', '6 critérios'), ('Abas de categoria', 'filtro sem rolagem'), ('Grade de cards', '12 por vez · grade/lista'), ('Carregar mais', '+12 produtos')]
    for i, (t, s) in enumerate(sub):
        cx = 470 + (i % 2) * 235; cy = y + 50 + (i // 2) * 104
        c += caixa(cx, cy, 225, 88, t, s, 'componente')
    y_mk = y; y += 396
    c += caixa(450, y, 500, 58, 'Faixa de chamada', 'acesso ao carrinho', 'componente')
    # Demonstrativos
    c += texto(48, 182, 'INSTITUCIONAL (DEMONSTRATIVO)', 12, 400, MUT, mono=True, ls=1)
    for i, (t, s) in enumerate([('Header', 'reprodução · carrinho funcional'), ('Navegação institucional', 'links não navegam'), ('Footer', 'reprodução · links não navegam'), ('Botão WhatsApp', 'não envia mensagens')]):
        c += caixa(48, 200 + i * 96, 320, 78, t, s, 'demo')
    c += texto(48, 610, 'O restante do site institucional', 13, 700, MUT) + texto(48, 630, 'não foi recriado neste protótipo:', 13, 400, MUT) + texto(48, 650, 'header e footer apenas reproduzem', 13, 400, MUT) + texto(48, 670, 'o componente oficial para contexto.', 13, 400, MUT)
    c += linha(368, 239, 420, 239, MUT, True)
    # Sobreposições globais
    R1, R2 = 1090, 1410
    c += texto(R1, 182, 'SOBREPOSIÇÕES (SEM TROCA DE PÁGINA)', 12, 400, BLUE, mono=True, ls=1)
    c += caixa(R1, 200, 280, 78, 'Mini carrinho', 'painel lateral · todas as páginas', 'overlay')
    c += caixa(R2, 200, 270, 78, 'Notificação', '"Adicionado" · some em 6 s', 'overlay')
    c += caixa(R2, 296, 270, 78, 'Lightbox', 'ampliação · página de produto', 'overlay')
    # Páginas
    c += texto(R1, 430, 'PÁGINAS INDEPENDENTES', 12, 400, INK, mono=True, ls=1)
    c += caixa(R1, 450, 280, 84, 'Produto', 'produto.html?id=…', 'pagina', 1)
    c += caixa(R1, 610, 280, 84, 'Carrinho', 'carrinho.html', 'pagina', 2)
    c += caixa(R1, 770, 280, 84, 'Checkout', 'finalizar-cotacao.html', 'pagina', 3)
    c += caixa(R2, 770, 270, 84, 'Confirmação', 'confirmacao.html', 'pagina', 4)
    def nota(x, y, l, cor=INK):
        return f'<circle cx="{x}" cy="{y}" r="11" fill="#fff" stroke="{cor}" stroke-width="1.5"/>' + texto(x, y + 4, l, 11, 700, cor, 'middle', True)
    gy = y_mk + 50 + 2 * 104 + 44
    c += caminho(f'M950 {gy} H1030 V492 H{R1}', INK) + nota(1030, 600, 'a')
    c += linha(R1 + 140, 534, R1 + 140, 610, INK) + nota(R1 + 140, 572, 'b')
    c += linha(R1 + 140, 694, R1 + 140, 770, INK) + nota(R1 + 140, 732, 'c')
    c += linha(R1 + 280, 812, R2, 812, INK) + nota(R1 + 305, 812, 'd')
    c += caminho(f'M{R1} 652 H1060 V{y_mk + 24} H950', INK, True) + nota(1060, 600, 'e')
    c += caminho(f'M{R1 + 280} 239 H{R1 + 298} V650 H{R1 + 282}', BLUE, True) + nota(R1 + 298, 330, 'f', BLUE)
    c += caminho(f'M{R2 + 135} 374 V420 H{R1 + 282}', BLUE, True) if False else ''
    # Chave das setas
    kx, ky = R2 + 6, 460
    chave = [('a', 'Card do marketplace → detalhes do produto'), ('b', '"Adicionar ao carrinho" / "Comprar agora"'), ('c', '"Finalizar compra"'), ('d', 'Envio simulado do pedido'), ('e', '"Continuar comprando" → #catalogo'), ('f', 'Mini carrinho → "Ver carrinho" / "Finalizar compra"')]
    c += texto(kx, ky - 14, 'LEITURA DAS SETAS', 12, 400, INK, mono=True, ls=1)
    for i, (l, t) in enumerate(chave):
        c += nota(kx + 11, ky + 12 + i * 40, l, BLUE if l == 'f' else INK)
        palavras = t
        c += texto(kx + 30, ky + 16 + i * 40, t if len(t) < 34 else t[:t.rfind(' ', 0, 34)], 12, 400, INK)
        if len(t) >= 34: c += texto(kx + 30, ky + 31 + i * 40, t[t.rfind(' ', 0, 34) + 1:], 12, 400, INK)
    # Legenda
    lx, ly = 48, 720
    c += texto(lx, ly - 14, 'LEGENDA', 12, 400, INK, mono=True, ls=1)
    for i, (t, tipo) in enumerate([('Página', 'pagina'), ('Componente interno', 'componente'), ('Sobreposição', 'overlay'), ('Demonstrativo', 'demo')]):
        c += caixa(lx, ly + i * 36, 30, 22, '', '', tipo) + texto(lx + 42, ly + i * 36 + 16, t, 13, 400, INK)
    return svg(W, H, c, 'Arquitetura da informação')

# ---------------------------------------------------------------- Jornada principal
def jornada():
    W, H = 1800, 1060
    c = cabecalho(W, 'GRUPO HOTWORK BRASIL · USER FLOW', 'Jornada principal de compra', 'Linha vermelha: ação do usuário · linha azul: resposta da interface · miniaturas capturadas da versão atual')
    passos = [
        ('Entra na página Produtos', 'Hero + nichos em destaque', L / 'Desktop/produtos-primeira-dobra-1440.png', None),
        ('Escolhe um nicho', 'Nicho destacado; filtros e contagem atualizados', C / 'Escolha de Nichos/secao-nichos-com-eletrica-selecionado-1440.png', None),
        ('—', 'Rolagem suave até o marketplace (≈785 ms)', L / 'Desktop/marketplace-filtrado-eletrica-1440.png', None),
        ('Explora os produtos', 'Cards entram em sequência', C / 'Cards de Produtos/grade-de-produtos-4-colunas-1440.png', None),
        ('Busca / filtra / ordena', 'Grade reorganizada sem recarregar', C / 'Busca e Filtros/resultado-busca-termopar-viewport.png', None),
        ('Abre um produto', 'Transição de página; galeria + essencial', L / 'Desktop/produto-primeira-dobra-1440.png', None),
        ('Consulta detalhes', 'Ficha técnica em abas', C / 'Galeria de Produtos/ficha-tecnica-completa.png', None),
        ('Adiciona ao carrinho', '"Adicionado" + contador + notificação', C / 'Galeria de Produtos/bloco-de-compra-adicionado.png', None),
        ('Revisa o carrinho', 'Subtotais e total recalculados', L / 'Desktop/carrinho-preenchido-1440.png', (0, 0, 1440, 900)),
        ('Finaliza a compra', 'Formulário validado (simulado)', L / 'Desktop/checkout-1440.png', (0, 0, 1440, 900)),
        ('Confirmação', 'Protocolo DEMO; carrinho esvaziado', L / 'Desktop/confirmacao-1440.png', (0, 0, 1440, 900)),
    ]
    por_linha = 6; bw = 262; gap = 30; x0 = 48
    for i, (acao, resp, img, crop) in enumerate(passos):
        lin = i // por_linha; col = i % por_linha
        x = x0 + col * (bw + gap); y = 170 + lin * 440
        uri, (tw, th) = thumb(img, 520, crop)
        hh = bw * th / tw; hh = min(hh, 160)
        c += f'<rect x="{x}" y="{y}" width="26" height="22" fill="{INK}"/>' + texto(x + 13, y + 15.5, f'{i + 1:02d}', 11, 400, '#fff', 'middle', True)
        if acao != '—':
            c += f'<rect x="{x}" y="{y + 30}" width="{bw}" height="56" fill="{RED}"/>' + texto(x + 12, y + 54, 'USUÁRIO', 10, 400, '#ffd9d7', mono=True, ls=1) + texto(x + 12, y + 74, acao, 15, 700, '#fff')
        else:
            c += f'<rect x="{x}" y="{y + 30}" width="{bw}" height="56" fill="#fff" stroke="{LINE}" stroke-dasharray="4 4"/>' + texto(x + 12, y + 63, 'sem ação: automático', 12, 400, MUT, mono=True)
        c += f'<image x="{x}" y="{y + 96}" width="{bw}" height="{hh:.0f}" preserveAspectRatio="xMidYMin slice" href="{uri}"/><rect x="{x}" y="{y + 96}" width="{bw}" height="{hh:.0f}" fill="none" stroke="{LINE}"/>'
        yr = y + 106 + 160
        c += f'<rect x="{x}" y="{yr}" width="{bw}" height="70" fill="#e8f2f9" stroke="{BLUE}"/>' + texto(x + 12, yr + 22, 'INTERFACE', 10, 400, BLUE, mono=True, ls=1)
        palavras = resp.split(' '); l1 = ''; linhas = []
        for p in palavras:
            if len(l1 + ' ' + p) > 32: linhas.append(l1); l1 = p
            else: l1 = (l1 + ' ' + p).strip()
        linhas.append(l1)
        for k, t in enumerate(linhas[:2]): c += texto(x + 12, yr + 42 + k * 18, t, 13, 600, INK)
        if col < por_linha - 1 and i < len(passos) - 1:
            c += linha(x + bw + 2, y + 58, x + bw + gap - 2, y + 58, RED)
    c += caminho(f'M{x0 + 5 * (bw + gap) + bw / 2} {170 + 376} V{170 + 410} H{x0 + bw / 2} V{170 + 440}', RED)
    return svg(W, H, c, 'Jornada principal de compra')

# ---------------------------------------------------------------- Fluxos alternativos
def alternativos():
    W, H = 1800, 1100
    c = cabecalho(W, 'GRUPO HOTWORK BRASIL · FLUXOS ALTERNATIVOS', 'Desvios previstos na jornada', 'Vermelho: ação do usuário · azul: resposta da interface · preto: página')
    def a(x, y, t, s='', w=250): return caixa(x, y, w, 64, t, s, 'acao')
    def r(x, y, t, s='', w=250): return caixa(x, y, w, 64, t, s, 'resposta')
    def p(x, y, t, s='', w=250): return caixa(x, y, w, 64, t, s, 'pagina')
    # Coluna central: marketplace
    c += p(775, 160, 'Marketplace', 'index.html#catalogo')
    # A) adicionar pelo card
    c += texto(48, 270, 'A · ADICIONAR PELO CARD', 12, 400, RED, mono=True, ls=1)
    c += a(48, 284, 'Clica "Adicionar"', 'no card') + r(48, 368, 'Botão verde "Adicionado"', 'contador pulsa · selo no card') + r(48, 452, 'Notificação 6 s', 'carrinho NÃO abre sozinho')
    c += a(48, 548, 'Continuar', 'navegando', 120) + a(178, 548, 'Ver carrinho', '', 120)
    c += linha(173, 348, 173, 368, BLUE) + linha(173, 432, 173, 452, BLUE) + linha(108, 516, 108, 548, RED) + linha(238, 516, 238, 548, RED)
    c += caminho('M775 192 H173 V284', RED)
    # B) alterar categoria
    c += texto(380, 270, 'B · ALTERAR CATEGORIA', 12, 400, RED, mono=True, ls=1)
    c += a(380, 284, 'Clica numa aba', 'ou volta aos nichos') + r(380, 368, 'Filtra no lugar', 'rola só se necessário') + r(380, 452, 'Cards com FLIP', 'os que ficam deslizam')
    c += linha(505, 348, 505, 368, BLUE) + linha(505, 432, 505, 452, BLUE)
    # C) busca sem resultado
    c += texto(712, 270, 'C · BUSCA SEM RESULTADOS', 12, 400, RED, mono=True, ls=1)
    c += a(712, 284, 'Digita um termo', 'debounce na digitação') + r(712, 368, '"Nenhum produto encontrado"', 'sugestões + limpar busca') + a(712, 452, 'Limpa a busca') + r(712, 536, 'Catálogo completo de volta')
    c += linha(837, 348, 837, 368, BLUE) + linha(837, 432, 837, 452, RED) + linha(837, 516, 837, 536, BLUE)
    c += linha(900, 224, 900, 284, RED)
    # D) limpar filtros
    c += texto(1044, 270, 'D · LIMPAR FILTROS', 12, 400, RED, mono=True, ls=1)
    c += a(1044, 284, 'Remove etiqueta', 'ou "Limpar filtros"') + r(1044, 368, 'Etiqueta some', 'contagem e grade atualizam') + r(1044, 452, 'URL atualizada', 'sem recarregar (replaceState)')
    c += linha(1169, 348, 1169, 368, BLUE) + linha(1169, 432, 1169, 452, BLUE)
    c += caminho('M1025 192 H1169 V284', RED)
    # E) voltar ao marketplace
    c += texto(1376, 270, 'E · RETORNAR AO MARKETPLACE', 12, 400, RED, mono=True, ls=1)
    c += p(1376, 284, 'Página de produto') + a(1376, 368, 'Clica "Voltar"', 'ou breadcrumb') + r(1376, 452, 'Marketplace restaurado', 'mesma busca, filtros e posição')
    c += linha(1501, 348, 1501, 368, RED) + linha(1501, 432, 1501, 452, BLUE)
    c += caminho('M1376 484 H1300 V192 H1025', BLUE, True)
    # Carrinho
    c += f'<line x1="48" y1="660" x2="{W - 48}" y2="660" stroke="{LINE}"/>'
    c += p(48, 700, 'Carrinho', 'mini carrinho ou carrinho.html')
    c += texto(380, 690, 'F · ALTERAR QUANTIDADE', 12, 400, RED, mono=True, ls=1)
    c += a(380, 704, 'Clica − / + ou digita') + r(380, 788, 'Subtotal e total na hora', 'valor anima (tick)')
    c += linha(505, 768, 505, 788, BLUE) + linha(298, 732, 380, 732, RED)
    c += texto(712, 690, 'G · REMOVER PRODUTO', 12, 400, RED, mono=True, ls=1)
    c += a(712, 704, 'Clica "Remover"') + r(712, 788, 'Total atualiza já', 'linha sai em 260 ms') + r(712, 872, 'Foco vai ao item vizinho') + r(712, 956, 'Último item → carrinho vazio', '"Explorar catálogo"')
    c += linha(837, 768, 837, 788, BLUE) + linha(837, 852, 837, 872, BLUE) + linha(837, 936, 837, 956, BLUE)
    c += caminho('M173 764 V1050 H660 V736 H712', RED)
    c += texto(1044, 690, 'H · CONTINUAR COMPRANDO', 12, 400, RED, mono=True, ls=1)
    c += a(1044, 704, '"Continuar comprando"') + p(1044, 788, 'Marketplace', 'index.html#catalogo')
    c += linha(1169, 768, 1169, 788, RED)
    c += texto(1376, 690, 'I · COMPRAR AGORA', 12, 400, RED, mono=True, ls=1)
    c += a(1376, 704, '"Comprar agora"', 'na página de produto') + r(1376, 788, 'Item adicionado') + p(1376, 872, 'Checkout')
    c += linha(1501, 768, 1501, 788, BLUE) + linha(1501, 852, 1501, 872, INK)
    return svg(W, H, c, 'Fluxos alternativos')

# ---------------------------------------------------------------- Curva de rolagem (dados medidos)
def curva():
    m = json.loads((dados / 'movimento-medido.json').read_text())
    W, H = 1400, 720
    c = cabecalho(W, 'MOVIMENTO · DADOS MEDIDOS NO NAVEGADOR', 'Rolagem da âncora dos nichos: posição × tempo', 'Clique no nicho "Instrumentação e Controle", a partir do topo da seção de nichos · amostras a cada quadro (requestAnimationFrame)')
    x0, y0, gw, gh = 110, 170, 1180, 440
    c += f'<rect x="{x0}" y="{y0}" width="{gw}" height="{gh}" fill="#fafbfb" stroke="{LINE}"/>'
    for t in range(0, 1601, 200):
        x = x0 + t / 1600 * gw
        c += f'<line x1="{x}" y1="{y0}" x2="{x}" y2="{y0 + gh}" stroke="#e6eaeb"/>' + texto(x, y0 + gh + 22, f'{t} ms', 11, 400, MUT, 'middle', True)
    cores = {'desktop': RED, 'mobile': BLUE}
    for nome, cor in cores.items():
        d = m[f'curva-{nome}']['curva']
        ys = [p[1] for p in d]; a, b = min(ys), max(ys)
        pts = ' '.join(f'{x0 + t / 1600 * gw:.1f},{y0 + gh - (y - a) / (b - a) * gh * .9 - gh * .05:.1f}' for t, y in d if t <= 1600)
        c += f'<polyline points="{pts}" fill="none" stroke="{cor}" stroke-width="3"/>'
        # início e fim do movimento
        mov = [p for p in d if p[1] != d[0][1]]
        ini, fim = mov[0][0], next(p[0] for p in d if p[1] == b)
        c += texto(x0 + fim / 1600 * gw + 8, y0 + gh * .05 + (14 if nome == 'mobile' else -6), f'{nome}: {d[0][1]} → {b} px · movimento de {ini} a {fim} ms', 12, 600, cor)
    c += f'<rect x="{x0}" y="{y0}" width="{140 / 1600 * gw:.1f}" height="{gh}" fill="{RED}" opacity=".07"/>' + texto(x0 + 8, y0 + gh - 12, 'pausa 140 ms', 11, 400, RED, mono=True)
    c += texto(x0 - 14, y0 + 20, 'chegada', 11, 400, MUT, 'end', True) + texto(x0 - 14, y0 + gh - 8, 'partida', 11, 400, MUT, 'end', True)
    fd, fm = m['curva-desktop']['final'], m['curva-mobile']['final']
    c += texto(x0, y0 + gh + 56, f"Posição final — desktop: título do marketplace a {fd['titulo'] - fd['header']:.0f} px abaixo do header ({fd['header']:.0f} px) · celular: {fm['titulo'] - fm['header']:.0f} px abaixo do header ({fm['header']:.0f} px). Curva: easeInOutCubic (acelera e desacelera).", 13, 400, INK)
    return svg(W, H, c, 'Curva de rolagem medida')

saidas = {
    UX / 'User Flow/arquitetura-da-informacao.svg': arquitetura(),
    UX / 'User Flow/jornada-principal.svg': jornada(),
    UX / 'Jornada de Compra/fluxos-alternativos.svg': alternativos(),
    UX / 'Animações e Transições/curva-de-rolagem-medida.svg': curva(),
}
for f, s in saidas.items():
    f.parent.mkdir(parents=True, exist_ok=True); f.write_text(s, encoding='utf-8')
    print(f.relative_to(DV), round(len(s) / 1024), 'KB')
