#!/usr/bin/env python3
"""Gera os design tokens (JSON + CSS) e a tabela de cores da Direção Visual.

Fonte: assets/css/tokens.css e valores literais encontrados em global.css,
componentes.css, ecommerce.css e movimento.css (versão de 02/12/2026).
Nenhuma cor foi criada para esta documentação.
"""
import json, re
from pathlib import Path

PROJ = Path(__file__).resolve().parents[4]
DV = PROJ / 'Direção Visual'
tokens_css = (PROJ / 'assets/css/tokens.css').read_text(encoding='utf-8')

# Variáveis declaradas em :root (primeiro bloco)
raiz = tokens_css.split(':root {', 1)[1].split('\n}', 1)[0]
VARS = {m.group(1): m.group(2).strip() for m in re.finditer(r'--(hw-[\w-]+):\s*([^;]+);', raiz)}

def rgb(hexa):
    h = hexa.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

# grupo, nome funcional, valor, variável (ou "literal"), função, aplicação
CORES = [
 # Institucionais
 ('Institucionais', 'Vermelho da marca', '#bf3131', '--hw-brand-primary', 'Vermelho institucional (certificações ISO no header)', 'Certificações do header; ícone do botão "Todos os Produtos"; contorno de foco sobre superfícies claras; ícone dos links no painel claro; hover dos links do footer'),
 ('Institucionais', 'Vermelho de ação', '#c73636', '--hw-red', 'Cor primária de ação: comprar', 'Botão primário, "Adicionar ao carrinho", botão do carrinho na barra, contador do header, barra do nicho ativo, sublinhado do item ativo do menu, caixa marcada do filtro'),
 ('Institucionais', 'Azul técnico', '#3a8cc8', '--hw-blue', 'Hover e foco: resposta da interface', 'Fundo de hover dos botões vermelhos e claros, foco dos campos, marcador da categoria Elétrica, barra lateral da faixa de chamada'),
 # Destaque
 ('Destaque', 'Vermelho brilhante', '#e04442', '--hw-red-bright', 'Marcadores e sinais de atenção sobre fundo escuro', 'Quadrado do eyebrow, "R$" dos preços, marcador da etapa atual, barra do resumo de erros, hover dos links do menu, contagem nos grupos de filtro'),
 ('Destaque', 'Laranja', '#f05a28', '--hw-orange', 'Marcador de categoria', 'Quadrado da categoria Suprimentos Gerais (cards e abas)'),
 ('Destaque', 'Azul claro', '#b9dcf4', '--hw-blue-light', 'Ícones e ações secundárias em mono sobre escuro', 'Ícones da barra (busca, filtros), links mono ("Limpar filtros", "Ficha técnica completa"), marcador da categoria Instrumentação e Controle'),
 ('Destaque', 'Azul profundo', '#1d6f9f', '--hw-blue-deep', 'Estado pressionado', 'Fundo do botão "Adicionar ao carrinho" pressionado; ponto final do gradiente da faixa de chamada'),
 ('Destaque', 'Azul tinta', '#21658d', '--hw-blue-ink', 'Texto de ação sobre o footer claro', 'Botão "Fale conosco" do footer'),
 # Fundos
 ('Fundos', 'Fundo profundo', '#080d11', '--hw-bg-deep', 'Fundo mais escuro', 'Hero, página de produto (coluna de informações), relacionados'),
 ('Fundos', 'Fundo do header', '#0b1014', '--hw-bg-header', 'Fundo principal do marketplace e dos painéis; tinta sobre superfícies claras', 'Header após rolagem, seção do marketplace, painéis laterais, texto e moldura dos cards de nicho, botão "Todos os Produtos"'),
 ('Fundos', 'Superfície', '#111a20', '--hw-surface', 'Superfície alternada', 'Faixa de abas da barra, ficha técnica, rodapé do painel de filtros'),
 ('Fundos', 'Papel', '#f2f4f4', '--hw-paper-2', 'Fundo claro de seção', 'Seção de escolha de nichos, painel de resumo do carrinho/checkout'),
 # Cards
 ('Cards', 'Superfície elevada', '#16212a', '--hw-surface-raised', 'Superfície dos cards e da barra de ferramentas', 'Card de produto (repouso), barra de busca/filtros'),
 ('Cards', 'Card em hover', '#1a2731', 'literal (movimento.css)', 'Superfície do card sob o cursor', 'Card de produto em hover (desktop com mouse)'),
 ('Cards', 'Superfície de fotografia', '#f5f7f6', '--hw-paper', 'Fundo padrão atrás das fotografias', 'Usado quando o produto não tem cor de fundo própria (--fundo); cada fotografia tem sua cor de fundo medida no JSON'),
 ('Cards', 'Card de nicho (padrão)', '#e6e8e8', 'literal (ecommerce.css)', 'Fundo de reserva do card de nicho', 'Cada nicho usa a cor medida da sua fotografia: Elétrica #e0dfe2, Suprimentos #f1eff0, Instrumentação #e6e5e5'),
 # Textos
 ('Textos principais', 'Texto', '#f2f5f4', '--hw-text', 'Texto corrido sobre escuro', 'Parágrafos, valores das especificações, campos'),
 ('Textos principais', 'Texto forte', '#f5f8f8', '--hw-text-strong', 'Títulos e eyebrows sobre escuro', 'Eyebrow, texto do hero, faixa de chamada'),
 ('Textos principais', 'Branco', '#ffffff', 'literal', 'Máximo contraste', 'Nomes de produto, preços, botões vermelhos, estados ativos'),
 ('Textos principais', 'Tinta', '#17252d', '--hw-ink', 'Texto sobre superfícies claras', 'Footer, painel de resumo, títulos de seção clara'),
 ('Textos secundários', 'Texto atenuado', '#b6c2c7', '--hw-muted', 'Informação secundária sobre escuro', 'Rótulos mono, contagens, metadados, links inativos'),
 ('Textos secundários', 'Contexto da marca', '#b8c5ca', 'literal (global.css)', 'Subtítulo do bloco de marca', '"Ecossistema industrial" e separadores no header'),
 ('Textos secundários', 'Tinta atenuada', '#52646b', '--hw-ink-muted', 'Informação secundária sobre claro', 'Footer, rótulos do resumo, legendas sobre papel'),
 # Botões
 ('Botões', 'Botão claro', '#f4f7f6', 'literal (global.css)', 'Fundo do botão claro e da opção escolhida', 'Botão "Ver meu carrinho" da faixa vermelha, hover do botão outline, opção selecionada na página de produto'),
 # Estados
 ('Confirmações', 'Sucesso', '#4cc38a', '--hw-success', 'Confirmação de ação', 'Botão em "Adicionado", selo "No carrinho"'),
 ('Confirmações', 'Texto sobre sucesso', '#06281a', 'literal', 'Texto/ícone sobre o verde', 'Rótulo "Adicionado" e selo'),
 ('Erros', 'Erro', '#ff8f8a', '--hw-error', 'Mensagens e contorno de erro', 'Campos inválidos, links do resumo de erros'),
 ('Externos', 'WhatsApp (demonstrativo)', '#25d366', 'literal (global.css)', 'Cor da marca WhatsApp no botão flutuante', 'Botão flutuante demonstrativo — não faz parte da paleta Hotwork'),
]

