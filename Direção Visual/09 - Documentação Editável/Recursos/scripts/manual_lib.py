"""Funções de composição do Manual de Direção Visual (HTML → PDF).

Cada chamada a `pagina()` cria exatamente uma página A4 horizontal de altura fixa;
assim a numeração e o sumário são calculados aqui, sem depender do navegador.
"""
import json
from pathlib import Path
from urllib.parse import quote
from PIL import Image

DV = Path(__file__).resolve().parents[3]
DADOS = DV / '09 - Documentação Editável/Recursos/dados'
L = '04 - Layouts das Interfaces'
C = '05 - Biblioteca de Componentes'
UX = '06 - Experiência do Usuário'
SB = f'{UX}/Storyboards de Interação/quadros'
ID = '01 - Identidade Visual'
EG = '03 - Elementos Gráficos'

def dados(nome):
    return json.loads((DADOS / nome).read_text(encoding='utf-8'))

PAGINAS = []      # (html, capitulo)
SUMARIO = []      # (numero_cap, titulo, pagina, parte)
_cap_atual = ['', '']

OTIM = DV / '09 - Documentação Editável/Recursos/imagens-manual'

def url(rel):
    """URL relativa ao HTML. Imagens grandes usam uma cópia otimizada (JPEG, até 2000 px de largura)
    em Recursos/imagens-manual, para o PDF ficar leve; os originais continuam nas pastas da entrega."""
    src = DV / rel
    if src.suffix.lower() in ('.png', '.webp', '.jpg') and 'Logotipos' not in rel and src.exists():
        dest = OTIM / (rel + '.jpg')
        if not dest.exists() or dest.stat().st_mtime < src.stat().st_mtime:
            dest.parent.mkdir(parents=True, exist_ok=True)
            with Image.open(src) as im:
                im = im.convert('RGBA')
                fundo = Image.new('RGB', im.size, (255, 255, 255)); fundo.paste(im, mask=im.split()[3])
                if fundo.width > 2000:
                    fundo = fundo.resize((2000, round(fundo.height * 2000 / fundo.width)), Image.LANCZOS)
                fundo.save(dest, 'JPEG', quality=86, optimize=True, progressive=True)
        return '../Recursos/imagens-manual/' + '/'.join(quote(p) for p in (rel + '.jpg').split('/'))
    return '../../' + '/'.join(quote(p) for p in rel.split('/'))

def tam(rel):
    with Image.open(DV / rel) as im:
        return im.size

def esc(s):
    return str(s).replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')

def capitulo(n, titulo, parte=''):
    _cap_atual[0] = f'{n:02d}' if isinstance(n, int) else n
    _cap_atual[1] = titulo
    SUMARIO.append((_cap_atual[0], titulo, len(PAGINAS) + 1, parte))

def pagina(corpo, classe='', cabecalho=True, ancora=None):
    n = len(PAGINAS) + 1
    cap = f'{_cap_atual[0]} · {_cap_atual[1]}' if _cap_atual[1] else ''
    head = ''
    if cabecalho:
        logo = url(f'{ID}/Logotipos/logo-simbolo.png')
        head = (f'<header class="pg__head"><span class="marca"><img src="{logo}" alt="">Grupo Hotwork Brasil · Direção Visual</span>'
                f'<span class="cap">{esc(cap)}</span></header>'
                f'<footer class="pg__foot"><span>E-commerce industrial · <b>Departamento de Marketing</b> · v1.0 · 02/12/2026</span>'
                f'<span class="num"><i></i><b>{n:03d}</b> / {{TOTAL}}</span></footer>')
    a = f' id="{ancora}"' if ancora else ''
    PAGINAS.append(f'<section class="pg {classe}"{a} data-pagina="{n}">{head}{corpo}</section>')
    return n

def corpo(html):
    return f'<div class="pg__body">{html}</div>'

def titulo(n, t, sub='', texto=''):
    s = f'<span>{esc(sub)}</span>' if sub else ''
    p = f'<p>{texto}</p>' if texto else ''
    return f'<div class="titulo"><div><div class="titulo__n">{esc(n)}</div><h2>{esc(t)} {s}</h2></div>{p}</div>'

def fig(rel, legenda='', h=None, w=None, classe='', estilo=''):
    """Imagem em caixa de altura fixa (object-fit: contain)."""
    dim = []
    if h: dim.append(f'height:{h}mm')
    if w: dim.append(f'width:{w}mm')
    cap = f'<figcaption>{legenda}</figcaption>' if legenda else ''
    return f'<figure class="fig" style="{"width:%smm;" % w if w else ""}{estilo}"><div class="ph {classe}" style="{";".join(dim)}"><img src="{url(rel)}" alt=""></div>{cap}</figure>'

