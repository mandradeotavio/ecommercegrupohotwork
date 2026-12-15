# Aplicações das cores

Todas as cores foram extraídas do CSS do protótipo (tokens.css e valores literais). Amostras em `Amostras/` (PNG e SVG), pranchas nesta pasta, variáveis em `cores.css` e `cores.json`.


## Institucionais

| Cor | HEX | RGB | Variável | Função | Onde é aplicada |
|---|---|---|---|---|---|
| Vermelho da marca | `#BF3131` | 191, 49, 49 | `--hw-brand-primary` | Vermelho institucional (certificações ISO no header) | Certificações do header; ícone do botão "Todos os Produtos"; contorno de foco sobre superfícies claras; ícone dos links no painel claro; hover dos links do footer |
| Vermelho de ação | `#C73636` | 199, 54, 54 | `--hw-red` | Cor primária de ação: comprar | Botão primário, "Adicionar ao carrinho", botão do carrinho na barra, contador do header, barra do nicho ativo, sublinhado do item ativo do menu, caixa marcada do filtro |
| Azul técnico | `#3A8CC8` | 58, 140, 200 | `--hw-blue` | Hover e foco: resposta da interface | Fundo de hover dos botões vermelhos e claros, foco dos campos, marcador da categoria Elétrica, barra lateral da faixa de chamada |

## Destaque

| Cor | HEX | RGB | Variável | Função | Onde é aplicada |
|---|---|---|---|---|---|
| Vermelho brilhante | `#E04442` | 224, 68, 66 | `--hw-red-bright` | Marcadores e sinais de atenção sobre fundo escuro | Quadrado do eyebrow, "R$" dos preços, marcador da etapa atual, barra do resumo de erros, hover dos links do menu, contagem nos grupos de filtro |
| Laranja | `#F05A28` | 240, 90, 40 | `--hw-orange` | Marcador de categoria | Quadrado da categoria Suprimentos Gerais (cards e abas) |
| Azul claro | `#B9DCF4` | 185, 220, 244 | `--hw-blue-light` | Ícones e ações secundárias em mono sobre escuro | Ícones da barra (busca, filtros), links mono ("Limpar filtros", "Ficha técnica completa"), marcador da categoria Instrumentação e Controle |
| Azul profundo | `#1D6F9F` | 29, 111, 159 | `--hw-blue-deep` | Estado pressionado | Fundo do botão "Adicionar ao carrinho" pressionado; ponto final do gradiente da faixa de chamada |
| Azul tinta | `#21658D` | 33, 101, 141 | `--hw-blue-ink` | Texto de ação sobre o footer claro | Botão "Fale conosco" do footer |

## Fundos

| Cor | HEX | RGB | Variável | Função | Onde é aplicada |
|---|---|---|---|---|---|
| Fundo profundo | `#080D11` | 8, 13, 17 | `--hw-bg-deep` | Fundo mais escuro | Hero, página de produto (coluna de informações), relacionados |
| Fundo do header | `#0B1014` | 11, 16, 20 | `--hw-bg-header` | Fundo principal do marketplace e dos painéis; tinta sobre superfícies claras | Header após rolagem, seção do marketplace, painéis laterais, texto e moldura dos cards de nicho, botão "Todos os Produtos" |
| Superfície | `#111A20` | 17, 26, 32 | `--hw-surface` | Superfície alternada | Faixa de abas da barra, ficha técnica, rodapé do painel de filtros |
| Papel | `#F2F4F4` | 242, 244, 244 | `--hw-paper-2` | Fundo claro de seção | Seção de escolha de nichos, painel de resumo do carrinho/checkout |

## Cards

| Cor | HEX | RGB | Variável | Função | Onde é aplicada |
|---|---|---|---|---|---|
| Superfície elevada | `#16212A` | 22, 33, 42 | `--hw-surface-raised` | Superfície dos cards e da barra de ferramentas | Card de produto (repouso), barra de busca/filtros |
| Card em hover | `#1A2731` | 26, 39, 49 | `literal (movimento.css)` | Superfície do card sob o cursor | Card de produto em hover (desktop com mouse) |
| Superfície de fotografia | `#F5F7F6` | 245, 247, 246 | `--hw-paper` | Fundo padrão atrás das fotografias | Usado quando o produto não tem cor de fundo própria (--fundo); cada fotografia tem sua cor de fundo medida no JSON |
| Card de nicho (padrão) | `#E6E8E8` | 230, 232, 232 | `literal (ecommerce.css)` | Fundo de reserva do card de nicho | Cada nicho usa a cor medida da sua fotografia: Elétrica #e0dfe2, Suprimentos #f1eff0, Instrumentação #e6e5e5 |

