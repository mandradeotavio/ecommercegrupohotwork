# Inventário de Componentes

E-commerce Grupo Hotwork Brasil · protótipo revisão 4 · 02/12/2026

Referência rápida para o TI. Capturas de cada componente em `05 - Biblioteca de Componentes/<pasta>`; anatomia anotada no manual (PDF). Caminhos de arquivo são do projeto do protótipo (`assets/css`, `assets/js`).

## Header (demonstrativo)

- **Função:** Navegação institucional, acesso ao carrinho
- **Página:** Todas
- **HTML:** gerado por global.js
- **CSS:** global.css
- **JavaScript:** global.js
- **Classes e seletores:** `.hw-header, .hw-header.is-scrolled, .hw-nav, .hw-nav > a.is-active, .hw-nav-contact, .hw-cart-btn, .hw-cart-count, .hw-menu`
- **Variáveis:** `--hw-header-h, --hw-bg-header, --hw-red, --hw-line-strong`
- **Estados:** transparente · sólido (rolagem) · menu aberto · contador vazio/preenchido · bump
- **Interações:** abre mini carrinho; menu ≤ 1100
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Header/`

## Hero

- **Função:** Abertura editorial
- **Página:** Produtos
- **HTML:** index.html
- **CSS:** ecommerce.css
- **JavaScript:** —
- **Classes e seletores:** `.pr-hero, .pr-hero__media, .pr-hero__copy, .pr-hero__foot, .pr-hero__cue`
- **Variáveis:** `--hw-fs-mega, --hw-grad-hero-overlay, --hw-red`
- **Estados:** chamada em hover
- **Interações:** "Ver catálogo" rola até #catalogo (HW.rolarPara)
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Hero/ · 02 - Imagens/Hero`

## Card de nicho

- **Função:** Entrada por categoria (filtro + âncora)
- **Página:** Produtos
- **HTML:** montado por catalogo.js
- **CSS:** ecommerce.css, movimento.css
- **JavaScript:** catalogo.js
- **Classes e seletores:** `.cat-nav, .cat-nav__grid, .cat-card, .cat-card--lg, .cat-card__n, .cat-card__title, .cat-card__count`
- **Variáveis:** `--fundo, --hw-paper-2, --hw-red, --hw-dur-drawer, --hw-dur-image`
- **Estados:** normal · hover · selecionado (aria-pressed) · recuado · foco
- **Interações:** definirCategoria(slug, {rolar: "sempre"})
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Escolha de Nichos/ · 02 - Imagens/Categorias`

## Botão "Todos os Produtos"

- **Função:** Alternativa às categorias
- **Página:** Produtos
- **HTML:** catalogo.js
- **CSS:** ecommerce.css
- **JavaScript:** catalogo.js
- **Classes e seletores:** `.cat-nav__all button`
- **Variáveis:** `--hw-bg-header, --hw-brand-primary, --hw-red`
- **Estados:** ativo · inativo · hover · foco
- **Interações:** remove a categoria e rola até o marketplace
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Escolha de Nichos/`

## Barra de ferramentas

- **Função:** Busca, filtros, ordenação, vista, carrinho
- **Página:** Produtos
- **HTML:** index.html
- **CSS:** ecommerce.css
- **JavaScript:** catalogo.js
- **Classes e seletores:** `.mk-bar, .mk-bar__main, .search, .mk-btn, .mk-sort, .view-toggle, .mk-cart, .mk-bar__sub`
- **Variáveis:** `--hw-surface-raised, --hw-z-sticky`
- **Estados:** busca vazia/preenchida/foco · contadores
- **Interações:** fixa no desktop; estática ≤ 900
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Busca e Filtros/`

## Abas de categoria

- **Função:** Troca de categoria dentro da vitrine
- **Página:** Produtos
- **HTML:** catalogo.js
- **CSS:** ecommerce.css
- **JavaScript:** catalogo.js
- **Classes e seletores:** `.cat-tabs, .f-cat`
- **Variáveis:** `--cat-eletrica, --cat-suprimentos, --cat-instrumentacao`
- **Estados:** normal · hover · ativa
- **Interações:** rola só se necessário
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Busca e Filtros/`

## Painel de filtros