def encaixe(rel, max_w, max_h):
    iw, ih = tam(rel)
    r = iw / ih
    w = max_w; h = w / r
    if h > max_h: h = max_h; w = h * r
    return round(w, 2), round(h, 2)

def anot(rel, max_w, max_h, marcas=(), caixas=(), dims=(), legenda='', base=None):
    """Imagem com anotações sobrepostas.

    marcas: (x, y, n[, classe]) — coordenadas em px da imagem de base (base=(largura, altura) em px CSS).
    caixas: (x, y, w, h[, classe]) no mesmo sistema; dims: ('h'|'v', x, y, comprimento, rótulo[, classe]).
    """
    iw, ih = tam(rel)
    bw, bh = base or (iw, ih)
    w, h = encaixe(rel, max_w, max_h)
    pct = lambda v, t: f'{v / t * 100:.3f}%'
    out = []
    for c in caixas:
        x, y, cw, ch = c[:4]; cl = c[4] if len(c) > 4 else ''
        out.append(f'<i class="bx {cl}" style="left:{pct(x, bw)};top:{pct(y, bh)};width:{pct(cw, bw)};height:{pct(ch, bh)}"></i>')
    for d in dims:
        o, x, y, comp, rot = d[:5]; cl = d[5] if len(d) > 5 else ''
        if o == 'h':
            out.append(f'<i class="dim dim--h {cl}" style="left:{pct(x, bw)};top:{pct(y, bh)};width:{pct(comp, bw)}"><span>{rot}</span></i>')
        else:
            out.append(f'<i class="dim dim--v {cl}" style="left:{pct(x, bw)};top:{pct(y, bh)};height:{pct(comp, bh)}"><span>{rot}</span></i>')
    for m in marcas:
        x, y, n = m[:3]; cl = m[3] if len(m) > 3 else ''
        out.append(f'<i class="mk {cl}" style="left:{pct(x, bw)};top:{pct(y, bh)}">{n}</i>')
    cap = f'<figcaption>{legenda}</figcaption>' if legenda else ''
    return f'<figure class="fig" style="width:{w}mm"><div class="anot" style="width:{w}mm;height:{h}mm"><img src="{url(rel)}" alt="">{"".join(out)}</div>{cap}</figure>'

def leg(itens):
    """Lista numerada que acompanha as marcas: [(n, título, texto[, 'azul'])]."""
    li = []
    for it in itens:
        n, t, d = it[:3]; cl = it[3] if len(it) > 3 else ''
        li.append(f'<li><i class="{cl}">{n}</i><span><b>{t}</b>{d}</span></li>')
    return f'<ul class="leg">{"".join(li)}</ul>'

def tabela(cabec, linhas, classe='', larguras=None):
    cols = ''
    if larguras: cols = '<colgroup>' + ''.join(f'<col style="width:{x}">' for x in larguras) + '</colgroup>'
    th = ''.join(f'<th>{c}</th>' for c in cabec)
    tr = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in l) + '</tr>' for l in linhas)
    return f'<table class="tbl {classe}">{cols}<thead><tr>{th}</tr></thead><tbody>{tr}</tbody></table>'

def st(tipo):
    m = {'ok': ('st--ok', 'Implementado no protótipo'), 'dir': ('st--dir', 'Diretriz de design aprovada'), 'pend': ('st--pend', 'Pendente de implementação'),
         'int': ('st--int', 'Dependente de integração'), 'val': ('st--val', 'Necessita validação')}
    c, t = m[tipo]
    return f'<span class="st {c}">{t}</span>'

def sw(hexa):
    return f'<i class="sw" style="background:{hexa}"></i>'

def contraste(a, b):
    def lum(h):
        h = h.lstrip('#'); r, g, bb = (int(h[i:i + 2], 16) / 255 for i in (0, 2, 4))
        f = lambda v: v / 12.92 if v <= 0.03928 else ((v + 0.055) / 1.055) ** 2.4
        return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(bb)
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)

def montar(css_rel='../CSS/manual.css'):
    total = len(PAGINAS)
    html = '\n'.join(p.replace('{TOTAL}', f'{total:03d}') for p in PAGINAS)
    return f'''<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<title>Manual de Direção Visual — E-commerce Grupo Hotwork Brasil</title>
<meta name="author" content="Grupo Hotwork Brasil — Departamento de Marketing">
<meta name="description" content="Design Handoff do e-commerce industrial: direção de arte, UX/UI e experiência digital.">
<link rel="stylesheet" href="{css_rel}">
</head>
<body>
{html}
</body>
</html>
'''