TRANSPARENCIAS = [
 ('Bordas', 'Linha', 'rgb(235 241 241 / 20%)', '--hw-line', 'Divisórias e bordas padrão sobre escuro'),
 ('Bordas', 'Linha suave', 'rgb(235 241 241 / 12%)', '--hw-line-soft', 'Divisórias internas (barra, especificações do card, filtros)'),
 ('Bordas', 'Linha forte', 'rgb(255 255 255 / 62%)', '--hw-line-strong', 'Borda dos botões outline, do carrinho do header e do "Fale conosco"'),
 ('Bordas', 'Linha sobre claro', 'rgb(23 37 45 / 16%)', '--hw-ink-line', 'Divisórias no footer e no painel de resumo'),
 ('Overlays', 'Overlay de painel', 'rgb(5 10 13 / 78%)', 'literal (movimento.css)', 'Escurece a página atrás do mini carrinho e dos filtros'),
 ('Overlays', 'Fundo do lightbox', 'rgb(5 10 13 / 96%)', 'literal (movimento.css)', 'Fundo da ampliação de fotografia'),
 ('Overlays', 'Etiqueta "Ampliar"', 'rgb(11 16 20 / 88%)', 'literal (ecommerce.css)', 'Indicador de ampliação sobre a fotografia'),
 ('Overlays', 'Barra fixa de compra (celular)', 'rgb(11 16 20 / 96%)', 'literal (ecommerce.css)', 'Barra inferior da página de produto em até 600 px'),
 ('Estados ativos', 'Hover azul', 'rgb(58 140 200 / 18%)', 'literal', 'Fundo de hover do botão Filtros e dos botões de ícone'),
 ('Estados ativos', 'Hover da quantidade', 'rgb(58 140 200 / 20%)', 'literal', 'Hover dos botões − e +'),
 ('Estados ativos', 'Etiqueta de filtro', 'rgb(58 140 200 / 16%)', 'literal', 'Fundo das etiquetas de filtros ativos (borda a 55%)'),
 ('Estados ativos', 'Campo em foco', 'rgb(58 140 200 / 8%)', 'literal', 'Fundo dos campos em foco e das notas informativas'),
 ('Estados ativos', 'Pagamento escolhido', 'rgb(199 54 54 / 14%)', 'literal', 'Fundo da forma de pagamento selecionada'),
 ('Erros', 'Fundo do resumo de erros', 'rgb(224 68 66 / 12%)', 'literal', 'Caixa de erros do checkout'),
 ('Elementos desabilitados', 'Desabilitado', 'opacity: .45', '.hw-btn[disabled]', 'Botões desabilitados ficam a 45% de opacidade, sem sombra'),
 ('Elementos desabilitados', 'Quantidade mínima', 'opacity: .3', '.hw-qty button[disabled]', 'Botão "−" quando a quantidade é 1'),
 ('Elementos desabilitados', 'Nicho não selecionado', 'rgb(11 16 20 / 42%)', 'literal', 'Texto dos nichos que recuam quando outro está selecionado (foto a 45% e em tons de cinza)'),
]

