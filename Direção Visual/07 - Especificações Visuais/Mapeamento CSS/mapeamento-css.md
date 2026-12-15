# Mapeamento CSS

Onde cada propriedade visual documentada vive no protótipo.

| Propriedade / componente | Arquivo | Seletor | Tokens |
|---|---|---|---|
| Header (demonstrativo) | global.css | `.hw-header` (+7) | `--hw-header-h, --hw-bg-header, --hw-red, --hw-line-strong` |
| Hero | ecommerce.css | `.pr-hero` (+4) | `--hw-fs-mega, --hw-grad-hero-overlay, --hw-red` |
| Card de nicho | ecommerce.css, movimento.css | `.cat-nav` (+6) | `--fundo, --hw-paper-2, --hw-red, --hw-dur-drawer, --hw-dur-image` |
| Botão "Todos os Produtos" | ecommerce.css | `.cat-nav__all button` (+0) | `--hw-bg-header, --hw-brand-primary, --hw-red` |
| Barra de ferramentas | ecommerce.css | `.mk-bar` (+7) | `--hw-surface-raised, --hw-z-sticky` |
| Abas de categoria | ecommerce.css | `.cat-tabs` (+1) | `--cat-eletrica, --cat-suprimentos, --cat-instrumentacao` |
| Painel de filtros | ecommerce.css, componentes.css | `.filters` (+4) | `--hw-dur-drawer, --hw-ease-out` |
| Etiquetas de filtro | componentes.css, ecommerce.css | `.active-filters` (+2) | `—` |
| Card de produto | ecommerce.css, movimento.css | `.p-card` (+11) | `--fundo, --hw-surface-raised, --hw-lift, --hw-dur-enter, --hw-stagger` |
| Preço | ecommerce.css | `.p-card__price` (+3) | `--hw-red-bright` |
| Galeria e lightbox | ecommerce.css, componentes.css | `.pd-stage` (+5) | `--fundo, --hw-dur-image` |
| Opções do produto | ecommerce.css | `.pd-options` (+1) | `—` |
| Seletor de quantidade | componentes.css | `.hw-qty` (+0) | `--hw-control-h` |
| Abas da ficha técnica | componentes.css, ecommerce.css | `.hw-tabs` (+4) | `—` |
| Mini carrinho | componentes.css, ecommerce.css, movimento.css | `.hw-drawer` (+5) | `--hw-shadow-drawer, --hw-dur-drawer` |
| Item do carrinho | ecommerce.css | `.cart-item` (+7) | `—` |
| Resumo do pedido | ecommerce.css | `.summary` (+3) | `--hw-paper-2, --hw-ink` |
| Formulário de checkout | componentes.css, ecommerce.css | `.form-section` (+7) | `--hw-error, --hw-blue` |
| Notificação | componentes.css, movimento.css | `.hw-toast-region` (+1) | `--hw-z-toast` |
| Etapas | ecommerce.css | `.steps` (+0) | `--hw-red-bright` |
| Faixa de chamada | ecommerce.css | `.cta-band` (+0) | `--hw-grad-contact` |
| Footer (demonstrativo) | global.css | `.hw-footer` (+4) | `--hw-grad-footer, --hw-ink` |
| Botão WhatsApp (demonstrativo) | global.css | `.hw-whatsapp` (+0) | `--hw-z-float` |

## Arquivos

| Arquivo | Conteúdo |
|---|---|
| assets/css/tokens.css | @font-face e todas as variáveis --hw-* (cores, tipografia, layout, sombras, movimento, camadas) + ajustes por breakpoint |
| assets/css/global.css | reset, container, tipografia base, botões (.hw-btn), links, header, footer, WhatsApp, movimento reduzido |
| assets/css/componentes.css | campos, checkbox, quantidade, etiquetas, painéis, mini carrinho, notificações, lightbox, abas, tabela de especificações, notas, cabeçalho das páginas internas |
| assets/css/ecommerce.css | hero, nichos, marketplace, cards, faixa de chamada, página de produto, carrinho, checkout, confirmação, responsivo |
| assets/css/movimento.css | estados (hover, pressionado, foco, desabilitado), keyframes, entrada dos cards, painéis, transições entre páginas, movimento reduzido |