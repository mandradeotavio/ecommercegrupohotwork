# Design system — referências e tokens

Levantamento feito em 01/12/2026 sobre `https://grupohotwork.vercel.app/` com Chromium (Playwright), em 1440×900 e 390×844: capturas de tela, estilos computados dos elementos e leitura da folha de estilos pública (`/assets/index-*.css`). As capturas de referência estão em `docs/capturas/referencia-site-novo/`.

Os valores abaixo são **medidos**, não estimados. Onde o e-commerce precisou de algo que o site institucional não possui, o item está marcado como **derivado**.

## 1. Cores

| Token | Valor | Onde aparece no site institucional |
|---|---|---|
| `--hw-bg-deep` | `#080d11` | Fundo do hero, seção de soluções, manifesto |
| `--hw-bg-header` | `#0b1014` | Header após o scroll, menu mobile aberto |
| `--hw-surface` | `#111a20` | Seção de qualidade |
| `--hw-surface-2` | `#121c22` | Seção de setores |
| `--hw-text` / `--hw-text-strong` | `#f2f5f4` / `#f5f8f8` | Texto sobre fundo escuro |
| `--hw-muted` | `#b6c2c7` | Parágrafos, rótulos, segunda linha dos títulos |
| `--hw-line` | `rgb(235 241 241 / 20%)` | Divisórias e bordas de cards |
| `--hw-line-strong` | `rgb(255 255 255 / 62%)` | Borda do botão "Fale conosco" |
| `--hw-red` | `#c73636` | Botão primário |
| `--hw-red-bright` | `#e04442` | Marcador quadrado do eyebrow |
| `--hw-brand-primary` | `#bf3131` | Certificações ISO no header, foco no footer |
| `--hw-red-deep` | `#8e2026` | Início do gradiente da faixa de contato |
| `--hw-blue` | `#3a8cc8` | Hover de botões e cards, cor "técnica" |
| `--hw-blue-light` | `#b9dcf4` | Ações em fonte mono ("Ver explicação +") |
| `--hw-paper` | `#f5f7f6` | Painel claro das imagens nos cards de certificação |
| `--hw-ink` / `--hw-ink-muted` | `#17252d` / `#52646b` | Texto do footer claro |
| `--hw-success`, `--hw-error` | `#4cc38a`, `#ff8f8a` | **Derivados** (estados de formulário não existem no site) |

Gradientes observados: faixa de indicadores `linear-gradient(105deg,#111b21,#102a39 54%,#211417)`; faixa de contato `linear-gradient(115deg,#8e2026,#c73636 56%,#1d6f9f 154%)`; footer `linear-gradient(110deg,#f7f9f8,#eef3f4 64%,#f7f2f2)`; card `linear-gradient(145deg,#ffffff0f,#ffffff03)`; sobreposição do hero `linear-gradient(90deg,#050a0de8,#07171fa8 44%,#050a0d29)` + `linear-gradient(0deg,rgb(5 10 13/80%),transparent 45%)`; brilhos radiais vermelho (9% 78%) e azul (88% 12%).

## 2. Tipografia

| Uso | Família | Tamanho / peso | Detalhes |
|---|---|---|---|
| Títulos (h1, h2) | `"Barlow Condensed", Impact, sans-serif` | h1 63,4 px · h2 46 px · 800 | caixa alta, `letter-spacing -0.01em`, `line-height` 1,15 (h1) e 0,9 (h2); segunda linha em `--hw-muted` |
| Texto, navegação, botões | Manrope | corpo 14 px/1,8 · lead 17 px · botões e menu 12 px/600 | fonte variável 400–800 |
| Rótulos e códigos | DM Mono | 11 px, `letter-spacing .06em` ("01 / O GRUPO"); eyebrow 12 px `.13em`; micro 9 px `.1em` | |
| Legendas e títulos do footer | Arial | 11 px | |

**Atenção — ponto para decisão da direção de arte:** o site institucional declara *Barlow Condensed* nos títulos, mas **não carrega essa fonte** (as requisições trazem Manrope, DM Mono, Anton, Montserrat, Roboto Mono e Playfair Display). Na prática o navegador usa o fallback: **Impact** em Windows/macOS e a sans-serif padrão nos demais sistemas. O e-commerce reproduz exatamente a mesma pilha (`--hw-font-display`), de modo que os títulos ficam idênticos aos do site em cada máquina. Se a intenção for Barlow Condensed, basta carregar a fonte nos dois projetos; o token é único.

