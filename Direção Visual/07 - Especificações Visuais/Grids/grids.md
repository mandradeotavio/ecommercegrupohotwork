# Grids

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