## Textos principais

| Cor | HEX | RGB | Variável | Função | Onde é aplicada |
|---|---|---|---|---|---|
| Texto | `#F2F5F4` | 242, 245, 244 | `--hw-text` | Texto corrido sobre escuro | Parágrafos, valores das especificações, campos |
| Texto forte | `#F5F8F8` | 245, 248, 248 | `--hw-text-strong` | Títulos e eyebrows sobre escuro | Eyebrow, texto do hero, faixa de chamada |
| Branco | `#FFFFFF` | 255, 255, 255 | `literal` | Máximo contraste | Nomes de produto, preços, botões vermelhos, estados ativos |
| Tinta | `#17252D` | 23, 37, 45 | `--hw-ink` | Texto sobre superfícies claras | Footer, painel de resumo, títulos de seção clara |

## Textos secundários

| Cor | HEX | RGB | Variável | Função | Onde é aplicada |
|---|---|---|---|---|---|
| Texto atenuado | `#B6C2C7` | 182, 194, 199 | `--hw-muted` | Informação secundária sobre escuro | Rótulos mono, contagens, metadados, links inativos |
| Contexto da marca | `#B8C5CA` | 184, 197, 202 | `literal (global.css)` | Subtítulo do bloco de marca | "Ecossistema industrial" e separadores no header |
| Tinta atenuada | `#52646B` | 82, 100, 107 | `--hw-ink-muted` | Informação secundária sobre claro | Footer, rótulos do resumo, legendas sobre papel |

## Botões

| Cor | HEX | RGB | Variável | Função | Onde é aplicada |
|---|---|---|---|---|---|
| Botão claro | `#F4F7F6` | 244, 247, 246 | `literal (global.css)` | Fundo do botão claro e da opção escolhida | Botão "Ver meu carrinho" da faixa vermelha, hover do botão outline, opção selecionada na página de produto |

## Confirmações

| Cor | HEX | RGB | Variável | Função | Onde é aplicada |
|---|---|---|---|---|---|
| Sucesso | `#4CC38A` | 76, 195, 138 | `--hw-success` | Confirmação de ação | Botão em "Adicionado", selo "No carrinho" |
| Texto sobre sucesso | `#06281A` | 6, 40, 26 | `literal` | Texto/ícone sobre o verde | Rótulo "Adicionado" e selo |

## Erros

| Cor | HEX | RGB | Variável | Função | Onde é aplicada |
|---|---|---|---|---|---|
| Erro | `#FF8F8A` | 255, 143, 138 | `--hw-error` | Mensagens e contorno de erro | Campos inválidos, links do resumo de erros |

## Externos

| Cor | HEX | RGB | Variável | Função | Onde é aplicada |
|---|---|---|---|---|---|
| WhatsApp (demonstrativo) | `#25D366` | 37, 211, 102 | `literal (global.css)` | Cor da marca WhatsApp no botão flutuante | Botão flutuante demonstrativo — não faz parte da paleta Hotwork |

## Transparências, bordas, overlays e desabilitados

| Grupo | Nome | Valor | Origem | Uso |
|---|---|---|---|---|
| Bordas | Linha | `rgb(235 241 241 / 20%)` | `--hw-line` | Divisórias e bordas padrão sobre escuro |
| Bordas | Linha suave | `rgb(235 241 241 / 12%)` | `--hw-line-soft` | Divisórias internas (barra, especificações do card, filtros) |
| Bordas | Linha forte | `rgb(255 255 255 / 62%)` | `--hw-line-strong` | Borda dos botões outline, do carrinho do header e do "Fale conosco" |
| Bordas | Linha sobre claro | `rgb(23 37 45 / 16%)` | `--hw-ink-line` | Divisórias no footer e no painel de resumo |
| Overlays | Overlay de painel | `rgb(5 10 13 / 78%)` | `literal (movimento.css)` | Escurece a página atrás do mini carrinho e dos filtros |
| Overlays | Fundo do lightbox | `rgb(5 10 13 / 96%)` | `literal (movimento.css)` | Fundo da ampliação de fotografia |
| Overlays | Etiqueta "Ampliar" | `rgb(11 16 20 / 88%)` | `literal (ecommerce.css)` | Indicador de ampliação sobre a fotografia |
| Overlays | Barra fixa de compra (celular) | `rgb(11 16 20 / 96%)` | `literal (ecommerce.css)` | Barra inferior da página de produto em até 600 px |
| Estados ativos | Hover azul | `rgb(58 140 200 / 18%)` | `literal` | Fundo de hover do botão Filtros e dos botões de ícone |
| Estados ativos | Hover da quantidade | `rgb(58 140 200 / 20%)` | `literal` | Hover dos botões − e + |
| Estados ativos | Etiqueta de filtro | `rgb(58 140 200 / 16%)` | `literal` | Fundo das etiquetas de filtros ativos (borda a 55%) |
| Estados ativos | Campo em foco | `rgb(58 140 200 / 8%)` | `literal` | Fundo dos campos em foco e das notas informativas |
| Estados ativos | Pagamento escolhido | `rgb(199 54 54 / 14%)` | `literal` | Fundo da forma de pagamento selecionada |
| Erros | Fundo do resumo de erros | `rgb(224 68 66 / 12%)` | `literal` | Caixa de erros do checkout |
| Elementos desabilitados | Desabilitado | `opacity: .45` | `.hw-btn[disabled]` | Botões desabilitados ficam a 45% de opacidade, sem sombra |
| Elementos desabilitados | Quantidade mínima | `opacity: .3` | `.hw-qty button[disabled]` | Botão "−" quando a quantidade é 1 |
| Elementos desabilitados | Nicho não selecionado | `rgb(11 16 20 / 42%)` | `literal` | Texto dos nichos que recuam quando outro está selecionado (foto a 45% e em tons de cinza) |