GRADIENTES = [
 ('hero-overlay', '--hw-grad-hero-overlay', VARS['hw-grad-hero-overlay'], 'Overlay sobre a fotografia do hero: escurece a esquerda (texto) e a base', 'Em uso'),
 ('faixa-de-chamada', '--hw-grad-contact', VARS['hw-grad-contact'], 'Faixa vermelha "Precisa de ajuda técnica?" no fim da página Produtos', 'Em uso'),
 ('footer', '--hw-grad-footer', VARS['hw-grad-footer'], 'Fundo do footer claro', 'Em uso'),
 ('brilho-azul', '--hw-glow-blue', VARS['hw-glow-blue'], 'Brilho radial no canto superior direito do marketplace e da coluna de informações do produto', 'Em uso'),
 ('prova', '--hw-grad-proof', VARS['hw-grad-proof'], 'Previsto para o cabeçalho das páginas internas; anulado pela revisão v2 (background: none)', 'Definido, sem efeito visível'),
 ('brilho-vermelho', '--hw-glow-red', VARS['hw-glow-red'], 'Herdado do site institucional', 'Definido, não utilizado'),
 ('card', '--hw-grad-card', VARS['hw-grad-card'], 'Herdado do site institucional', 'Definido, não utilizado'),
 ('card-hover', '--hw-grad-card-hover', VARS['hw-grad-card-hover'], 'Herdado do site institucional', 'Definido, não utilizado'),
 ('mascara-nicho', 'literal (ecommerce.css)', 'radial-gradient(closest-side, #000 72%, transparent 100%)', 'Máscara que funde a fotografia do nicho com o fundo do card (mask-image)', 'Em uso'),
 ('mascara-palco', 'literal (ecommerce.css)', 'linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent) + linear-gradient(transparent, #000 6%, #000 94%, transparent)', 'Máscara que funde as bordas da fotografia com o palco da página de produto', 'Em uso'),
]