- **Função:** Facetas contextuais
- **Página:** Produtos
- **HTML:** index.html (#filtros) + catalogo.js
- **CSS:** ecommerce.css, componentes.css
- **JavaScript:** catalogo.js, filtros.js, global.js (HW.painel)
- **Classes e seletores:** `.filters, .filters__head, .f-group, .hw-check, .filters__foot`
- **Variáveis:** `--hw-dur-drawer, --hw-ease-out`
- **Estados:** aberto · grupo aberto · opção marcada · sem resultados na opção
- **Interações:** foco preso, Esc fecha
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Busca e Filtros/`

## Etiquetas de filtro

- **Função:** Mostrar e remover filtros ativos
- **Página:** Produtos
- **HTML:** catalogo.js
- **CSS:** componentes.css, ecommerce.css
- **JavaScript:** catalogo.js
- **Classes e seletores:** `.active-filters, .hw-chip, .clear-all`
- **Variáveis:** `—`
- **Estados:** entrada (hw-chip-in)
- **Interações:** remove filtro; "Limpar filtros"
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Botões/`

## Card de produto

- **Função:** Unidade de venda
- **Página:** Produtos, Produto (relacionados)
- **HTML:** global.js (HW.cardProduto)
- **CSS:** ecommerce.css, movimento.css
- **JavaScript:** global.js, carrinho.js
- **Classes e seletores:** `.p-card, .p-card__media, .p-card__incart, .p-card__meta, .p-card__cat, .hw-tag--code, .p-card__name, .p-card__specs, .p-card__buy, .p-card__price, .p-card__add, .p-card__more`
- **Variáveis:** `--fundo, --hw-surface-raised, --hw-lift, --hw-dur-enter, --hw-stagger`
- **Estados:** normal · hover · foco · pressionado · adicionado · no carrinho · lista · celular
- **Interações:** adicionar sem abrir o carrinho; entrada sequencial; FLIP
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Cards de Produtos/`

## Preço

- **Função:** Valor comercial (demonstrativo)
- **Página:** Várias
- **HTML:** global.js (HW.precoHTML)
- **CSS:** ecommerce.css
- **JavaScript:** global.js (HW.moeda)
- **Classes e seletores:** `.p-card__price, .hw-price, .pd-price, .hw-price-note`
- **Variáveis:** `--hw-red-bright`
- **Estados:** —
- **Interações:** formatação pt-BR
- **Capturas e recursos:** `05 - Biblioteca de Componentes/03 - Elementos Gráficos/Outros Elementos`

## Galeria e lightbox

- **Função:** Fotografias do produto
- **Página:** Produto
- **HTML:** produto.js
- **CSS:** ecommerce.css, componentes.css
- **JavaScript:** produto.js
- **Classes e seletores:** `.pd-stage, .pd-gallery__main, .pd-gallery__thumbs, .pd-gallery__zoom, .pd-gallery__count, .hw-lightbox`
- **Variáveis:** `--fundo, --hw-dur-image`
- **Estados:** hover · troca · ampliado
- **Interações:** setas, Esc, foco devolvido
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Galeria de Produtos/`

## Opções do produto

- **Função:** Escolha de modelo/variação
- **Página:** Produto
- **HTML:** produto.js
- **CSS:** ecommerce.css
- **JavaScript:** produto.js
- **Classes e seletores:** `.pd-options, .pd-option`
- **Variáveis:** `—`
- **Estados:** normal · hover · selecionada · foco
- **Interações:** grava a configuração no item
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Galeria de Produtos/`

## Seletor de quantidade

- **Função:** Quantidade
- **Página:** Produto, mini carrinho, carrinho
- **HTML:** carrinho.js, produto.js
- **CSS:** componentes.css
- **JavaScript:** carrinho.js
- **Classes e seletores:** `.hw-qty`
- **Variáveis:** `--hw-control-h`
- **Estados:** mínimo desabilitado · hover · pressionado
- **Interações:** atualiza totais na hora
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Botões/`

## Abas da ficha técnica

- **Função:** Divulgação progressiva
- **Página:** Produto
- **HTML:** produto.js
- **CSS:** componentes.css, ecommerce.css
- **JavaScript:** produto.js
- **Classes e seletores:** `.hw-tabs, .hw-tabs__tab, .hw-tabs__panel, .hw-spec-table, .pd-tech`
- **Variáveis:** `—`
- **Estados:** aba ativa
- **Interações:** teclado: setas, Home, End
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Galeria de Produtos/`

## Mini carrinho

- **Função:** Revisão rápida
- **Página:** Todas
- **HTML:** carrinho.js
- **CSS:** componentes.css, ecommerce.css, movimento.css
- **JavaScript:** carrinho.js, global.js (HW.painel, HW.colapsar)
- **Classes e seletores:** `.hw-drawer, .hw-drawer__head, .hw-mini-item, .hw-drawer__foot, .hw-drawer__total, .hw-overlay`
- **Variáveis:** `--hw-shadow-drawer, --hw-dur-drawer`
- **Estados:** vazio · preenchido · removendo
- **Interações:** nunca abre sozinho; foco preso
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Carrinho/`

## Item do carrinho

- **Função:** Linha do pedido
- **Página:** Carrinho
- **HTML:** carrinho.js
- **CSS:** ecommerce.css
- **JavaScript:** carrinho.js
- **Classes e seletores:** `.cart-item, .cart-item__media, __name, __config, __unit, __controls, __sub, __obs`
- **Variáveis:** `—`
- **Estados:** observação aberta · removendo
- **Interações:** quantidade e remoção no lugar
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Carrinho/`

## Resumo do pedido

- **Função:** Totais e ação final
- **Página:** Carrinho, checkout, confirmação
- **HTML:** carrinho.js, cotacao.js
- **CSS:** ecommerce.css
- **JavaScript:** carrinho.js, cotacao.js
- **Classes e seletores:** `.summary, .summary__lines, .summary__total, .summary__list`
- **Variáveis:** `--hw-paper-2, --hw-ink`
- **Estados:** fixo ao rolar
- **Interações:** valores com tick
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Carrinho/ · Checkout/`

## Formulário de checkout

- **Função:** Dados e pagamento (simulado)
- **Página:** Checkout
- **HTML:** cotacao.js
- **CSS:** componentes.css, ecommerce.css
- **JavaScript:** cotacao.js
- **Classes e seletores:** `.form-section, .form-grid, .hw-field, .hw-input, .hw-select, .hw-textarea, .form-errors, .pay`
- **Variáveis:** `--hw-error, --hw-blue`
- **Estados:** foco · válido · erro · máscara · pagamento escolhido
- **Interações:** validação (REGRAS) e resumo de erros focado
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Formulários/ · Checkout/`

## Notificação

- **Função:** Confirmação de adição
- **Página:** Produtos, Produto
- **HTML:** carrinho.js
- **CSS:** componentes.css, movimento.css
- **JavaScript:** carrinho.js
- **Classes e seletores:** `.hw-toast-region, .hw-toast`
- **Variáveis:** `--hw-z-toast`
- **Estados:** entrada · saída · recolhida com painel aberto
- **Interações:** fecha em 6 s
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Notificações/`

## Etapas

- **Função:** Progresso da compra
- **Página:** Carrinho, checkout, confirmação
- **HTML:** HTML das páginas
- **CSS:** ecommerce.css
- **JavaScript:** —
- **Classes e seletores:** `.steps`
- **Variáveis:** `--hw-red-bright`
- **Estados:** atual · concluída
- **Interações:** —
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Carrinho/`

## Faixa de chamada

- **Função:** Acesso ao carrinho no fim da página
- **Página:** Produtos
- **HTML:** index.html
- **CSS:** ecommerce.css
- **JavaScript:** —
- **Classes e seletores:** `.cta-band`
- **Variáveis:** `--hw-grad-contact`
- **Estados:** botão claro hover
- **Interações:** —
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Botões/`

## Footer (demonstrativo)

- **Função:** Rodapé institucional
- **Página:** Todas
- **HTML:** gerado por global.js
- **CSS:** global.css
- **JavaScript:** global.js
- **Classes e seletores:** `.hw-footer, .hw-footer__grid, .hw-footer__links, .hw-footer__social, .hw-footer__cta`
- **Variáveis:** `--hw-grad-footer, --hw-ink`
- **Estados:** links hover
- **Interações:** links não navegam
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Footer/`

## Botão WhatsApp (demonstrativo)

- **Função:** Contato flutuante
- **Página:** Todas
- **HTML:** gerado por global.js
- **CSS:** global.css
- **JavaScript:** global.js
- **Classes e seletores:** `.hw-whatsapp`
- **Variáveis:** `--hw-z-float`
- **Estados:** hover
- **Interações:** não envia mensagens
- **Capturas e recursos:** `05 - Biblioteca de Componentes/Footer/`