## Gradientes

| Nome | Variável | Valor | Uso | Status |
|---|---|---|---|---|
| hero-overlay | `--hw-grad-hero-overlay` | `linear-gradient(90deg, #050a0de8, #07171fa8 44%, #050a0d29), linear-gradient(0deg, rgb(5 10 13 / 80%), transparent 45%)` | Overlay sobre a fotografia do hero: escurece a esquerda (texto) e a base | Em uso |
| faixa-de-chamada | `--hw-grad-contact` | `linear-gradient(115deg, #8e2026, #c73636 56%, #1d6f9f 154%)` | Faixa vermelha "Precisa de ajuda técnica?" no fim da página Produtos | Em uso |
| footer | `--hw-grad-footer` | `linear-gradient(110deg, #f7f9f8, #eef3f4 64%, #f7f2f2)` | Fundo do footer claro | Em uso |
| brilho-azul | `--hw-glow-blue` | `radial-gradient(circle at 88% 12%, rgb(58 140 200 / 20%), transparent 25%)` | Brilho radial no canto superior direito do marketplace e da coluna de informações do produto | Em uso |
| prova | `--hw-grad-proof` | `linear-gradient(105deg, #111b21, #102a39 54%, #211417)` | Previsto para o cabeçalho das páginas internas; anulado pela revisão v2 (background: none) | Definido, sem efeito visível |
| brilho-vermelho | `--hw-glow-red` | `radial-gradient(circle at 9% 78%, rgb(199 54 54 / 18%), transparent 25%)` | Herdado do site institucional | Definido, não utilizado |
| card | `--hw-grad-card` | `linear-gradient(145deg, rgb(255 255 255 / 6%), rgb(255 255 255 / 1%))` | Herdado do site institucional | Definido, não utilizado |
| card-hover | `--hw-grad-card-hover` | `linear-gradient(145deg, rgb(58 140 200 / 18%), rgb(255 255 255 / 3%))` | Herdado do site institucional | Definido, não utilizado |
| mascara-nicho | `literal (ecommerce.css)` | `radial-gradient(closest-side, #000 72%, transparent 100%)` | Máscara que funde a fotografia do nicho com o fundo do card (mask-image) | Em uso |
| mascara-palco | `literal (ecommerce.css)` | `linear-gradient(90deg, transparent, #000 6%, #000 94%, transparent) + linear-gradient(transparent, #000 6%, #000 94%, transparent)` | Máscara que funde as bordas da fotografia com o palco da página de produto | Em uso |

## Regras de combinação

- **Fundos:** #080d11 (hero, produto), #0b1014 (marketplace, painéis), #111a20 (faixas), #16212a (cards e barra); #f2f4f4 para seções claras (nichos, resumo).
- **Ações comerciais:** #c73636 com texto branco; hover #3a8cc8; pressionado #1d6f9f; confirmado #4cc38a com texto #06281a.
- **Informação secundária:** #b6c2c7 sobre escuro; #52646b sobre claro; rótulos em DM Mono.
- **Estados de interação:** foco com contorno 2 px #f2f5f4 (escuro) ou #bf3131 (claro); fundos azuis translúcidos (8–20%) para hover e foco de campos.
- **Categorias:** Elétrica #3a8cc8 · Suprimentos Gerais #f05a28 · Instrumentação e Controle #b9dcf4 (só como marcador de 7 × 7 px).