Manrope e DM Mono estão hospedadas localmente em `assets/fonts/` (subconjuntos latin e latin-ext).

## 3. Layout e espaçamento

- Container: `min(100% − 112px, 1240px)`; a partir de 1600 px `min(100% − 160px, 1440px)`; até 1100 px `100% − 72px`; até 600 px `100% − 40px`.
- Altura do header: 80 px (+1 px de borda); 72 px até 920 px.
- Espaçamento vertical de seção: 110 px (desktop). No e-commerce: 110 / 84 / 64 px.
- Grid de cards: `gap` 18 px, `padding` interno 25 px.
- **Cantos retos** em toda a interface (`border-radius: 0`); exceções no site: círculos das redes sociais e do WhatsApp.
- Sombras: discretas, só em hover de card (`0 18px 38px #0000002e`) e no header claro.

## 4. Componentes de referência reproduzidos

| Componente | Origem (classe no site) | Uso no e-commerce |
|---|---|---|
| Header fixo, transparente no topo e `#0b1014` com blur após o scroll | `.gh-header` | Header demonstrativo; item **Produtos** ativo (sublinhado vermelho de 2 px) e botão de cotação com contador, no mesmo desenho do botão "Fale conosco" |
| Menu mobile em painel abaixo do header, itens de 52 px e 16 px | `.gh-header nav.is-open` | Idem, com o item Produtos e o botão de cotação sempre visível ao lado do menu |
| Botão primário 53 px, 12 px/600, seta à direita; hover azul | `.gh-button-primary` | Ações principais |
| Link sublinhado com seta diagonal | `.gh-text-link` | Ações secundárias |
| Eyebrow com quadrado vermelho; rótulo "0N / SEÇÃO" | `.gh-eyebrow`, `.gh-label` | Hero e cabeçalhos de seção |
| Card escuro com painel de imagem claro, rótulo mono, título, rodapé com ação | `.gh-certification-card` | **Base dos cards de produto e de categoria** (hover: sobe 6 px, borda azul, gradiente azul) |
| Lista com linhas divisórias e item ativo em gradiente azul | `.gh-sector-selector` | Filtro de categoria |
| Faixa vermelha com barra azul de 5 px à esquerda | `.gh-contact` | Chamada "Monte sua cotação" |
| Footer claro em 4 colunas | `.gh-footer` | Footer demonstrativo |
| Botão flutuante de WhatsApp | `.whatsapp-float` | Reproduzido como demonstrativo; sobe no celular para não cobrir o CTA fixo |

Iconografia: SVG de traço fino (1,15–1,5 px), sem preenchimento, `viewBox 0 0 24 24`. Os ícones do e-commerce seguem o mesmo traço; as setas e o ícone de WhatsApp são os mesmos caminhos do site.

Fotografia: imagens industriais escuras, com tons quentes (metal incandescente) sob sobreposição escura. O hero de Produtos usa a fotografia oficial `hotwork-plant` do próprio site. As fotos de produto (fundo de estúdio cinza-claro) são apresentadas em painéis claros dentro de cards escuros, como os selos ISO.

## 5. Movimento

- Curva: `cubic-bezier(.22, 1, .36, 1)`; transições de 0,25–0,3 s.
- Entrada de elementos: opacidade + 20 px de deslocamento em 0,65 s, com atraso escalonado (`.gh-reveal`).
- Hover: seta desloca 2 px; card sobe 6 px; ação "+" gira.
- Modal: fundo com blur e conteúdo com `translateY(24px) scale(.965)` em 0,48 s — reutilizado na ampliação de fotos.
- `prefers-reduced-motion`: animações e transições desativadas, sem perda de função.

## 6. Direção de arte do e-commerce (v2)

Princípio: **hierarquia por escala e contraste, não por caixas**. Cada tela tem um único elemento dominante, um secundário e o restante recua.

| Tela | Dominante | Secundário | Recua |
|---|---|---|---|
| Produtos — hero | Título em `--hw-fs-mega` (até 92 px) sobre a fotografia oficial | Linha de apoio com fio vermelho | Trilha e rodapé em mono |
| Produtos — categorias | Mosaico assimétrico **claro** (`--hw-paper-2`): fotografia do equipamento integrada à superfície e título em caixa alta sobreposto | Contagem | — |
| Produtos — vitrine | Fotografias quadradas sem moldura sobre fundo escuro | Nome + código | Categoria (só em "Todos"); "Adicionar à cotação" surge no hover e fica fixo em telas de toque |
| Produto | Fotografia em meia tela (palco claro, fixo durante a rolagem) | Nome em 54 px, 3 especificações essenciais e CTA de 60 px | Ficha técnica completa em abas, na seção seguinte |
| Carrinho / finalização | Título em `--hw-fs-mega` | Painel de resumo **claro** com o total em 88 px e a única ação vermelha | Lista de itens só com fios |