def ms(v): return v.strip()
tokens = {
  '$schema': 'Design tokens — E-commerce Grupo Hotwork Brasil (protótipo, 02/12/2026)',
  'fonte': 'assets/css/tokens.css + literais de global.css, componentes.css, ecommerce.css e movimento.css',
  'cor': {c[1]: {'valor': c[2], 'rgb': 'rgb(%d, %d, %d)' % rgb(c[2]), 'variavel': c[3], 'grupo': c[0], 'funcao': c[4], 'aplicacao': c[5]} for c in CORES},
  'transparencia': {t[1]: {'valor': t[2], 'variavel': t[3], 'grupo': t[0], 'funcao': t[4]} for t in TRANSPARENCIAS},
  'gradiente': {g[0]: {'variavel': g[1], 'valor': g[2], 'uso': g[3], 'status': g[4]} for g in GRADIENTES},
  'tipografia': {
    'familia': {'display': VARS['hw-font-display'], 'texto': VARS['hw-font-body'], 'interface': VARS['hw-font-ui'], 'mono': VARS['hw-font-mono']},
    'tamanho': {k.replace('hw-fs-', ''): v for k, v in VARS.items() if k.startswith('hw-fs-')},
    'altura-de-linha': {'display': VARS['hw-lh-display'], 'texto': VARS['hw-lh-body']},
    'espacamento-entre-letras': {k.replace('hw-ls-', ''): v for k, v in VARS.items() if k.startswith('hw-ls-')},
    'pesos-em-uso': {'Manrope': [400, 500, 600, 700, 800], 'DM Mono': [400], 'display': [800]},
  },
  'layout': {
    'container': {'padrao': VARS['hw-container'], '>=1600px': '1440px'},
    'margem-lateral-total (gutter)': {'padrao': VARS['hw-gutter'], '>=1600px': '160px', '<=1100px': '72px', '<=600px': '40px', 'nota': 'cada lado recebe metade (56 / 80 / 36 / 20 px)'},
    'header-altura': {'padrao': VARS['hw-header-h'], '<=920px': '72px'},
    'secao-vertical': {'padrao': VARS['hw-section-y'], '<=920px': '84px', '<=600px': '64px'},
    'secao-vertical-pequena': {'padrao': VARS['hw-section-y-sm'], '<=600px': '52px'},
    'gap-cards-produto': {'padrao': '20px', '<=900px': '14px', '<=560px': '12px'},
    'gap-mosaico-nichos': '6px',
    'colunas-produto': {'>1240px': 4, '901–1240px': 3, '561–900px': 2, '<=560px': '1 (card horizontal)'},
    'controle-altura': {'padrao': VARS['hw-control-h'], 'pequeno': VARS['hw-control-h-sm'], '<=600px': '48px'},
    'raio': {'padrao': VARS['hw-radius'], 'pilula': VARS['hw-radius-pill'], 'nota': 'cantos retos em toda a interface; exceções: botões sociais e WhatsApp (50%)'},
  },
  'borda': {'fina': '1px', 'destaque': '2px (moldura do nicho ativo, botão Todos, foco)', 'barra-de-marcador': '6px (nicho ativo), 5px (faixa de chamada), 3px (resumo de erros), 2px (topo do texto do hero)'},
  'sombra': {
    'barra-de-ferramentas': '0 14px 30px rgb(0 0 0 / 28%)', 'card-hover': '0 22px 40px -14px rgb(0 0 0 / 60%), 0 0 0 1px rgb(58 140 200 / 30%)',
    'botao-primario-hover': '0 12px 26px -12px rgb(58 140 200 / 75%)', 'botao-card-hover': '0 10px 22px -12px rgb(58 140 200 / 80%)',
    'painel-carrinho': VARS['hw-shadow-drawer'], 'painel-filtros': '24px 0 60px rgb(0 0 0 / 45%)', 'notificacao': '0 22px 46px rgb(0 0 0 / 45%)',
    'social-footer': '0 6px 14px rgb(199 54 54 / 28%)', 'whatsapp': '0 12px 26px rgb(7 66 34 / 27%)',
  },
  'opacidade': {'desabilitado': .45, 'quantidade-minima': .3, 'nicho-inativo-foto': .45, 'miniatura-inativa': .7, 'ocupado': .82},
  'camada (z-index)': {k.replace('hw-z-', ''): int(v) for k, v in VARS.items() if k.startswith('hw-z-')},
  'breakpoint': {'1600px (min)': 'container 1440px', '1240px': 'grade 3 colunas; header compacto', '1100px': 'menu responsivo; layouts de 1 coluna no carrinho/checkout', '920px': 'header 72px', '900px': 'grade 2 colunas; barra não fixa; produto em 1 coluna', '860px': 'mosaico de nichos em 1 coluna', '850px': 'footer 2 colunas', '720px': 'etapas compactas', '600px': 'celular: gutter 40px, controles 48px, formulários 1 coluna', '560px': 'card horizontal'},
  'movimento': {
    'curva': {k.replace('hw-ease-', ''): v for k, v in VARS.items() if k.startswith('hw-ease-')},
    'duracao': {k.replace('hw-dur-', ''): (v + 'ms' if v.isdigit() else v) for k, v in VARS.items() if k.startswith('hw-dur-')},
    'intervalo-sequencial': VARS['hw-stagger'], 'elevacao-hover': VARS['hw-lift'],
    'rolagem-ancora': {'pausa-antes': '140ms', 'duracao': 'min(900, 700 + distância × 0,2) ms', 'curva': 'easeInOutCubic (JS)', 'compensacao': 'altura do header + 1px de borda; título do marketplace 40px abaixo (OFFSET_MARKETPLACE = -40)'},
  },
}

