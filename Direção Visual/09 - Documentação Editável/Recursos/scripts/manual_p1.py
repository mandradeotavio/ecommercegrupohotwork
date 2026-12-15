"""Manual — capa, sumário, Parte I (fundamentos) e Parte II (design system)."""
from manual_lib import *

PAL = dados('paleta.json')
E14 = dados('estilos-computados-1440.json')
E375 = dados('estilos-computados-375.json')
SEC = dados('secoes.json')
R = dados('retangulos.json')

def parte(n, t, itens, img, sub=''):
    lis = ''.join(f'<li><span>{a}</span>{b}<em>{{P{a}}}</em></li>' for a, b in itens)
    pagina(f'''<div style="position:absolute;inset:0;display:grid;grid-template-columns:150mm 1fr">
      <div style="padding:22mm 14mm 16mm 18mm;display:flex;flex-direction:column" class="parte">
        <div class="k" style="color:#b6c2c7;font-size:8pt;letter-spacing:.2em">PARTE</div><div class="parte__n">{n}</div><h2 style="margin-top:8mm">{t}</h2><p class="small" style="margin-top:4mm;max-width:110mm;font-size:8.6pt">{sub}</p>
        <ol style="margin-top:auto">{lis}</ol></div>
      <div style="position:relative;overflow:hidden"><img src="{url(img)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:top left;opacity:.92" alt="">
      <div style="position:absolute;inset:0;background:linear-gradient(90deg,#0b1014,rgb(11 16 20 / 0) 30%)"></div></div></div>''', 'pg--escura parte', cabecalho=False)

