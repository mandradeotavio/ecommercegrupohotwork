"""Manual — Parte IV (experiência) e Parte V (implementação)."""
from manual_lib import *
from manual_p1 import parte, PAL

MOV = dados('movimento-medido.json')
ICON = dados('icones.json')
AN = f'{UX}/Animações e Transições'

def gerar():
    parte('IV', 'Experiência', [('25', 'Fluidez, animações e transições'), ('26', 'Jornada do usuário'), ('27', 'Responsividade'), ('28', 'Acessibilidade e usabilidade'), ('29', 'Estados especiais'), ('30', 'Tratamento das imagens')],
          f'{SB}/ancora-nichos-desktop-1440/q03-549ms.png', 'Como a interface se move, se adapta, responde e se comporta quando algo dá errado.')

    # 25 Movimento -------------------------------------------------------------
    capitulo(25, 'Fluidez, animações e transições', 'IV')
    pagina(corpo(titulo('25 · Movimento', 'Movimento que explica', 'o que aconteceu.', 'Durações e curvas centralizadas em tokens.css; animações usam só transform e opacity (exceto o colapso de altura na remoção). O movimento comunica continuidade sem deixar a navegação lenta.') + f'''
      <div class="row fill"><div class="col" style="width:122mm">{tabela(['Token', 'Valor', 'Uso'], [
        ['--hw-ease-out', 'cubic-bezier(.22, 1, .36, 1)', 'entradas, hover, deslocamentos (curva do institucional)'], ['--hw-ease-in-out', 'cubic-bezier(.65, .05, .36, 1)', 'fechamentos, trocas com ida e volta'], ['--hw-ease-in', 'cubic-bezier(.55, 0, .75, .25)', 'saídas e remoções'], ['--hw-ease-press', 'cubic-bezier(.3, 0, .2, 1)', 'resposta ao clique/toque'],
        ['--hw-dur-micro', '170 ms', 'ícones, contadores'], ['--hw-dur-hover', '220 ms', 'botões, links, cor e contorno'], ['--hw-dur-enter', '360 ms', 'entrada de componentes e cards'], ['--hw-dur-exit', '260 ms', 'saídas (mais curtas que entradas)'], ['--hw-dur-drawer', '420 ms', 'painéis e modais'], ['--hw-dur-image', '700 ms', 'aproximação lenta de fotos'], ['--hw-dur-page', '320 ms', 'transição entre páginas'], ['--hw-dur-scroll-min / max', '700 / 900', 'rolagem por âncora (lido pelo JS)'], ['--hw-stagger', '38 ms', 'intervalo entre cards'], ['--hw-lift', '−4 px', 'elevação do card']], 'tbl--tight', ['30%', '30%', '40%'])}</div>
        <div class="col fill"><div class="nota"><b>Princípios</b><ul class="lista-k" style="margin-top:1.4mm"><li>Entrar devagar, sair rápido (360 ms × 260 ms).</li><li>Nada anima sem motivo: cada movimento confirma uma ação ou mostra para onde algo foi.</li><li>Valores atualizam antes de a animação terminar (total do carrinho muda já).</li><li>Rolagem por âncora interrompível pelo usuário.</li><li>Sem desfoque de tela inteira: derrubava a taxa de quadros (~11 fps com blur, ~55 fps sem, no navegador de teste).</li></ul></div>
        <div class="nota nota--escura"><b>prefers-reduced-motion</b>Todas as animações e transições caem para 0,01 ms; rolagem por âncora vira salto; transição entre páginas é desligada; cards não sobem no hover. Filtros e carrinho continuam funcionando normalmente.</div>
        <h4>Vídeos das interações reais</h4>{tabela(['Arquivo (MP4 · WebM · GIF)', 'Mostra'], [['01-ancora-nichos-desktop', 'nichos → marketplace (3 cliques)'], ['02-ancora-nichos-mobile', 'toque em nicho no celular'], ['03-adicionar-ao-carrinho-e-mini-carrinho', 'compra pelo card, mini carrinho, remoção'], ['04-busca-filtros-e-ordenacao', 'busca, sem resultados, filtro, ordenação'], ['05-produto-galeria-e-transicao', 'transição de página, galeria, lightbox'], ['06-carrinho-e-checkout', 'quantidade, remoção, validação']], 'tbl--tight')}</div></div>'''))
    mt = [
        ['Rolagem por âncora (nichos)', 'clique em nicho / "Todos"', 'scrollTop (JS, rAF)', 'posição atual', 'topo do marketplace − header + 40', '700–900 ms', '140 ms', 'easeInOutCubic', 'igual; header 72 px', 'salto instantâneo'],
        ['Âncoras internas ("Ver catálogo", "Ficha técnica")', 'clique', 'scrollTop (JS)', 'posição atual', 'alvo − header', '700–900 ms', '—', 'easeInOutCubic', 'igual', 'salto'],
        ['Nicho selecionado', 'clique', 'barra scaleY; cor; sombra; foto opacidade/cinza', 'barra 0; demais normais', 'barra 1; demais 42%/45%', '420 / 360 ms', '—', 'ease-out', 'igual', 'instantâneo'],
        ['Entrada dos cards', 'troca de filtro, busca, categoria', 'opacity, translateY', '0 · 16 px', '1 · 0', '360 ms', '38 ms × i (máx. 9) + atraso da rolagem', 'ease-out', 'igual', 'sem animação'],
        ['Reordenação (FLIP)', 'ordenar / filtrar com cards que permanecem', 'transform', 'posição antiga', 'nova posição', '414 ms', '—', 'ease-out', 'igual', 'sem animação'],
        ['Hover do card', 'mouse sobre o card', 'translateY, sombra, fundo; foto scale', '0 · sem sombra', '−4 px · sombra · foto 1,035', '360 / 220 / 700 ms', '—', 'ease-out', 'não ocorre', 'sem deslocamento'],
        ['Botões (hover)', 'mouse', 'fundo, cor, borda, sombra; seta translateX', 'estado base', 'azul / seta +3 px', '220 ms', '—', 'ease-out', '—', 'sem deslocamento da seta'],
        ['Botões (pressionado)', 'clique/toque', 'scale', '1', '.975 (.97 no card)', '80 ms', '—', 'ease-press', 'igual', 'instantâneo'],
        ['Adicionado (card/produto)', 'clique em adicionar', 'fundo, cor; ícone scale; rótulo', 'vermelho', 'verde #4cc38a', '220 / 360 ms', 'volta após 1.700 ms', 'ease-out', 'igual', 'instantâneo'],
        ['Selo "No carrinho"', 'primeira adição', 'translateY, opacity', '−100% · 0', '0 · 1', '360 ms', '—', 'ease-out', 'igual', 'instantâneo'],
        ['Contador do carrinho', 'mudança de quantidade', 'scale; anel (box-shadow)', '1', '1,28 → 1 · anel 12 px', '360 / 700 ms', '—', 'ease-out', 'igual', 'instantâneo'],
        ['Valores (subtotal, total, contagem)', 'mudança', 'opacity, translateY', '.25 · 5 px', '1 · 0', '360 ms', '—', 'ease-out', 'igual', 'instantâneo'],
        ['Mini carrinho / filtros (abrir)', 'clique', 'translateX; overlay opacity', '±100% · 0', '0 · 1', '420 ms', '—', 'ease-out', 'tela cheia', 'instantâneo'],
        ['Mini carrinho / filtros (fechar)', '×, Esc, overlay', 'translateX; opacity', '0 · 1', '±100% · 0', '340 ms', '—', 'ease-in-out', 'igual', 'instantâneo'],
        ['Itens do mini carrinho', 'abertura', 'opacity, translateX', '0 · 18 px', '1 · 0', '360 ms', '110 + 45 ms × i', 'ease-out', 'igual', 'sem animação'],
        ['Remoção de item', '"Remover"', 'opacity + translateX; depois altura', '1 · 0', '0 · −14 px; altura 0', '156 + 260 ms', '—', 'ease-in → ease-in-out', 'igual', 'remoção imediata'],
        ['Notificação', 'produto adicionado', 'opacity, translateY, scale / translateX', '0 · −12 px · .98', '1 · 0 · 1', '360 ms (sai 260)', 'fecha após 6 s', 'ease-out', 'canto superior, 20 px', 'instantâneo'],
        ['Etiquetas de filtro', 'filtro aplicado', 'opacity, scale', '0 · .94', '1 · 1', '360 ms', '—', 'ease-out', 'igual', 'sem animação'],
        ['Galeria (troca de foto)', 'miniatura', 'opacity, scale', '1', '0 · .985 → nova', '180 ms + 220 ms', '—', 'ease-out', 'igual', 'troca direta'],
        ['Lightbox', 'clique na foto', 'fundo opacity; imagem translateY + scale', '0 · 24 px · .965', '1 · 0 · 1', '420 ms', '—', 'ease-out', 'compacto', 'instantâneo'],
        ['Abas da ficha', 'clique/teclado', 'opacity, translateY', '0 · 10 px', '1 · 0', '420 ms', '—', 'ease-out', 'igual', 'instantâneo'],
        ['Transição entre páginas', 'navegação interna', 'View Transition: página sai/entra; header fixo', '1 / 0 · 14 px', '0 / 1 · 0', '200 / 320 ms', '—', 'ease-in / ease-out', 'igual', 'desligada'],
        ['Entrada de conteúdo (fallback)', 'carregamento de produto/carrinho/checkout', 'opacity, translateY', '0 · 12 px', '1 · 0', '360 ms', 'ficha +60 ms', 'ease-out', 'igual', 'sem animação'],
        ['Revelação de seção', 'elemento entra na tela', 'opacity, translateY', '0 · 20 px', '1 · 0', '650 ms', '80 ms entre nichos', 'ease-out', 'igual', 'visível de imediato'],
    ]
    cab = ['Componente', 'Evento', 'Propriedades', 'Inicial', 'Final', 'Duração', 'Delay', 'Curva', 'Celular', 'Movimento reduzido']
    lw = ['13%', '11%', '13%', '9%', '11%', '8%', '10%', '8%', '8%', '9%']
    for i, bloco in enumerate([mt[:12], mt[12:]]):
        pagina(corpo(titulo('25 · Movimento', 'Tabela de motion design', f'({i + 1}/2).') + tabela(cab, bloco, 'tbl--tight', lw) + '<p class="small">Fontes: tokens.css, movimento.css, componentes.css, ecommerce.css, global.js (HW.rolarPara, HW.renderizarGrade, HW.colapsar, HW.trocarTexto), carrinho.js e produto.js.</p>'))
    hc = {x['arq']: x for x in MOV['hover-card']}; ec = {x['arq']: x for x in MOV['entrada-cards-troca-de-aba']}
    pagina(corpo(titulo('25 · Movimento', 'Sequências', 'de quadros.') + '<h4>Hover do card (2×)</h4><div class="g6">' + ''.join(fig(f'{SB}/hover-card/{a}', f"<b>{'antes' if hc[a]['t'] < 0 else str(hc[a]['t']) + ' ms'}</b>", h=56) for a in ['q00-antes.png', 'q01-12ms.png', 'q02-178ms.png', 'q03-315ms.png', 'q04-439ms.png', 'q06-761ms.png']) + '</div><h4>Troca de categoria pelas abas: filtragem + entrada sequencial</h4><div class="g5">' + ''.join(fig(f'{SB}/entrada-cards-troca-de-aba/{a}', f"<b>{'antes' if ec[a]['t'] < 0 else str(ec[a]['t']) + ' ms'}</b> · {ec[a]['y']} px", h=32) for a in ['q00-antes.png', 'q01-88ms.png', 'q02-282ms.png', 'q03-485ms.png', 'q04-734ms.png']) + '</div><p class="small">Quadros extraídos da interação real em Chromium (1440 × 900). Pastas: 06 - Experiência do Usuário/Storyboards de Interação/quadros.</p>'))

    # 26 Jornada ---------------------------------------------------------------
    capitulo(26, 'Jornada do usuário', 'IV')
    pagina(corpo(titulo('26 · Jornada', 'Fluxo principal', 'de compra.') + fig(f'{UX}/User Flow/jornada-principal.png', '<b>User flow</b> · vermelho = ação do usuário · azul = resposta da interface · SVG e PNG em 06 - Experiência do Usuário/User Flow', h=150, classe='ph--clean')))
    pagina(corpo(titulo('26 · Jornada', 'Fluxos', 'alternativos.') + fig(f'{UX}/Jornada de Compra/fluxos-alternativos.png', '<b>Fluxos alternativos</b> · adicionar pelo card, alterar categoria, busca sem resultados, limpar filtros, voltar ao marketplace, quantidade, remoção, continuar comprando, comprar agora', h=150, classe='ph--clean')))

    # 27 Responsividade ----------------------------------------------------------
    capitulo(27, 'Responsividade', 'IV')
    W = [(1920, 'Desktop'), (1440, 'Desktop'), (1280, 'Desktop'), (1024, 'Tablet'), (768, 'Tablet'), (430, 'Mobile'), (375, 'Mobile')]
    def linha_resp(nome, h):
        return '<div class="row" style="gap:2.5mm;align-items:flex-end">' + ''.join(fig(f'{L}/{p}/{nome}-{w}.png', f'<b>{w}</b>', h=h, w=round(h * min(w, 1920) / (1080 if w >= 1920 else 900 if w >= 1440 else 800 if w >= 1280 else 768 if w >= 1024 else 1024 if w >= 768 else 932 if w >= 430 else 812), 1)) for w, p in W) + '</div>'
    pagina(corpo(titulo('27 · Responsividade', 'Sete larguras,', 'primeira dobra.') + linha_resp('produtos-primeira-dobra', 44) + linha_resp('marketplace-filtrado-eletrica', 44) + '<p class="small">Capturas em viewport real (sem redimensionar o layout). Linha 1: entrada da página Produtos. Linha 2: marketplace após clicar em Elétrica.</p>'))
    pagina(corpo(titulo('27 · Responsividade', 'Produto, carrinho', 'e checkout.') + linha_resp('produto-primeira-dobra', 40) + linha_resp('mini-carrinho-aberto', 40) + linha_resp('filtros-abertos', 40)))
    pagina(corpo(titulo('27 · Responsividade', 'O que muda', 'em cada faixa.') + f'''<div class="row fill"><div class="col fill">{tabela(['Elemento', '≥ 1241', '1101–1240', '901–1100', '601–900', '≤ 600'], [
        ['Cards por linha', '4', '3', '3', '2', '1 horizontal (≤ 560)'], ['Nichos', 'mosaico 2 colunas', 'igual', 'igual', '1 coluna (≤ 860)', '1 coluna'], ['Título (display)', 'clamp até 78–92 px', 'reduz com vw', 'reduz', 'reduz', 'mínimo do clamp'],
        ['Header', 'navegação completa + certificações', 'sem certificações', 'menu hambúrguer', 'header 72 px (≤ 920)', 'sem contexto da marca; símbolo 54 px'], ['Barra do marketplace', 'fixa, 1 linha, com total', 'fixa, sem total', 'fixa', 'estática, em 2 linhas, sem grade/lista', 'busca em linha inteira'],
        ['Filtros', 'painel 400 px', 'igual', 'igual', 'igual', 'tela cheia'], ['Produto', 'foto em meia tela (sticky)', 'igual', 'ficha em 1 coluna', 'foto quadrada no topo', 'barra de compra fixa'], ['Carrinho / checkout', 'lista + resumo 372 px', 'igual', 'resumo abaixo', 'igual', 'item compacto; formulário 1 coluna'],
        ['Footer', '4 colunas', 'igual', 'igual', '2 colunas (≤ 850)', '2 colunas; alvos de 44 px'], ['WhatsApp', '64 px', 'igual', 'igual', 'igual', '57 px; sobe com a barra de compra']], 'tbl--tight', ['18%', '18%', '15%', '15%', '17%', '17%'])}</div>
      <div class="col" style="width:78mm"><div class="nota nota--verde"><b>Resultado dos testes</b>5 páginas × 7 larguras sem overflow horizontal, elementos fora da tela ou textos cortados (ferramentas/teste_responsivo.mjs). {st('ok')}</div>
      <div class="nota nota--vermelha"><b>Pendências responsivas</b><ul class="lista-k" style="margin-top:1mm"><li>Títulos em display dependem do sistema operacional (Impact × sans-serif): a largura das linhas muda. {st('val')}</li><li>Testado em emulação de celular no Chromium, sem aparelho físico, Safari ou Firefox. {st('val')}</li></ul></div></div></div>'''))

    # 28 Acessibilidade -----------------------------------------------------------
    capitulo(28, 'Acessibilidade e usabilidade', 'IV')
    pagina(corpo(titulo('28 · Acessibilidade', 'O que foi implementado', 'e o que falta verificar.', 'Nenhuma conformidade com WCAG é declarada: a verificação foi estrutural (papéis, rótulos, foco e teclado) por testes automatizados, sem auditoria com leitores de tela ou usuários.') + tabela(['Requisito', 'Situação no protótipo', 'Status'], [
        ['Navegação por teclado', 'Link "Ir para o conteúdo" é o primeiro foco; todos os controles são botões/links reais; abas com setas, Home e End', st('ok')],
        ['Estados de foco', 'Contorno 2 px #f2f5f4 (escuro) ou #bf3131 (claro), afastamento 3 px; card inteiro recebe contorno quando o link interno tem foco', st('ok')],
        ['Painéis e modais', 'role="dialog", foco interno ao abrir, foco preso, Esc fecha e devolve o foco ao botão de origem; página não rola por trás', st('ok')],
        ['Estados comunicados', 'aria-pressed em nichos, abas, "Todos" e grade/lista; aria-busy no envio; contagem em região viva', st('ok')],
        ['Textos alternativos', 'Fotos de produto com alt descritivo; imagens decorativas com alt vazio; ícones com aria-hidden', st('ok')],
        ['Rótulos e erros', 'Todo campo com label; erro ligado ao campo (aria-describedby) e resumo de erros com foco e links', st('ok')],
        ['Áreas de toque', 'Controles de 44–53 px (48 no celular); links do footer com 44 px no celular', st('ok')],
        ['Hierarquia de títulos', 'h1 por página; seções com h2 (o da escolha de nichos é visualmente oculto)', st('ok')],
        ['Movimento reduzido', 'prefers-reduced-motion respeitado em CSS e JS', st('ok')],
        ['Não depender só de cor', 'Categoria tem nome além do marcador; seleção usa barra, moldura e texto; erro tem mensagem textual', st('ok')],
        ['Contraste', 'Pares principais calculados (capítulo 04); rótulos de 9 px em DM Mono exigem validação de legibilidade', st('val')],
        ['Leitores de tela', 'Não testado com NVDA, VoiceOver ou TalkBack', st('val')],
        ['Zoom e texto ampliado', 'Não testado a 200%', st('val')],
    ], '', ['22%', '62%', '16%'])))

    # 29 Estados especiais ---------------------------------------------------------
    capitulo(29, 'Estados especiais', 'IV')
    E = f'{UX}/Estados das Interfaces'
    pagina(corpo(titulo('29 · Estados especiais', 'Quando algo', 'sai do fluxo.') + f'''
      <div class="g4">{fig(E + '/busca-sem-resultados-1440.png', '<b>Nenhum produto encontrado</b> · implementado', h=40)}{fig(E + '/carrinho-vazio-1440.png', '<b>Carrinho vazio</b> · implementado', h=40)}{fig(E + '/formulario-invalido-1440.png', '<b>Formulário inválido</b> · implementado', h=40)}{fig(E + '/produto-inexistente-1440.png', '<b>Produto inexistente</b> · implementado', h=40)}</div>
      <div class="g4">{fig(E + '/erro-ao-carregar-catalogo-1440.png', '<b>Erro ao carregar o catálogo</b> · implementado, mas a mensagem ocupa uma coluna da grade', h=40)}{fig(E + '/carregando-catalogo-1440.png', '<b>Carregando</b> · não há indicador: grade vazia', h=40)}{fig(E + '/card-sem-fotografia.png', '<b>Imagem indisponível</b> · etiqueta quase invisível', h=40)}{fig(E + '/confirmacao-sem-pedido-1440.png', '<b>Confirmação sem pedido</b> · implementado', h=40)}</div>
      {tabela(['Estado', 'Situação', 'Status'], [['Erro de carregamento (catálogo/produto)', 'Mensagem existe; no marketplace deve ocupar a largura total da grade e o mosaico de nichos fica vazio', st('pend')], ['Carregando', 'Sem esqueleto ou indicador; altura do mosaico é reservada', st('pend')], ['Imagem indisponível', 'Card mostra a etiqueta "Imagem indisponível" sem espaçamento e com baixo contraste; não trata falha de download da foto', st('pend')], ['Produto indisponível / sem estoque', 'Não existe no protótipo (estoque e disponibilidade = null)', st('int')], ['Falha na finalização', 'Não existe (envio é simulado e sempre conclui)', st('int')], ['Confirmação de ação', 'Botão "Adicionado", contador, notificação, "tick" de valores', st('ok')]], 'tbl--tight', ['26%', '58%', '16%'])}
      <p class="small">Estados de erro e carregamento foram capturados bloqueando ou atrasando a requisição do JSON no navegador de teste; os arquivos do projeto não foram alterados.</p>'''))

    # 30 Imagens -----------------------------------------------------------------
    capitulo(30, 'Tratamento das imagens', 'IV')
    P = '02 - Imagens/Produtos'
    ex = [('Elétrica/008-contator-tripolar-de-potencia-65a/01-600.webp', 'Contator 65A'), ('Elétrica/003-cabo-de-alimentacao-flexivel-4x35mm2/01-600.webp', 'Cabo 4×35'), ('Suprimentos Gerais/011-maquina-de-arquear-manual-catraca/01-600.webp', 'Máquina de arquear'), ('Suprimentos Gerais/016-micanga-ceramica-de-corpo-principal/01-600.webp', 'Miçanga cerâmica'), ('Instrumentação e Controle/002-registrador-grafico/01-600.webp', 'Registrador'), ('Instrumentação e Controle/024-unidade-de-solda-de-termopar-tau/01-600.webp', 'Solda de termopar')]
    pagina(corpo(titulo('30 · Imagens', 'Fotografias oficiais,', 'tratadas com respeito.', 'Todas as fotos de produto vêm do catálogo antigo (hotworkbrasil.com.br). Não há imagens de banco nem geradas. O produto é sempre mostrado inteiro, sobre a cor de fundo medida na própria foto.') + '<div class="g6">' + ''.join(fig(f'{P}/{a}', f'<b>{b}</b>', h=34) for a, b in ex) + '</div>' + tabela(['Aspecto', 'Padrão'], [
        ['Origem', 'PNG/JPG originais do catálogo antigo (cópias em 02 - Imagens/Produtos/…/original-*.png)'], ['Organização', '02 - Imagens/Produtos/<categoria>/<código>-<slug>/01.webp, 01-600.webp…; no projeto: assets/images/produtos/<categoria>/<código>-<slug>/'],
        ['Dimensões', 'Versão ampliada 1080 × 1080 (uma foto 1438 × 1093); miniatura 600 px — WebP'], ['Proporção e enquadramento', 'Superfície 1:1; object-fit: contain; nenhuma foto é recortada ou distorcida'],
        ['Superfície de fundo', 'Cor média das bordas de cada foto, gravada no JSON (imagens[].fundo) e aplicada como --fundo'], ['Hover', 'Card: 1,035× em 700 ms · nicho: 1,05× · palco: 1,03× · carrinho: 1,05×'],
        ['Galeria e miniaturas', 'Palco com máscara que funde as bordas; miniaturas 60 px (52 no celular); lightbox com fundo 96%'], ['Otimização', 'Miniaturas somam ~760 KB e ampliadas ~2,4 MB; loading="lazy" nos cards; decoding async; desempenho em produção não medido'],
        ['Nichos e hero', 'Nicho usa a foto de um produto real com máscara radial; hero usa a foto institucional hotwork-plant.jpg (1350 × 479) com overlay'],
    ], 'tbl--tight', ['20%', '80%'])))

    # ===================================================== PARTE V
    parte('V', 'Implementação', [('31', 'Design tokens'), ('32', 'Inventário de componentes'), ('33', 'Mapeamento dos arquivos'), ('34', 'Responsabilidades: Marketing e TI'), ('35', 'Diretrizes que devem ser preservadas'), ('36', 'Checklist de implementação e homologação'), ('37', 'Pendências e limitações'), ('38', 'Conteúdo da entrega')],
          f'{C}/Cards de Produtos/grade-de-produtos-4-colunas-1440.png', 'Referências diretas para o TI: tokens, componentes, arquivos, escopo, checklist e pendências.')

    # 31 Tokens -----------------------------------------------------------------
    capitulo(31, 'Design tokens', 'V')
    v = PAL['vars']
    pagina(corpo(titulo('31 · Design tokens', 'Resumo dos', 'principais tokens.', 'Arquivos completos: 07 - Especificações Visuais/Design Tokens/design-tokens.json e design-tokens.css (cópia exata do :root do projeto + valores literais nomeados).') + f'''<div class="g3 fill">
      <div>{tabela(['Cor', 'Valor'], [[f'{sw(v[k])}<span class="mono">--{k}</span>', v[k]] for k in ['hw-red', 'hw-brand-primary', 'hw-red-bright', 'hw-blue', 'hw-blue-light', 'hw-orange', 'hw-bg-deep', 'hw-bg-header', 'hw-surface', 'hw-surface-raised', 'hw-paper-2', 'hw-paper', 'hw-text', 'hw-muted', 'hw-ink', 'hw-ink-muted', 'hw-success', 'hw-error']], 'tbl--tight')}</div>
      <div>{tabela(['Tipografia', 'Valor'], [[f'<span class="mono">--{k}</span>', esc(v[k])] for k in ['hw-font-display', 'hw-font-body', 'hw-font-mono', 'hw-fs-mega', 'hw-fs-h1', 'hw-fs-h2', 'hw-fs-h3', 'hw-fs-lead', 'hw-fs-body', 'hw-fs-small', 'hw-fs-ui', 'hw-fs-label', 'hw-fs-micro', 'hw-lh-display', 'hw-lh-body', 'hw-ls-eyebrow', 'hw-ls-label']], 'tbl--tight')}</div>
      <div>{tabela(['Layout e movimento', 'Valor'], [[f'<span class="mono">--{k}</span>', esc(v[k])] for k in ['hw-container', 'hw-gutter', 'hw-header-h', 'hw-section-y', 'hw-gap', 'hw-radius', 'hw-control-h', 'hw-control-h-sm', 'hw-shadow-drawer', 'hw-ease-out', 'hw-ease-in-out', 'hw-dur-hover', 'hw-dur-enter', 'hw-dur-exit', 'hw-dur-drawer', 'hw-stagger', 'hw-z-drawer']], 'tbl--tight')}</div></div>
      <p class="small">Como usar: importe design-tokens.css (ou mapeie design-tokens.json para o sistema de temas escolhido). Os nomes --hw-* são os mesmos do protótipo, o que facilita comparar a implementação com a referência.</p>'''))

    # 32 Inventário -------------------------------------------------------------
    capitulo(32, 'Inventário de componentes', 'V')
    comp = [
        ('Header', 'Header/header-apos-rolagem-1440.png', 'todas', 'global.js (injeção) · global.css', '.hw-header, .hw-nav, .hw-cart-btn', 'transparente · sólido · menu aberto · contador', 'menu ≤ 1100'),
        ('Hero', 'Hero/hero-desktop-1440.png', 'Produtos', 'index.html · ecommerce.css', '.pr-hero, __copy, __foot, __cue', 'chamada hover', 'texto no fluxo ≤ 1100'),
        ('Card de nicho', 'Escolha de Nichos/nicho-suprimentos-normal.png', 'Produtos', 'catalogo.js · ecommerce.css · movimento.css', '.cat-card, --lg, __n, __title, __count', 'normal · hover · selecionado · recuado · foco', '1 coluna ≤ 860'),
        ('Todos os Produtos', 'Escolha de Nichos/botao-todos-os-produtos-inativo.png', 'Produtos', 'catalogo.js · ecommerce.css', '.cat-nav__all button', 'ativo · inativo · hover · foco', 'igual'),
        ('Barra de ferramentas', 'Busca e Filtros/barra-de-ferramentas-1440.png', 'Produtos', 'index.html · ecommerce.css', '.mk-bar, .search, .mk-btn, .mk-sort, .view-toggle, .mk-cart', 'busca vazia/preenchida · contadores', 'estática ≤ 900'),
        ('Abas de categoria', 'Busca e Filtros/abas-de-categoria-eletrica-ativa.png', 'Produtos', 'catalogo.js · ecommerce.css', '.cat-tabs, .f-cat', 'normal · hover · ativa', 'rolagem horizontal'),
        ('Painel de filtros', 'Busca e Filtros/painel-de-filtros-aberto.png', 'Produtos', 'catalogo.js · filtros.js · ecommerce.css', '.filters, .f-group, .hw-check', 'aberto · grupo aberto · selecionado', 'tela cheia ≤ 600'),
        ('Etiqueta de filtro', 'Botões/etiqueta-filtro-ativo.png', 'Produtos', 'catalogo.js · componentes.css', '.hw-chip, .clear-all', 'entrada animada', 'igual'),
        ('Card de produto', 'Cards de Produtos/card-eletrica-normal.png', 'Produtos, Produto', 'global.js (HW.cardProduto) · ecommerce.css · movimento.css', '.p-card, __media, __meta, __name, __specs, __buy, __price, __add, __more', 'normal · hover · foco · pressionado · adicionado · no carrinho · lista', 'horizontal ≤ 560'),
        ('Preço', '../03 - Elementos Gráficos/Outros Elementos/preco-componente.png', 'várias', 'global.js (HW.precoHTML, HW.moeda)', '.p-card__price, .hw-price, .pd-price', '—', '22 px ≤ 560'),
        ('Galeria', 'Galeria de Produtos/palco-da-galeria.png', 'Produto', 'produto.js · ecommerce.css', '.pd-stage, .pd-gallery__*', 'hover · troca · ampliar', 'quadrada ≤ 900'),
        ('Lightbox', 'Galeria de Produtos/lightbox-ampliacao-1440.png', 'Produto', 'produto.js · componentes.css', '.hw-lightbox', 'aberto · navegação', 'compacto ≤ 700'),
        ('Opções', 'Galeria de Produtos/seletores-de-opcoes.png', 'Produto', 'produto.js · ecommerce.css', '.pd-option', 'normal · hover · selecionada · foco', 'igual'),
        ('Seletor de quantidade', 'Botões/seletor-quantidade.png', 'Produto, carrinhos', 'carrinho.js · componentes.css', '.hw-qty', 'mínimo desabilitado · hover · pressionado', '40/44 px no produto'),
        ('Abas da ficha', 'Galeria de Produtos/abas-da-ficha-tecnica.png', 'Produto', 'produto.js · componentes.css', '.hw-tabs, .hw-spec-table', 'aba ativa · teclado', 'tabela empilhada ≤ 640'),
        ('Mini carrinho', 'Carrinho/mini-carrinho-preenchido.png', 'todas', 'carrinho.js · componentes.css · global.js (HW.painel)', '.hw-drawer, .hw-mini-item, .hw-overlay', 'vazio · preenchido · removendo', 'tela cheia ≤ 600'),
        ('Item do carrinho', 'Carrinho/carrinho-item.png', 'Carrinho', 'carrinho.js · ecommerce.css', '.cart-item', 'observação aberta · removendo', 'compacto ≤ 600'),
        ('Resumo', 'Carrinho/resumo-do-pedido.png', 'Carrinho, checkout, confirmação', 'carrinho.js · cotacao.js · ecommerce.css', '.summary', 'fixo ao rolar', 'abaixo ≤ 1100'),
        ('Formulário', 'Formulários/campo-com-erro.png', 'Checkout', 'cotacao.js · componentes.css', '.hw-field, .hw-input, .hw-select, .form-errors, .pay', 'foco · válido · erro · máscara', '1 coluna ≤ 600'),
        ('Notificação', 'Notificações/toast-produto-adicionado.png', 'Produtos, Produto', 'carrinho.js · componentes.css', '.hw-toast', 'entrada · saída · recolhida', 'canto superior'),
        ('Etapas', 'Carrinho/indicador-de-etapas-carrinho.png', 'Carrinho, checkout, confirmação', 'HTML das páginas · ecommerce.css', '.steps', 'atual · concluída', 'só a atual ≤ 720'),
        ('Footer', 'Footer/footer-1440.png', 'todas', 'global.js (injeção) · global.css', '.hw-footer', 'links hover', '2 colunas ≤ 850'),
    ]
    def linhas_comp(lst):
        return [[f'<div class="ph" style="height:9.5mm;width:19mm"><img src="{url(C + "/" + a) if not a.startswith("..") else url(a[3:])}" alt=""></div>', f'<b>{n}</b>', pg, f'<span class="mono">{arq}</span>', f'<span class="mono">{cl}</span>', est, resp] for n, a, pg, arq, cl, est, resp in lst]
    cab = ['Captura', 'Componente', 'Página', 'Arquivos', 'Classes', 'Estados / variações', 'Responsivo']
    lw = ['10%', '12%', '10%', '20%', '22%', '16%', '10%']
    pagina(corpo(titulo('32 · Inventário', 'Componentes', 'reutilizáveis (1/2).') + tabela(cab, linhas_comp(comp[:11]), 'tbl--tight', lw)))
    pagina(corpo(titulo('32 · Inventário', 'Componentes', 'reutilizáveis (2/2).') + tabela(cab, linhas_comp(comp[11:]), 'tbl--tight', lw) + '<p class="small">Versão consultável e completa em 08 - Implementação e Homologação/Inventário de Componentes.md (inclui variáveis, interações e recursos gráficos de cada componente).</p>'))

    # 33 Arquivos ---------------------------------------------------------------
    capitulo(33, 'Mapeamento dos arquivos', 'V')
    pagina(corpo(titulo('33 · Arquivos', 'Onde está', 'cada coisa no protótipo.') + f'''<div class="row fill"><div class="col" style="width:96mm"><div class="cartao" style="font:400 7pt/1.65 var(--mono);white-space:pre">ecommercegrupohotwork/
├── index.html              Página Produtos
├── produto.html            Página de produto
├── carrinho.html           Carrinho
├── finalizar-cotacao.html  Checkout
├── confirmacao.html        Confirmação
├── assets/
│   ├── css/
│   │   ├── tokens.css      design tokens + @font-face
│   │   ├── global.css      reset, header, footer, botões
│   │   ├── componentes.css campos, painéis, toast, abas
│   │   ├── ecommerce.css   páginas e responsivo
│   │   └── movimento.css   estados e animações
│   ├── js/
│   │   ├── global.js       utilidades, ícones, header,
│   │   │                   footer, rolagem, grade
│   │   ├── filtros.js      busca, facetas, ordenação
│   │   ├── catalogo.js     página Produtos
│   │   ├── carrinho.js     carrinho e mini carrinho
│   │   ├── produto.js      página de produto
│   │   └── cotacao.js      checkout e confirmação
│   ├── data/produtos.json  catálogo + preços demo
│   ├── fonts/              Manrope, DM Mono (woff2)
│   └── images/             marca, institucional, produtos
├── docs/                   design system, testes
└── ferramentas/            extração e testes</div></div>
      <div class="col fill">{tabela(['Preciso de…', 'Arquivo · seletor / variável'], [['Cores, fontes, medidas, curvas', 'tokens.css · :root (--hw-*)'], ['Preços demonstrativos', 'produtos.json · produtos[].comercial.preco'], ['Imagens e cor de fundo das fotos', 'produtos.json · produtos[].imagens[] (src, thumb, fundo)'], ['Ícones', 'global.js · HW.icones (+ SVG inline em index.html)'], ['Markup do card', 'global.js · HW.cardProduto'], ['Rolagem por âncora', 'global.js · HW.rolarPara · catalogo.js · definirCategoria'], ['Entrada e FLIP da grade', 'global.js · HW.renderizarGrade'], ['Estados de botões e hover', 'movimento.css'], ['Breakpoints', 'tokens.css, global.css, ecommerce.css (@media)'], ['Persistência do carrinho', 'carrinho.js · localStorage hotwork.cotacao.v1'], ['Validação do checkout', 'cotacao.js · REGRAS'], ['Pontos de integração', 'comentários "PONTO DE INTEGRAÇÃO" em global.js, carrinho.js e cotacao.js']], 'tbl--tight', ['36%', '64%'])}
      <div class="nota"><b>Versionamento de cache</b>Os links de CSS/JS e o fetch do JSON usam <span class="mono">?v=20261202b</span>. Ao alterar arquivos, troque o valor em todas as páginas (README do projeto).</div></div></div>'''))

    # 34 Responsabilidades ---------------------------------------------------------
    capitulo(34, 'Responsabilidades: Marketing e TI', 'V')
    pagina(corpo(titulo('34 · Responsabilidades', 'Quem faz', 'o quê.', 'Referência de escopo. Não presume tecnologias ou integrações já decididas pela empresa.') + f'''<div class="g2 fill">
      <div class="cartao" style="background:#0b1014;color:#fff"><span class="k" style="color:#e04442">Desenvolvido pelo Marketing</span><h3 style="font-size:13pt">Experiência visual e funcional</h3><ul class="lista-k" style="font-size:8.4pt;margin-top:2mm;columns:2"><li>Direção de arte</li><li>Identidade visual aplicada</li><li>UX/UI</li><li>Arquitetura visual</li><li>Hierarquia de informações</li><li>Organização dos produtos</li><li>Prototipagem front-end</li><li>Microinterações</li><li>Fluxos de navegação</li><li>Experiência de compra</li><li>Responsividade visual</li></ul></div>
      <div class="cartao"><span class="k">Implementação definitiva pelo TI</span><h3 style="font-size:13pt">Sistema em produção</h3><ul class="lista-k" style="font-size:8.4pt;margin-top:2mm;columns:2"><li>Integração com o site institucional</li><li>Backend e banco de dados</li><li>Cadastro e gestão de produtos</li><li>Preços oficiais</li><li>Estoque e ERP</li><li>Autenticação, se necessária</li><li>Segurança e proteção de dados</li><li>Processamento de pedidos</li><li>Pagamentos</li><li>Frete e logística</li><li>Integrações comerciais</li><li>Infraestrutura e performance</li><li>Manutenção</li></ul></div></div>
      <div class="nota" style="font-size:8.6pt"><b>Autonomia técnica do TI</b>O front-end do protótipo é uma referência de implementação, não uma imposição de arquitetura. O TI pode escolher framework, CMS, plataforma de e-commerce e organização de código, desde que preserve a experiência visual e funcional aprovada (capítulo 35). Mudanças significativas de interface, identidade ou experiência devem ser validadas pelo Marketing.</div>'''))

    # 35 Diretrizes ---------------------------------------------------------------
    capitulo(35, 'Diretrizes que devem ser preservadas', 'V')
    dr = [('Continuidade com o site institucional', 'Mesmos tokens, header e footer oficiais.'), ('Paleta e tipografia', 'Vermelho = ação, azul = resposta; display + Manrope + DM Mono.'), ('Escolha de nichos', 'Mosaico, fotos, máscara, tipografia e estados aprovados.'), ('Evidência do "Todos os Produtos"', 'Contorno 2 px, ícone e total; fora do mosaico.'), ('Fotografias oficiais', 'Produto inteiro, sobre a cor da própria foto.'), ('Hierarquia dos cards', 'Foto → nome → atributos → preço → botão.'), ('Especificações reais', '2–3 atributos do catálogo; ficha completa no produto.'), ('Evidência dos preços', 'Preço grande; "R$" vermelho; aviso enquanto forem demonstrativos.'), ('Botões comerciais claros', 'Vermelho, largura total no card, rótulos "Adicionar ao carrinho", "Finalizar compra".'), ('Equilíbrio informação × leveza', 'Sem caixas desnecessárias; densidade só onde há dado.'), ('Busca e filtros funcionais', 'Busca tolerante; filtros contextuais; contagem visível.'), ('Nichos sem recarregar', 'Filtro na mesma página; URL atualizada sem navegação.'), ('Rolagem suave até o marketplace', '700–900 ms, compensando o header, interrompível.'), ('Feedback das ações', 'Botão verde, contador, notificação; carrinho não abre sozinho.'), ('Fluidez', 'Tokens de movimento; prefers-reduced-motion.'), ('Responsividade', '4 → 1 colunas; card horizontal no celular.'), ('Jornada de compra', 'Produto → carrinho → checkout → confirmação.')]
    pagina(corpo(titulo('35 · Diretrizes', 'Diretrizes visuais e comportamentais', 'que devem ser preservadas.') + '<div class="g3 fill" style="align-content:start;gap:3mm">' + ''.join(f'<div class="cartao" style="padding:2.6mm 3mm;border-left:.9mm solid #c73636"><h3 style="font-size:8.6pt;margin:0">{i + 1:02d} · {t}</h3><p style="font-size:7.2pt">{d}</p></div>' for i, (t, d) in enumerate(dr)) + '</div><div class="nota nota--vermelha"><b>Alterações técnicas internas são permitidas.</b>Mudanças significativas na direção visual ou na experiência do usuário devem ser submetidas à validação do Marketing antes da publicação.</div>'))

    # 36 Checklist ---------------------------------------------------------------
    capitulo(36, 'Checklist de implementação e homologação', 'V')
    from checklist_dados import AREAS
    chk = '<span class="chk"></span>'
    def pag_chk(areas, parte_n):
        linhas = []
        for area, itens in areas:
            linhas.append([f'<b style="font-size:7.4pt">{area}</b>', '', '', '', '', ''])
            for it in itens: linhas.append(['', it, chk, chk, chk, ''])
        pagina(corpo(titulo('36 · Checklist', 'Implementação e homologação', f'({parte_n}).') + tabela(['Área', 'Critério de aceite', 'Implementado', 'Em revisão', 'Aprovado', 'Observações'], linhas, 'tbl--tight', ['12%', '50%', '8%', '8%', '8%', '14%']) ))
    grupos, atual, cont = [], [], 0
    for ar in AREAS:
        if cont + len(ar[1]) + 1 > 21 and atual: grupos.append(atual); atual, cont = [], 0
        atual.append(ar); cont += len(ar[1]) + 1
    if atual: grupos.append(atual)
    for i, g in enumerate(grupos): pag_chk(g, f'{i + 1}/{len(grupos)}')

    # 37 Pendências --------------------------------------------------------------
    capitulo(37, 'Pendências e limitações', 'V')
    from checklist_dados import PENDENCIAS
    meio = len(PENDENCIAS) // 2 + 1
    for i, bloco in enumerate([PENDENCIAS[:meio], PENDENCIAS[meio:]]):
        pagina(corpo(titulo('37 · Pendências', 'Pendências e limitações', f'({i + 1}/2).', 'O protótipo não é um sistema pronto para produção. Esta lista separa o que existe, o que é diretriz e o que depende de outras áreas.' if i == 0 else '') + tabela(['Item', 'Descrição', 'Classificação'], [[f'<b>{t}</b>', d, st(s)] for t, d, s in bloco], 'tbl--tight', ['22%', '60%', '18%'])))

    # 38 Entrega -----------------------------------------------------------------
    capitulo(38, 'Conteúdo da entrega', 'V')
    pagina(corpo(titulo('38 · Entrega', 'O pacote', 'Direção Visual.') + f'''<div class="row fill"><div class="col fill">{tabela(['Pasta', 'Conteúdo'], [
        ['00 - Manual de Direção Visual.pdf', 'Este documento'], ['00 - LEIA-ME.md', 'Guia da entrega'], ['01 - Identidade Visual', 'Logotipos (originais com transparência), paleta (PNG, SVG, pranchas, CSS, JSON), tipografia (woff2 + licenças OFL + pranchas), gradientes, texturas, referências institucionais'],
        ['02 - Imagens', 'Hero, categorias e fotos de produto por nicho (WebP 1080 e 600 + originais do catálogo)'], ['03 - Elementos Gráficos', 'Ícones SVG + PNG transparentes, SVGs extraídos (sociais, WhatsApp, seta do select), elementos decorativos, selos e etiquetas'],
        ['04 - Layouts das Interfaces', 'Desktop (1920/1440/1280), tablet (1024/768) e mobile (430/375): páginas completas e estados'], ['05 - Biblioteca de Componentes', 'Recortes em 2× por componente e estado'],
        ['06 - Experiência do Usuário', 'User flow, fluxos alternativos, estados especiais, storyboards (quadros) e vídeos MP4/WebM/GIF'], ['07 - Especificações Visuais', 'Design tokens (JSON/CSS), medidas, grids, breakpoints e mapeamento CSS'],
        ['08 - Implementação e Homologação', 'Checklist (PDF), inventário de recursos (CSV), inventário de componentes e pendências (MD)'], ['09 - Documentação Editável', 'HTML/CSS deste manual e scripts que geram tokens, diagramas, pranchas e o PDF']], '', ['28%', '72%'])}</div>
      <div class="col" style="width:80mm"><div class="nota"><b>Atualizar este manual</b>Edite os textos em 09 - Documentação Editável/Recursos/scripts (manual_p1/p2/p3.py) ou diretamente em HTML/manual.html; o CSS está em CSS/manual.css. Gere o PDF com <span class="mono">node gerar_pdf.mjs</span> (instruções no LEIA-ME).</div>
      <div class="nota nota--escura"><b>Fonte de verdade</b>Se houver diferença entre este manual e o protótipo, vale o protótipo da revisão 4 (02/12/2026) e os arquivos de tokens. Registre a divergência no checklist.</div></div></div>'''))