out = DV / '07 - Especificações Visuais/Design Tokens'
out.mkdir(parents=True, exist_ok=True)
(out / 'design-tokens.json').write_text(json.dumps(tokens, ensure_ascii=False, indent=2), encoding='utf-8')

# CSS: cópia literal do :root do projeto + literais documentados
lit = '\n'.join(f'  --dv-{re.sub(r"[^a-z0-9]+", "-", c[1].lower().translate(str.maketrans("áâãéêíóôõúç", "aaaeeiooouc"))).strip("-")}: {c[2]}; /* {c[4]} */' for c in CORES if not c[3].startswith('--'))
css = f"""/* Design tokens — E-commerce Grupo Hotwork Brasil (protótipo, 02/12/2026)
   Bloco 1: cópia exata das variáveis de assets/css/tokens.css (fonte de verdade).
   Bloco 2: valores usados literalmente nas folhas de estilo, nomeados aqui
            com o prefixo --dv- apenas para referência (não existem no projeto). */
:root {{{raiz}}}

@media (min-width: 1600px) {{ :root {{ --hw-container: 1440px; --hw-gutter: 160px; }} }}
@media (max-width: 1100px) {{ :root {{ --hw-gutter: 72px; }} }}
@media (max-width: 920px) {{ :root {{ --hw-header-h: 72px; --hw-section-y: 84px; }} }}
@media (max-width: 600px) {{ :root {{ --hw-gutter: 40px; --hw-section-y: 64px; --hw-section-y-sm: 52px; --hw-control-h: 48px; }} }}

/* Literais em uso */
:root {{
{lit}
}}
"""
(out / 'design-tokens.css').write_text(css, encoding='utf-8')

pal = DV / '01 - Identidade Visual/Paleta de Cores'
pal.mkdir(parents=True, exist_ok=True)
def nome_dv(n): return '--dv-' + re.sub(r'[^a-z0-9]+', '-', n.lower().translate(str.maketrans('áâãéêíóôõúç', 'aaaeeiooouc'))).strip('-')
linhas = [f'  {c[3] if c[3].startswith("--") else nome_dv(c[1])}: {c[2]}; /* {c[1]} — {c[4]} */' for c in CORES]
linhas += [f'  {t[3] if t[3].startswith("--") else nome_dv(t[1])}: {t[2]}; /* {t[1]} — {t[4]} */' for t in TRANSPARENCIAS if not t[2].startswith('opacity')]
(pal / 'cores.css').write_text('/* Paleta do e-commerce. Variáveis --hw-* existem em assets/css/tokens.css;\n   --dv-* nomeiam valores usados literalmente no CSS (apenas referência). */\n:root {\n' + '\n'.join(linhas) + '\n}\n', encoding='utf-8')
(pal / 'cores.json').write_text(json.dumps({'cores': tokens['cor'], 'transparencias': tokens['transparencia']}, ensure_ascii=False, indent=2), encoding='utf-8')

dados = DV / '09 - Documentação Editável/Recursos/dados'
(dados / 'paleta.json').write_text(json.dumps({'cores': CORES, 'transparencias': TRANSPARENCIAS, 'gradientes': GRADIENTES, 'vars': VARS}, ensure_ascii=False, indent=1), encoding='utf-8')
print(len(CORES), 'cores,', len(TRANSPARENCIAS), 'transparências,', len(GRADIENTES), 'gradientes')