def gerar():
    # ------------------------------------------------------------------ Capa
    capitulo('', '')
    pagina(f'''<div class="capa__fundo">
      <img src="{url(L + '/Desktop/marketplace-filtrado-eletrica-1440.png')}" style="right:-30mm;top:14mm;width:190mm;box-shadow:0 8mm 20mm rgb(0 0 0 / 50%)" alt="">
      <img src="{url(C + '/Escolha de Nichos/secao-nichos-estado-inicial-1440.png')}" style="right:96mm;top:118mm;width:120mm;box-shadow:0 8mm 20mm rgb(0 0 0 / 50%)" alt="">
      <img src="{url(C + '/Cards de Produtos/card-instrumentacao-normal.png')}" style="right:16mm;top:96mm;width:52mm;box-shadow:0 8mm 20mm rgb(0 0 0 / 55%)" alt="">
      </div><div class="capa__veu"></div>
      <div class="capa__conteudo">
        <div class="capa__marca"><img src="{url(ID + '/Logotipos/logo-simbolo.png')}" alt=""><span>GRUPO HOTWORK BRASIL<small>ECOSSISTEMA INDUSTRIAL</small></span></div>
        <h1>Direção<span>visual</span></h1>
        <div class="capa__sub">E-commerce Industrial</div>
        <div class="capa__eixos">Design Handoff · UX/UI · Experiência Digital</div>
        <p style="margin-top:5mm;font-size:9pt;color:#b6c2c7;max-width:118mm">Documentação para implementação técnica. Desenvolvido pelo Departamento de Marketing.</p>
        <div class="capa__rod"><span><b>Versão</b>1.0</span><span><b>Data</b>02/12/2026</span><span><b>Protótipo de referência</b>Revisão 4 (movimento)</span><span><b>Formato</b>A4 horizontal</span></div>
      </div>''', 'capa', cabecalho=False)

    # --------------------------------------------------------------- Sumário
    capitulo('', 'Sumário')
    pagina(corpo('<div class="titulo"><div><div class="titulo__n">Sumário</div><h2>Conteúdo <span>do manual</span></h2></div><p>Os títulos são clicáveis. As capturas foram feitas na versão atual do protótipo, em Chromium, servido localmente. Valores de cor, tipografia, medida e movimento foram extraídos do CSS, do JavaScript e dos estilos computados no navegador.</p></div><div class="sumario">{SUMARIO}</div>'))

    # ===================================================== PARTE I
    parte('I', 'Fundamentos', [('01', 'Contexto e objetivos'), ('02', 'Princípios da direção de arte'), ('03', 'Arquitetura da informação')], L + '/Desktop/produtos-primeira-dobra-1440.png',
          'Por que o e-commerce existe, para quem foi desenhado e como está organizado.')

    # 01 Contexto
    capitulo(1, 'Contexto e objetivos', 'I')
    pagina(corpo(titulo('01 · Contexto e objetivos', 'Um catálogo antigo,', 'uma loja nova.', 'O Grupo Hotwork Brasil está modernizando sua presença digital. O novo site institucional já tem identidade própria; o e-commerce foi concebido para continuar essa identidade e transformar o catálogo do site anterior em uma experiência comercial.') + f'''
      <div class="row fill">
        <div class="col" style="width:92mm">
          <div class="cartao"><span class="k">Modernização</span><h3>Continuidade com o site institucional</h3><p>Cores, tipografia, cantos retos, rótulos em mono, botões vermelhos com seta, header e footer seguem o novo site <span class="mono">grupohotwork.vercel.app</span>. Quem sai do institucional para a loja não deve perceber troca de marca.</p></div>
          <div class="cartao"><span class="k">Migração do catálogo</span><h3>30 produtos do site anterior</h3><p>Nomes, códigos, descrições, especificações, NCM e fotografias vieram de <span class="mono">hotworkbrasil.com.br/produtos</span> (Elétrica, Suprimentos Gerais, Instrumentação e Controle). Nenhuma informação técnica foi inventada.</p></div>
          <div class="cartao"><span class="k">Posicionamento</span><h3>Indústria, não varejo</h3><p>Tecnologia, precisão, robustez, especialização, credibilidade e profissionalismo. A loja não imita marketplaces populares: tem menos ruído, mais dado técnico e ações comerciais claras.</p></div>
        </div>
        <div class="col fill">{fig(L + '/Desktop/produtos-pagina-completa-1440.png', '<b>Página Produtos</b> · desktop 1440 px · página completa · estado inicial', h=118, classe='ph--cover')}</div>
        <div class="col" style="width:60mm">{fig(ID + '/Referências Institucionais/home-desktop-topo.webp', '<b>Referência</b> · site institucional (grupohotwork.vercel.app) · capturado no início do projeto', h=52)}
          {fig(ID + '/Referências Institucionais/home-mobile-completa.webp', '<b>Referência</b> · institucional no celular', h=52, classe='ph--cover')}</div>
      </div>'''))
    pagina(corpo(titulo('01 · Contexto e objetivos', 'Para quem', 'e para quê.') + f'''
      <div class="g3">
        <div class="cartao"><span class="k">Público-alvo</span><h3>Compradores técnicos</h3><ul class="lista-k" style="font-size:7.8pt"><li>Engenheiros e técnicos de processo</li><li>Compradores e profissionais de suprimentos</li><li>Responsáveis por manutenção industrial</li><li>Gestores que aprovam a compra</li></ul><p style="margin-top:2mm">Pessoas que sabem o que procuram, comparam especificações e precisam confirmar compatibilidade antes de comprar.</p></div>
        <div class="cartao"><span class="k">Objetivos comerciais</span><h3>Vender com clareza</h3><ul class="lista-k" style="font-size:7.8pt"><li>Mostrar preço e ação de compra em todos os cards</li><li>Levar do nicho ao produto em poucos passos</li><li>Permitir comprar sem sair da vitrine (botão no card)</li><li>Revisão de carrinho e checkout tradicionais</li></ul></div>
        <div class="cartao"><span class="k">Objetivos de experiência</span><h3>Precisão sem esforço</h3><ul class="lista-k" style="font-size:7.8pt"><li>Hierarquia por escala e contraste, não por caixas</li><li>Informação técnica legível, em doses certas</li><li>Busca e filtros que ajudam, sem competir com os produtos</li><li>Movimento que explica o que aconteceu</li></ul></div>
      </div>
      <div class="row fill">
        <div class="col fill"><h4>Escopo do protótipo</h4>{tabela(['Incluído', 'Fora do escopo (responsabilidade do TI)'], [
          ['Página Produtos (hero, nichos, marketplace), página de produto, mini carrinho, carrinho, checkout e confirmação', 'Backend, banco de dados, cadastro de produtos, ERP, estoque'],
          ['Busca, filtros facetados, ordenação, grade/lista, "Carregar mais"', 'Preços oficiais e regras comerciais (descontos, condições)'],
          ['Carrinho persistente no navegador (sem dados pessoais)', 'Autenticação, contas de cliente, proteção de dados pessoais'],
          ['Checkout com validação de campos e pagamento <b>simulado</b>', 'Pagamentos, antifraude, emissão de pedido, frete e logística'],
          ['Microinterações, rolagem por âncora e transições entre páginas', 'Infraestrutura, performance em produção, monitoramento'],
          ['Header e footer como reprodução demonstrativa do institucional', 'Integração com o componente oficial do site institucional'],
        ], larguras=['52%', '48%'])}</div>
        <div class="col" style="width:78mm"><div class="nota nota--vermelha"><b>O protótipo não é um sistema de produção.</b>É uma referência visual e funcional construída em HTML, CSS e JavaScript puros, sem backend. Os preços são fictícios, o pedido é simulado e nenhum dado é enviado a servidores.</div>
          <div class="nota"><b>O que este manual garante</b>Que o TI possa reproduzir a aparência e o comportamento aprovados sem depender das conversas do desenvolvimento. A arquitetura técnica final é decisão do TI (capítulo 34).</div></div>
      </div>'''))

    # 02 Princípios
    capitulo(2, 'Princípios da direção de arte', 'I')
    princ = [('Coerência institucional', 'Mesmos tokens do novo site: vermelho de ação, azul técnico, fundos quase pretos, Manrope e DM Mono.'),
             ('Sofisticação funcional', 'Composição editorial (títulos grandes, assimetria) sem sacrificar a tarefa de comprar.'),
             ('Fotografia protagonista', 'Produto sobre superfície clara com a cor medida da própria foto; nada de imagens de banco.'),
             ('Contraste com função', 'Vermelho = comprar; azul = hover/foco; verde = adicionado; marcador colorido = categoria.'),
             ('Hierarquia por escala', 'Tamanho e contraste organizam; bordas e caixas só quando separam dados.'),
             ('Menos texto, mais dado', 'Textos institucionais curtos; atributos técnicos reais no lugar de adjetivos.'),
             ('Espaço negativo', 'Margens generosas e respiro entre seções; densidade alta apenas dentro do card.'),
             ('Ritmo de superfícies', 'Escuro (hero) → claro (nichos) → escuro (vitrine) → vermelho (chamada) → claro (footer).'),
             ('Ações evidentes', 'Botão de compra largo, vermelho e sempre visível; preço logo acima.'),
             ('Personalidade', 'Mosaico assimétrico de nichos, títulos condensados em caixa alta, rótulos numerados.')]
    cards = ''.join(f'<div class="cartao" style="padding:3mm"><span class="k">{i + 1:02d}</span><h3 style="font-size:8.8pt">{t}</h3><p style="font-size:7.1pt">{d}</p></div>' for i, (t, d) in enumerate(princ))
    alturas = [('Hero', 594, '#080d11'), ('Nichos', 736, '#f2f4f4'), ('Marketplace', 2599, '#0b1014'), ('Chamada', 324, '#c73636'), ('Footer', 494, '#f2f4f4')]
    tot = sum(a[1] for a in alturas)
    faixas = ''.join(f'<div style="height:{a[1] / tot * 100:.2f}%;background:{a[2]};display:flex;align-items:center;padding-left:3mm;font:400 6pt var(--mono);letter-spacing:.08em;text-transform:uppercase;color:{"#0b1014" if a[2] == "#f2f4f4" else "#fff"}">{a[0]}</div>' for a in alturas)
    pagina(corpo(titulo('02 · Princípios', 'Dez princípios', 'que guiaram cada decisão.') + f'''
      <div class="row fill"><div class="g5 fill" style="grid-template-rows:repeat(2,auto);align-content:start">{cards}</div>
        <div class="col" style="width:52mm"><h4>Ritmo de superfícies</h4><div class="row" style="gap:3mm;height:118mm"><div style="width:16mm;display:flex;flex-direction:column">{faixas}</div>
        <div class="ph ph--cover" style="flex:1"><img src="{url(L + '/Desktop/produtos-pagina-completa-1440.png')}" alt=""></div></div><p class="small">Proporção real das seções na página Produtos (1440 px).</p></div></div>'''))
    c = R['card']
    pagina(corpo(titulo('02 · Princípios', 'Minimalismo não significa', 'ausência de informação.', 'O marketplace passou por três estágios. A versão aprovada recupera a densidade comercial necessária para produtos industriais e a organiza com leveza.') + f'''
      <div class="row fill">
        <div class="col" style="width:96mm">
          <div class="g3" style="gap:3mm">
            <div class="cartao" style="padding:3mm"><span class="k">v1 · inicial</span><h3 style="font-size:9pt">Carregada</h3><p style="font-size:7pt">Muitos rótulos, caixas e textos. A informação competia com o produto.</p></div>
            <div class="cartao" style="padding:3mm"><span class="k">v2 · editorial</span><h3 style="font-size:9pt">Mínima demais</h3><p style="font-size:7pt">Hierarquia forte, mas o card perdeu preço, atributos e botão: parecia galeria.</p></div>
            <div class="cartao" style="padding:3mm;background:#0b1014;color:#fff"><span class="k" style="color:#e04442">v3 · aprovada</span><h3 style="font-size:9pt">Equilíbrio</h3><p style="font-size:7pt;color:#b6c2c7">Foto, categoria, código, nome, 2–3 atributos reais, preço e compra visíveis.</p></div>
          </div>
          <div class="nota"><b>Sobre comparações visuais</b>As versões v1 e v2 não foram preservadas como capturas no projeto; apenas a evolução foi registrada em <span class="mono">docs/design-system.md</span> (seção 6). Por isso este manual mostra só a versão final e descreve a evolução em texto, sem recriar telas antigas.</div>
          <h4>O que o card precisa ter (e em que ordem)</h4>
          <ol style="font-size:7.8pt;line-height:1.55"><li><b>Identificar</b> — fotografia, nome, categoria e código.</li><li><b>Decidir tecnicamente</b> — até 3 atributos reais do catálogo.</li><li><b>Comprar</b> — preço em destaque, botão vermelho de largura total, "Ver detalhes".</li></ol>
        </div>
        <div class="col center fill">{anot(C + '/Cards de Produtos/card-instrumentacao-normal.png', 120, 128, base=(c['_w'] + 60, c['_h'] + 60), marcas=[(30 + 150, 30 + 150, 1), (30 + 100, 30 + c['nome']['y'] + 22, 1), (30 + 265, 30 + c['codigo']['y'] + 7, 1), (30 + 265, 30 + c['specs']['y'] + 50, 2), (30 + 200, 30 + c['preco']['y'] + 13, 3), (30 + 265, 30 + c['add']['y'] + 24, 3)],
            caixas=[(30, 30, 295, 295, 'bx--azul'), (30 + 20, 30 + c['cat']['y'] - 3, 255, c['nome']['y'] + c['nome']['h'] - c['cat']['y'] + 6, 'bx--azul'), (30 + 20, 30 + c['specs']['y'], 255, c['specs']['h'], ''), (30 + 20, 30 + c['preco']['y'] - 4, 255, c['mais']['y'] + c['mais']['h'] - c['preco']['y'] + 8, '')],
            legenda='<b>Card de produto</b> · desktop 1440 px · estado normal · 1 identificar · 2 decidir · 3 comprar')}</div>
      </div>'''))

    # 03 Arquitetura
    capitulo(3, 'Arquitetura da informação', 'I')
    pagina(corpo(titulo('03 · Arquitetura', 'Estrutura', 'do e-commerce.', 'Cinco páginas independentes e três sobreposições. A seleção de nichos, a busca, os filtros e a ordenação acontecem dentro da página Produtos, sem recarregar.') + f'''
      <div class="row fill"><div class="col fill">{fig(UX + '/User Flow/arquitetura-da-informacao.png', '<b>Diagrama</b> · arquivo em 06 - Experiência do Usuário/User Flow (SVG e PNG)', h=136, classe='ph--clean')}</div>
      <div class="col" style="width:62mm">{tabela(['Página', 'Arquivo'], [['Produtos', '<span class="mono">index.html</span>'], ['Produto', '<span class="mono">produto.html?id=</span>'], ['Carrinho', '<span class="mono">carrinho.html</span>'], ['Checkout', '<span class="mono">finalizar-cotacao.html</span>'], ['Confirmação', '<span class="mono">confirmacao.html</span>']])}
      <div class="nota" style="margin-top:2mm"><b>Institucional não recriado</b>Header, footer e WhatsApp reproduzem o site oficial apenas como contexto. Links institucionais não navegam (<span class="mono">data-demo</span>). Na implementação definitiva, use os componentes reais do site.</div>
      <div class="nota nota--vermelha"><b>Nome de arquivo herdado</b>A página de checkout manteve o nome <span class="mono">finalizar-cotacao.html</span> de uma fase anterior (cotação). O conteúdo é o checkout de compra.</div></div></div>'''))

    # ===================================================== PARTE II
    parte('II', 'Design system', [('04', 'Paleta cromática'), ('05', 'Tipografia'), ('06', 'Espaçamentos, grids e proporções'), ('07', 'Iconografia e elementos gráficos')], ID + '/Paleta de Cores/prancha-paleta-completa.png',
          'Valores extraídos de assets/css/tokens.css e dos estilos computados no navegador. Nenhum código foi criado para esta documentação.')

    # 04 Cores
    capitulo(4, 'Paleta cromática', 'II')
    grupos = {}
    for g, nome, hx, var, fn, ap in PAL['cores']:
        grupos.setdefault(g, []).append((nome, hx, var, fn, ap))
    def bloco(g):
        def rgbt(h): return ', '.join(str(int(h[i:i + 2], 16)) for i in (1, 3, 5))
        return f'<div><h4>{g}</h4>' + ''.join(f'<div style="display:grid;grid-template-columns:14mm 1fr;gap:2.4mm;margin-bottom:2mm"><div style="height:11mm;background:{hx};box-shadow:inset 0 0 0 .2mm rgb(0 0 0 / 15%)"></div><div style="font-size:7pt;line-height:1.35"><b style="font-size:7.6pt">{nome}</b> <span class="mono" style="font-size:6.3pt">{hx.upper()} · rgb({rgbt(hx)})</span><br><span class="mono" style="font-size:6.2pt;color:#bf3131">{var}</span><br><span class="muted">{ap}</span></div></div>' for nome, hx, var, fn, ap in grupos[g]) + '</div>'
    ordem = list(grupos.keys())
    pagina(corpo(titulo('04 · Paleta cromática', 'Cores com função', '— institucionais e de ação.', 'Vermelho é reservado para comprar e marcar o que está ativo. Azul responde ao usuário (hover e foco). Os fundos escuros dão profundidade; o papel claro abre respiros.') + f'<div class="g3 fill" style="align-content:start">{bloco("Institucionais")}{bloco("Destaque")}{bloco("Fundos")}</div>'))
    pagina(corpo(titulo('04 · Paleta cromática', 'Superfícies, textos', 'e estados.') + f'<div class="g3 fill" style="align-content:start"><div>{bloco("Cards")[5:-6]}{bloco("Botões")[5:-6]}</div><div>{bloco("Textos principais")[5:-6]}</div><div>{bloco("Textos secundários")[5:-6]}{bloco("Confirmações")[5:-6]}{bloco("Erros")[5:-6]}{bloco("Externos")[5:-6]}</div></div>'))
    tr = [(g, n, v, var, f) for g, n, v, var, f in PAL['transparencias']]
    pagina(corpo(titulo('04 · Paleta cromática', 'Transparências,', 'gradientes e combinações.') + f'''
      <div class="row fill"><div class="col" style="width:158mm">{tabela(['Grupo', 'Nome', 'Valor', 'Origem', 'Uso'], [[g, f'<b>{n}</b>', f'<span class="mono">{v}</span>', f'<span class="mono">{var}</span>', f] for g, n, v, var, f in tr], 'tbl--tight', ['13%', '17%', '20%', '18%', '32%'])}</div>
        <div class="col fill"><div class="g2" style="gap:3mm">{fig(ID + '/Gradientes/gradiente-hero-overlay.png', '<b>hero-overlay</b>', h=24)}{fig(ID + '/Gradientes/gradiente-faixa-de-chamada.png', '<b>grad-contact</b>', h=24)}{fig(ID + '/Gradientes/gradiente-footer.png', '<b>grad-footer</b>', h=24)}{fig(ID + '/Gradientes/gradiente-brilho-azul.png', '<b>glow-blue</b>', h=24)}</div>
        {fig(ID + '/Paleta de Cores/prancha-combinacoes-de-uso.png', '<b>Combinações aprovadas</b>', h=40)}</div></div>'''))
    pares = [('#ffffff', '#c73636', 'Texto do botão vermelho'), ('#ffffff', '#3a8cc8', 'Texto do botão em hover'), ('#b6c2c7', '#0b1014', 'Texto atenuado sobre o marketplace'), ('#b6c2c7', '#16212a', 'Rótulos sobre o card'),
             ('#e04442', '#16212a', '"R$" sobre o card'), ('#f2f5f4', '#16212a', 'Valores das especificações'), ('#0b1014', '#f2f4f4', 'Títulos dos nichos'), ('#52646b', '#f2f4f4', 'Texto atenuado sobre papel'),
             ('#06281a', '#4cc38a', 'Rótulo "Adicionado"'), ('#ff8f8a', '#0b1014', 'Mensagens de erro'), ('#b9dcf4', '#16212a', 'Ícones e links mono'), ('#c73636', '#f2f4f4', 'Número do nicho (01, 02, 03)')]
    linhas = [[f'{sw(a)}{sw(b)}', d, f'<span class="mono">{a} / {b}</span>', f'<b>{contraste(a, b):.2f}:1</b>', 'AA' if contraste(a, b) >= 4.5 else ('AA texto grande' if contraste(a, b) >= 3 else '<span class="red">abaixo de 3:1</span>')] for a, b, d in pares]
    pagina(corpo(titulo('04 · Paleta cromática', 'Unused, herdados', 'e contraste calculado.', 'Contraste calculado pela fórmula WCAG 2.x sobre os valores dos tokens. É um cálculo, não uma auditoria de acessibilidade completa.').replace('Unused, herdados', 'Tokens herdados') + f'''
      <div class="row fill"><div class="col fill">{tabela(['', 'Combinação', 'Valores', 'Contraste', 'Nível (texto normal)'], linhas, '', ['10%', '34%', '26%', '13%', '17%'])}
        <p class="small">Texto de 9–11 px em DM Mono (rótulos do card) é pequeno mesmo com contraste AA; o TI deve validar a legibilidade em telas reais (capítulo 28).</p></div>
        <div class="col" style="width:92mm"><h4>Definidos em tokens.css, mas sem uso visível</h4>{tabela(['Token', 'Situação'], [['<span class="mono">--hw-surface-2</span> #121c22', 'não referenciado'], ['<span class="mono">--hw-red-deep</span> #8e2026', 'só dentro do gradiente da chamada'], ['<span class="mono">--hw-grad-proof</span>', 'anulado na revisão v2 (cabeçalhos internos sem fundo)'], ['<span class="mono">--hw-grad-card / -hover</span>', 'herdados do institucional, sem uso'], ['<span class="mono">--hw-glow-red</span>', 'sem uso'], ['<span class="mono">--hw-shadow-card / -header</span>', 'sem uso']], 'tbl--tight')}
        <div class="nota"><b>Arquivos</b>Amostras PNG e SVG de cada cor, pranchas e <span class="mono">cores.css</span> / <span class="mono">cores.json</span> em <span class="mono">01 - Identidade Visual/Paleta de Cores</span>. Tokens completos em <span class="mono">07 - Especificações Visuais/Design Tokens</span>.</div></div></div>'''))

    # 05 Tipografia
    capitulo(5, 'Tipografia', 'II')
    pagina(corpo(titulo('05 · Tipografia', 'Três vozes', 'tipográficas.', 'Display condensado em caixa alta para impacto, Manrope para leitura e interface, DM Mono para dados, rótulos e códigos — a mesma combinação do site institucional.') + f'''
      {fig(ID + '/Tipografia/Pranchas/especime-das-familias.png', '<b>Famílias</b> · espécime renderizado com as fontes do projeto', h=60)}
      <div class="row fill"><div class="col fill">{tabela(['Família', 'Pilha CSS', 'Pesos', 'Origem e licença', 'Uso'], [
        ['<b>Display</b>', '<span class="mono">"Barlow Condensed", Impact, sans-serif</span>', '800', 'Não carregada (igual ao institucional). O navegador usa Impact (Windows/macOS) ou a sans-serif do sistema.', 'Headlines, títulos de seção e nichos, números grandes'],
        ['<b>Manrope</b>', '<span class="mono">Manrope, Arial, Helvetica, sans-serif</span>', '400 · 500 · 600 · 700 · 800', 'Google Fonts · SIL OFL 1.1 · arquivos .woff2 locais (latin e latin-ext)', 'Texto, nomes de produto, preços, botões'],
        ['<b>DM Mono</b>', '<span class="mono">"DM Mono", Consolas, monospace</span>', '400', 'Google Fonts · SIL OFL 1.1 · arquivos .woff2 locais', 'Rótulos, códigos, metadados, contadores'],
        ['<b>UI</b>', '<span class="mono">Arial, Helvetica, sans-serif</span>', '400 · 600', 'Sistema', 'Legendas do footer (herdado)'],
      ], '', ['10%', '24%', '13%', '30%', '23%'])}</div>
      <div class="col" style="width:78mm"><div class="nota nota--vermelha"><b>Atenção: fonte de display não determinística</b>O site institucional declara "Barlow Condensed" mas não a carrega; o e-commerce reproduz isso. Em Windows/macOS os títulos saem em Impact; em Linux (onde estas capturas foram feitas) saem na sans-serif padrão. Decidir com o Marketing se a fonte será carregada nos dois sites. {st('val')}</div></div></div>'''))
    pagina(corpo(titulo('05 · Tipografia', 'Hierarquia', 'na interface.') + f'''
      <div class="row fill"><div class="col" style="width:128mm">{fig(ID + '/Tipografia/Pranchas/tipografia-headline-hero.png', '', h=26)}{fig(ID + '/Tipografia/Pranchas/tipografia-titulo-de-nicho.png', '', h=22)}{fig(ID + '/Tipografia/Pranchas/tipografia-nome-no-card.png', '', h=15)}{fig(ID + '/Tipografia/Pranchas/tipografia-preco.png', '', h=17)}{fig(ID + '/Tipografia/Pranchas/tipografia-especificacoes.png', '', h=15)}{fig(ID + '/Tipografia/Pranchas/tipografia-categoria-e-codigo.png', '', h=13)}<p class="small">Valores do CSS; "em 1440" = estilos computados com viewport de 1440 px (largura útil 1425 px, por causa da reserva da barra de rolagem). Pranchas em <span class="mono">01 - Identidade Visual/Tipografia/Pranchas</span>.</p></div>
      <div class="col fill">{tabela(['Nível', 'Família / peso', 'Tamanho', 'Entrelinha', 'Espaçamento', 'Caixa'], [
        ['Headline (hero, confirmação)', 'Display 800', 'clamp(42, 6.2vw, 92) · 89,3 px em 1440', '.9', '-.02em', 'alta'],
        ['Título do marketplace', 'Display 800', 'clamp(38, 5.4vw, 78) · 77,8 px', '.92', '-.02em', 'alta'],
        ['Título do nicho grande', 'Display 800', 'clamp(44, 6vw, 86) · 86 px', '.92', '-.015em', 'alta'],
        ['Título dos nichos menores', 'Display 800', 'clamp(26, 2.5vw, 36) · 36 px', '.92', '-.015em', 'alta'],
        ['Nome na página de produto', 'Manrope 600', 'clamp(30, 3.5vw, 54)', '1.06', '-.035em', '—'],
        ['Preço na página de produto', 'Manrope 700', 'clamp(34, 3.2vw, 46)', '1', '-.03em', '—'],
        ['Preço no card', 'Manrope 700', '26 px · 22 px até 560', '1', '-.03em', '—'],
        ['Nome no card', 'Manrope 700', '17 px · 15 px até 560', '1.3', '-.015em', '2 linhas (3 no celular)'],
        ['Valor de especificação', 'Manrope 600', '12,5 px', '1.4', '—', '—'],
        ['Botão (card)', 'Manrope 700', '13 px', '—', '—', '—'],
        ['Botão (hw-btn)', 'Manrope 600', '12 px · 14 px nas ações finais', '1.3', '—', '—'],
        ['Texto corrido', 'Manrope 400', '14 px · resumo 15 px', '1.8 · 1.75', '—', '—'],
        ['Eyebrow', 'DM Mono 400', '12 px', '1.8', '.13em', 'alta'],
        ['Rótulo numerado / meta', 'DM Mono 400', '11 px', '1.6–1.8', '.06em', 'alta'],
        ['Categoria e código (card)', 'DM Mono 400', '9 px', '1.6', '.1em', 'alta'],
        ['Rótulo de especificação', 'DM Mono 400', '9 px', '1.5', '.05em', 'alta'],
        ['Aviso de preços', 'DM Mono 400', '10 px', '1.6', '.06em', 'alta'],
      ], 'tbl--tight', ['27%', '15%', '27%', '10%', '10%', '11%'])}
</div></div>'''))

    # 06 Espaçamentos
    capitulo(6, 'Espaçamentos, grids e proporções', 'II')
    s = SEC['produtos-1440']
    pagina(corpo(titulo('06 · Espaçamentos e grids', 'Container, margens', 'e ritmo vertical.', 'Container de 1240 px centralizado (1440 px a partir de 1600 px de largura). Margens laterais = metade do gutter. Seções com 64–110 px de respiro vertical.') + f'''
      <div class="row fill"><div class="col">{anot(L + '/Desktop/produtos-primeira-dobra-1440.png', 150, 96, base=(1440, 900), dims=[('h', 0, 470, 93, '92,5 px'), ('h', 93, 560, 1240, 'container 1240 px'), ('h', 1333, 470, 92, '92,5 px'), ('v', 1360, 0, 81, 'header 81 px (80 + borda)')],
          caixas=[(93, 0, 1240, 900, 'bx--azul')], legenda='<b>Página Produtos</b> · 1440 px · container e margens (largura útil 1425 px)')}
        {tabela(['Token', 'Padrão', '≥1600', '≤1100', '≤920', '≤600'], [['<span class="mono">--hw-container</span>', '1240', '1440', '—', '—', '—'], ['<span class="mono">--hw-gutter</span> (soma)', '112', '160', '72', '—', '40'], ['<span class="mono">--hw-header-h</span>', '80', '—', '—', '72', '—'], ['<span class="mono">--hw-section-y</span>', '110', '—', '—', '84', '64'], ['<span class="mono">--hw-control-h</span>', '53', '—', '—', '—', '48']], 'tbl--tight')}</div>
        <div class="col fill">{tabela(['Seção', 'Espaço vertical (px)', 'Fonte'], [['Hero', 'altura mín. clamp(460, 66vh, 600); topo = header + 30; bloco 44/38', '.pr-hero__inner / __main'], ['Nichos', '64 / 72 (40 / 48 até 860)', '.cat-nav'], ['Mosaico', 'linhas de 262 (176 até 860) · gap 6', '.cat-nav__grid'], ['"Todos os Produtos"', '18 acima · altura 52', '.cat-nav__all'], ['Marketplace', '88 / 110 (60 no topo até 560)', '.catalogo'], ['Título → barra', '30', '.catalogo__head'], ['Barra → grade', '28', '.p-grid'], ['Grade', 'gap 20 (14 até 900; 12 até 560)', '.p-grid'], ['"Carregar mais"', '56 acima', '.catalogo__more'], ['Faixa de chamada', '96 (64 até 600)', '.cta-band'], ['Footer', '42 topo · 34 abaixo da grade', '.hw-footer']], 'tbl--tight', ['24%', '50%', '26%'])}
          <div class="nota"><b>Regra</b>Espaçamento vertical grande entre seções e pequeno dentro dos componentes. Os gaps de grade (6 px no mosaico, 20 px nos cards) são parte da identidade: o mosaico é quase contínuo; os cards respiram.</div></div></div>'''))
    c = R['card']; base = (c['_w'] + 60, c['_h'] + 60); o = 30
    pagina(corpo(titulo('06 · Espaçamentos e grids', 'Medidas do card', 'de produto.') + f'''
      <div class="row fill"><div class="col">{anot(C + '/Cards de Produtos/card-instrumentacao-normal.png', 110, 140, base=base, dims=[('h', o, 18, 295, '295 px'), ('v', 8, o, 295, '295 (1:1)'), ('h', o, o + c['corpo']['y'] + 6, 20, '20'), ('h', o + 275, o + c['corpo']['y'] + 6, 20, '20'), ('v', o + 282, o + 295, 18, '18'), ('h', o + 20, o + c['add']['y'] + c['add']['h'] + 4, 255, 'botão 255 × 48'), ('v', 8, o + 295, c['_h'] - 295, 'corpo 357')],
          legenda='<b>Card</b> · 1440 px (4 colunas) · medidas computadas no navegador')}</div>
        <div class="col fill">{tabela(['Elemento', 'Medida / propriedade', 'Seletor'], [
          ['Card', '295 × 652 px em 1440 · fundo #16212a · sem raio, sem borda', '.p-card'],
          ['Superfície da foto', 'aspect-ratio 1:1 · fundo = cor medida da foto (--fundo)', '.p-card__media'],
          ['Fotografia', 'object-fit: contain · miniatura 600 × 600 WebP', '.p-card__media img'],
          ['Corpo', 'padding 18 / 20 / 20 px · coluna flexível', '.p-card__body'],
          ['Meta (categoria + código)', 'DM Mono 9 px · marcador 7 × 7 px', '.p-card__meta'],
          ['Nome', 'margem 10 px · Manrope 700 17/1.3 · mín. 2 linhas (2,6em)', '.p-card__name'],
          ['Especificações', 'margem 14 px · linhas de 7 px vertical · colunas 44% / 56% · divisórias 1 px 12%', '.p-card__specs'],
          ['Bloco de compra', 'margin-top: auto (alinha cards da linha) · padding 18 px · gap 12 px', '.p-card__buy'],
          ['Preço', 'Manrope 700 26 px · "R$" 13 px #e04442 elevado 7 px', '.p-card__price'],
          ['Botão', 'largura total · mín. 48 px · padding 10/14 · ícone 20 px · gap 10', '.p-card__add'],
          ['Ver detalhes', 'Manrope 600 12 px · centralizado · seta desloca 4 px no hover', '.p-card__more'],
          ['Card no celular (≤560)', 'grade 118 px + 1fr · foto 118 × 118 · 2 atributos', '.p-grid .p-card'],
        ], 'tbl--tight', ['23%', '55%', '22%'])}</div></div>'''))
    pagina(corpo(titulo('06 · Espaçamentos e grids', 'Grades, raios, bordas,', 'sombras e camadas.') + f'''
      <div class="g2 fill"><div class="col">
        <h4>Colunas da grade de produtos</h4>{tabela(['Largura da janela', 'Colunas', 'Gap', 'Card'], [['> 1240 px', '4', '20 px', 'vertical'], ['901 – 1240 px', '3', '20 px', 'vertical'], ['561 – 900 px', '2', '14 px', 'vertical'], ['≤ 560 px', '1', '12 px', 'horizontal (foto à esquerda)']], 'tbl--tight')}
        {fig(C + '/Cards de Produtos/grade-de-produtos-4-colunas-1440.png', '<b>Grade</b> · 1440 px · 4 colunas · primeira linha', h=60, classe='ph--cover ph--dark')}
        <h4>Mosaico de nichos</h4><p class="small">Duas colunas 1,22fr / 1fr, linhas de 262 px, gap 6 px. O primeiro nicho (Elétrica) ocupa duas linhas. Até 860 px: uma coluna, linhas de 176 px.</p></div>
        <div class="col">{tabela(['Propriedade', 'Valor', 'Onde'], [
          ['Raio', '0 (cantos retos)', 'toda a interface'], ['Raio — exceções', '50%', 'ícones sociais do footer, WhatsApp'],
          ['Borda fina', '1 px · rgb(235 241 241 / 20%) ou 12%', 'divisórias, campos, quantidade'], ['Borda forte', '1 px · rgb(255 255 255 / 62%)', 'outline, carrinho do header'],
          ['Moldura de seleção', '2 px inset #0b1014', 'nicho ativo, botão "Todos"'], ['Foco', 'outline 2 px #f2f5f4 · offset 3 px', 'botões e cards (teclado)'],
          ['Sombra da barra', '0 14px 30px rgb(0 0 0 / 28%)', '.mk-bar'], ['Sombra do card (hover)', '0 22px 40px -14px rgb(0 0 0 / 60%) + anel 1 px azul 30%', '.p-card:hover'],
          ['Sombra do botão (hover)', '0 12px 26px -12px rgb(58 140 200 / 75%)', '.hw-btn--primary'], ['Painéis', '±24px 0 60px rgb(0 0 0 / 45%)', 'mini carrinho, filtros'], ['Notificação', '0 22px 46px rgb(0 0 0 / 45%)', '.hw-toast'],
        ], 'tbl--tight', ['28%', '44%', '28%'])}
        <h4>Camadas (z-index)</h4>{tabela(['Camada', 'Valor'], [['Barra do marketplace (sticky)', '90'], ['Header', '100'], ['Botão flutuante', '150'], ['Overlay', '200'], ['Painéis', '210'], ['Notificações', '300'], ['Lightbox', '400']], 'tbl--tight')}</div></div>'''))
    pagina(corpo(titulo('06 · Espaçamentos e grids', 'Breakpoints', 'reais do CSS.') + f'''
      <div class="row fill"><div class="col fill">{tabela(['Breakpoint', 'O que muda', 'Arquivo'], [
        ['min 1600', 'Container 1440 px; gutter 160 px', 'tokens.css'],
        ['max 1240', 'Grade 3 colunas; total some do botão da barra; header sem certificações; menu com gap 22', 'ecommerce.css, global.css'],
        ['max 1100', 'Menu responsivo (hambúrguer); gutter 72; texto do hero desce para o fluxo; carrinho/checkout em 1 coluna; ficha técnica em 1 coluna', 'global.css, tokens.css, ecommerce.css'],
        ['max 920', 'Header 72 px; seções 84 px', 'tokens.css'],
        ['max 900', 'Grade 2 colunas; barra deixa de ser fixa e quebra em linhas; alternador grade/lista some; produto em 1 coluna (foto quadrada no topo)', 'ecommerce.css'],
        ['max 860', 'Mosaico de nichos em 1 coluna (linhas de 176 px)', 'ecommerce.css'],
        ['max 850', 'Footer em 2 colunas', 'global.css'],
        ['max 720', 'Etapas mostram só o rótulo da etapa atual', 'ecommerce.css'],
        ['max 700 / 640', 'Lightbox compacto; tabela de especificações empilhada', 'componentes.css'],
        ['max 600', 'Celular: gutter 40; controles 48 px; formulário 1 coluna; barra de compra fixa na página de produto; footer com alvos de 44 px', 'vários'],
        ['max 560', 'Card horizontal (foto 118 px); 2 atributos; preço 22 px', 'ecommerce.css'],
      ], '', ['13%', '67%', '20%'])}</div>
      <div class="col" style="width:70mm"><div class="kpi"><b>11</b><span>breakpoints distintos</span></div><div class="kpi"><b>4 → 1</b><span>colunas de produto</span></div><div class="kpi"><b>0</b><span>overflow horizontal nas 7 larguras testadas (relatório de testes)</span></div>
      <div class="nota"><b>Pranchas comparativas</b>Capítulo 27 mostra as 7 larguras lado a lado. Capturas completas em <span class="mono">04 - Layouts das Interfaces</span>.</div></div></div>'''))

    # 07 Iconografia
    capitulo(7, 'Iconografia e elementos gráficos', 'II')
    pagina(corpo(titulo('07 · Iconografia', 'Ícones de traço fino,', 'desenho próprio.', 'SVG inline em grade 24 × 24, traço de 1,5 px, cor herdada (currentColor). Definidos em HW.icones (global.js) ou diretamente no HTML. Não há biblioteca externa nem licença a gerir.') + f'''
      <div class="row fill"><div class="col fill">{fig(EG + '/Ícones/prancha-de-icones.png', '<b>Biblioteca de ícones</b> · SVG individuais em 03 - Elementos Gráficos/Ícones e /SVG; PNG transparentes (escuro e claro) em Ícones/PNG', h=136, classe='ph--clean')}</div>
      <div class="col" style="width:66mm">{tabela(['Comportamento', 'Regra'], [['Seta de avanço', 'desloca 3 px à direita no hover (220 ms)'], ['Seta diagonal', 'desloca 2 px ↗ no hover'], ['Seta de retorno', 'desloca 3 px à esquerda'], ['Fechar', 'gira 90° no hover'], ['Remover', 'sobe 1 px e gira -8°'], ['Carrinho (card)', 'desloca 3 px à esquerda no hover'], ['Confirmação', 'entra com "pop" (escala .4 → 1,16 → 1, 360 ms)']], 'tbl--tight')}
      <div class="nota nota--vermelha"><b>Sem uso na versão final</b>Os ícones Energia, Suprimentos e Instrumentação continuam definidos em HW.icones, mas não aparecem na interface. Podem ser removidos ou reaproveitados com aprovação do Marketing.</div></div></div>'''))
    pagina(corpo(titulo('07 · Elementos gráficos', 'Marcadores, filetes', 'e texturas.', 'Os elementos decorativos são construídos em CSS (pseudo-elementos). Representações em PNG e SVG estão em 03 - Elementos Gráficos/Elementos Decorativos.') + f'''
      <div class="g4">{"".join(fig(EG + '/Elementos Decorativos/' + n + '.png', '', h=34) for n in ['marcador-eyebrow', 'marcadores-de-categoria', 'barra-do-nicho-ativo', 'sublinhado-ativo'])}</div>
      <div class="g4">{"".join(fig(EG + '/Elementos Decorativos/' + n + '.png', '', h=34) for n in ['filete-do-hero', 'barra-da-faixa-de-chamada', 'barra-de-erro', 'marcador-de-nota'])}</div>
      <div class="g3 fill">{fig(ID + '/Texturas/textura-hero-fotografia-com-overlay.png', '<b>Hero</b> · fotografia institucional + overlay', h=36)}{fig(ID + '/Texturas/textura-mascara-radial-da-fotografia-de-nicho.png', '<b>Nichos</b> · máscara radial funde a foto com o fundo', h=36)}{fig(ID + '/Texturas/textura-brilho-azul-do-marketplace.png', '<b>Marketplace</b> · brilho azul radial no canto', h=36)}</div>'''))