Ritmo de superfícies na página Produtos: fotografia escura → claro → escuro → gradiente vermelho → claro (footer). O vermelho fica reservado para ação e estado ativo; o azul, para foco e hover.

Estado ativo de categoria: barra vermelha de 6 px, moldura escura e contagem invertida; as demais categorias ficam em cinza e com a fotografia dessaturada.

Retirado da vitrine em relação à primeira versão: descrição, três especificações, selo "Sob consulta" e botão "Ver detalhes" em cada card; coluna lateral com todos os filtros abertos; rótulos numerados de seção; estatísticas no hero. Nenhum dado foi removido de `produtos.json` — tudo continua na página do produto.

### Revisão 3 — marketplace

A vitrine voltou a ter densidade comercial, mantendo a hierarquia da v2. Ordem de leitura do card: fotografia → nome (17 px/700) → preço (26 px/700, "R$" em vermelho) e botão **Adicionar ao carrinho** (vermelho, 48 px, ícone de carrinho) → 2–3 atributos técnicos (rótulo mono de 9 px, valor de 12,5 px/600) → categoria e código.

Uso de cor com função: vermelho `--hw-red` = comprar; azul `--hw-blue` = hover e foco; verde `--hw-success` = adicionado / no carrinho; marcador quadrado de 7 px identifica a categoria (Elétrica `--hw-blue`, Suprimentos Gerais `--hw-orange`, Instrumentação e Controle `--hw-blue-light`), nos cards e nas abas. Cards em `--hw-surface-raised` sobre fundo `--hw-bg-header`, com as fotografias em superfície clara.

Barra de ferramentas única (`.mk-bar`): busca | Filtros | Ordenar | grade/lista | carrinho com contagem e total; abaixo, abas de categoria e quantidade de resultados.

A seção de categorias (mosaico) não foi alterada, exceto pelo botão "Todos os Produtos", que ganhou contorno escuro, ícone e contagem em destaque.

## 8. Movimento (revisão 4)

Referência: a curva `cubic-bezier(.22, 1, .36, 1)` e a entrada de 0,65 s / 20 px do site institucional (`--motion-ease`, `.gh-reveal`). O e-commerce usa a mesma curva como `--hw-ease-out` e organiza as demais durações em uma escala única:

| Token | Valor | Uso |
|---|---|---|
| `--hw-dur-micro` | 170 ms | ícones, contadores, pressionado |
| `--hw-dur-hover` | 220 ms | cor, contorno e sombra de botões e links |
| `--hw-dur-enter` | 360 ms | entrada de cards, conteúdos, etiquetas |
| `--hw-dur-exit` | 260 ms | saída (sempre mais curta que a entrada) |
| `--hw-dur-drawer` | 420 ms | abertura de painéis (fechamento: 340 ms) |
| `--hw-dur-image` | 700 ms | aproximação lenta da fotografia no hover |
| `--hw-dur-scroll-min/max` | 600–900 ms | rolagem por âncora, proporcional à distância |
| `--hw-stagger` | 38 ms | intervalo entre cards (máximo de 10 degraus) |
| `--hw-lift` | −4 px | elevação de card no hover |

Princípios: entradas desaceleram (`ease-out`), saídas aceleram (`ease-in`) e são mais curtas; trocas de ida e volta usam `ease-in-out`; resposta ao clique é quase imediata (80 ms). Hover com deslocamento só em dispositivos com ponteiro fino, para não "prender" estados em telas de toque.

## 7. Decisões próprias do e-commerce (derivadas)

- Componentes inexistentes no site institucional (campos de formulário, seletor de quantidade, abas, tabela técnica, painéis laterais, notificação) foram desenhados com os mesmos tokens: cantos retos, bordas `--hw-line`, rótulos em DM Mono, vermelho para ação e azul para foco/estado técnico.
- Estado de foco: contorno de 2 px claro sobre fundo escuro (o site usa vermelho, que tem contraste insuficiente em fundo escuro para um fluxo de formulário).
- Todos os tokens estão em `assets/css/tokens.css`.
