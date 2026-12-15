# E-commerce industrial — Grupo Hotwork Brasil (protótipo)

Protótipo navegável de alta fidelidade da página **Produtos** e de toda a jornada de compra (catálogo → produto → carrinho → checkout → confirmação), para aprovação da direção de arte e encaminhamento à equipe de TI.

> **Preços ilustrativos.** Todos os valores em R$ são fictícios, criados apenas para o protótipo. Não representam preços comerciais do Grupo Hotwork Brasil. Nenhum pagamento é processado.

- Direção visual: novo site institucional — https://grupohotwork.vercel.app/
- Conteúdo, dados técnicos e fotografias: site atual — https://hotworkbrasil.com.br/produtos/
- **30 produtos** migrados (Elétrica 9 · Suprimentos Gerais 15 · Instrumentação e Controle 6), 36 fotografias oficiais.

## Executar localmente

Site estático, sem compilação e sem dependências. É necessário um servidor HTTP (o catálogo é lido com `fetch`):

```bash
python3 -m http.server 8765
# abrir http://localhost:8765/
```

`index.html` é diretamente a página Produtos.

## Estrutura

```
/
├── index.html                 Produtos: hero, categorias, busca, filtros, grade
├── produto.html               Página individual (?id=<identificador único>)
├── carrinho.html              Meu carrinho
├── finalizar-cotacao.html     Checkout simulado (o nome do arquivo foi mantido da 1ª versão)
├── confirmacao.html           Confirmação demonstrativa
├── assets/
│   ├── css/
│   │   ├── tokens.css         Design tokens (variáveis CSS) e fontes
│   │   ├── global.css         Reset, tipografia, botões, header e footer
│   │   ├── componentes.css    Campos, quantidade, painéis, notificação, abas, tabela técnica
│   │   ├── ecommerce.css      Hero, categorias, catálogo, card, produto, carrinho, checkout
│   │   └── movimento.css      Estados, microinterações e transições (carregado por último)
│   ├── js/
│   │   ├── global.js          Namespace HW, utilitários, carga do catálogo, header/footer, painéis, foco
│   │   ├── filtros.js         Busca, filtros facetados e ordenação (lógica pura, sem DOM)
│   │   ├── carrinho.js        Estado da cotação, contador, mini carrinho, notificação, página do carrinho
│   │   ├── catalogo.js        Interface da página Produtos
│   │   ├── produto.js         Galeria, ampliação, opções, abas, relacionados
│   │   └── cotacao.js         Checkout simulado: máscaras, validação, confirmação
│   ├── data/produtos.json     FONTE ÚNICA do catálogo
│   ├── images/brand/          Logotipos oficiais (extraídos do site novo, sem alteração)
│   ├── images/institucional/  Fotografia do hero (site novo)
│   ├── images/produtos/       <categoria>/<código>-<slug>/NN.webp e NN-600.webp
│   │   └── _originais/        Arquivos originais baixados (referência; não usados pelo front-end)
│   └── fonts/                 Manrope e DM Mono (woff2)
├── docs/
│   ├── design-system.md       Referências visuais e tokens medidos no site novo
│   ├── inventario-produtos.md Produtos, imagens, inconsistências e duplicidades
│   ├── relatorio-testes.md    Testes executados e resultados
│   └── capturas/              Telas do site de referência e do e-commerce (7 larguras)
└── ferramentas/               Scripts de extração e de teste (não são dependências do site)
```

Os ícones são SVG embutidos (`HW.icones` em `global.js`), no mesmo traço do site institucional.

## Dados dos produtos

`assets/data/produtos.json` → `{ categorias: [...], produtos: [...] }`. Cada produto:

| Campo | Descrição |
|---|---|
| `id` | Chave única: `<categoria>-<código>-<slug>`. Usada na URL, no carrinho e nos relacionados |
| `codigo` | Código original ("ID: 003"), **apenas para exibição** — o código 010 é duplicado na origem |
| `nome`, `tituloOriginal`, `categoria`, `tipo` | Identificação |
| `descricao`, `resumo` | Texto técnico completo e trecho inicial usado nos cards |
| `especificacoes[]` | `{ rotulo, valor }` — atributos originais, na ordem publicada |
| `destaques[]` | Até 3 atributos essenciais exibidos no topo da página do produto |
| `opcoes[]` | `{ nome, valores[] }` — alternativas escritas na origem ("125A ou 150A") |
| `modelosReferencia[]`, `marcasReferencia[]` | Citações do catálogo; **não** são variações comerciais |
| `facetas` | `aplicacao`, `corrente`, `temperatura`, `material`, `sinal` — base dos filtros |
| `aplicacao`, `nomeInternacional`, `ncm` | Informação comercial original |
| `imagens[]` | `src` (resolução original), `thumb` (600 px), `alt`, `largura`, `altura`, `fundo`, `origem` |
| `comercial` | `{ modelo: "venda", preco, moeda: "BRL", precoIlustrativo: true, estoque: null, disponibilidade: null }` |
| `notas[]` | Divergências encontradas na origem |
| `origem`, `ordem` | URL da página de origem e ordem de publicação |

Para regenerar: `ferramentas/extrair_catalogo.py` (lê o HTML das três páginas) e `ferramentas/gerar_dados.py` (monta o JSON e converte as imagens). A tabela de curadoria dos campos derivados está no início de `gerar_dados.py`.

## Preços demonstrativos

- Ficam **somente** em `assets/data/produtos.json`, no campo `comercial.preco` de cada produto (número, em reais). O arquivo traz também `precosIlustrativos: true` e `avisoPrecos`.
- Para substituir pelos valores reais, basta alterar esse campo (ou a tabela `PRECOS` em `ferramentas/gerar_dados.py`). A interface lê o preço por `HW.precoDe(produto)` e formata com `HW.moeda()` (`global.js`); nada mais precisa mudar.
- Os valores são plausíveis e proporcionais ao tipo de item (de R$ 3,60 em miçangas cerâmicas a R$ 18.450,00 no registrador gráfico), mas **inventados**.
- As opções de configuração (ex.: 125A ou 150A) não alteram o preço no protótipo. Não há descontos, promoções nem parcelamento.
- Frete não é calculado: aparece como "Calculado no checkout" / "A calcular" (`calcularFrete()` em `cotacao.js`).
- A interface indica "Preços ilustrativos" no marketplace, na página de produto, no mini carrinho, no carrinho, no checkout e na confirmação.

## Filtros e busca

- Lógica em `filtros.js`; interface em `catalogo.js`.
- Busca em tempo real sobre nome, código, categoria, tipo, descrição, modelos, marcas, nome internacional, aplicação, especificações, opções e NCM. Ignora acentos e caixa; todos os termos precisam ocorrer. Termos com dígitos casam também sem espaços/pontuação (`60A`, `85444900`).
- Grupos: categoria, tipo de produto, aplicação industrial, fabricante de referência, modelo de referência e características técnicas (corrente, temperatura máxima, material, sinal/calibração).
- Categoria: mosaico no topo e abas na barra de ferramentas. Demais filtros ficam em um **painel expansível** (botão *Filtros*), para não competir com as fotografias.
- Filtros **contextuais**: um grupo só aparece se algum produto do contexto atual tiver o dado. Dentro do grupo vale "OU"; entre grupos, "E". As contagens consideram os demais filtros ativos.
- Filtro por **faixa de preço** (até R$ 100; R$ 100 a 500; R$ 500 a 2.000; acima de R$ 2.000).
- Ordenação: padrão, menor preço, maior preço, A–Z, Z–A, código.
- Selecionar uma categoria (mosaico ou abas) filtra a vitrine no lugar: sem recarregar, sem rolar e sem mover o foco.
- O estado vai para a URL (`?cat=…&q=…&tipo=…`), o que permite compartilhar um filtro e faz o botão **Voltar para produtos** restaurar a navegação anterior.

## Carrinho

- API em `HW.carrinho` (`carrinho.js`): `adicionar`, `definirQtd`, `definirObs`, `remover`, `limpar`, `itens`, `subtotal`, `total`, `qtdDoProduto`, `aoMudar`.
- Uma linha é identificada por **produto + configuração**. Repetir a mesma configuração soma a quantidade; configuração diferente cria outra linha.
- Preço unitário, subtotal por linha e total recalculados a cada mudança de quantidade (card, mini carrinho, página do carrinho e barra do marketplace).
- Os cards mostram o selo "No carrinho · N" para produtos já adicionados.

## Persistência

| Chave | Local | Conteúdo |
|---|---|---|
| `hotwork.cotacao.v1` | `localStorage` | `{ v: 1, itens: [{ id, opcoes, qtd, obs }] }` |
| `hotwork.catalogo.prefs.v1` | `localStorage` | `{ vista: "grade"|"lista", ord }` |
| `hotwork.catalogo.retorno` | `sessionStorage` | Filtros e busca da última visita ao catálogo |
| `hotwork.cotacao.confirmacao` | `sessionStorage` | Número demonstrativo do pedido, data, forma de pagamento escolhida, total e itens |

Nenhum dado pessoal é gravado: os campos do formulário existem apenas em memória. A observação técnica por item (`obs`) é gravada com o carrinho. Dados corrompidos ou itens de produtos inexistentes são descartados na leitura.

## Cache durante a revisão

Os links de CSS, JS e `produtos.json` levam um parâmetro de versão (`?v=…`) para que o navegador não use arquivos antigos (o `python3 -m http.server` não envia cabeçalhos de cache). Ao alterar esses arquivos, atualize o valor nas cinco páginas HTML e em `HW.carregarCatalogo()` (`global.js`).

## Movimento e transições

Todo o comportamento de movimento está em dois lugares:

| Onde | O quê |
|---|---|
| `assets/css/tokens.css` (bloco *Movimento*) | Durações e curvas: `--hw-dur-micro` 170 ms, `--hw-dur-hover` 220 ms, `--hw-dur-enter` 360 ms, `--hw-dur-exit` 260 ms, `--hw-dur-drawer` 420 ms, `--hw-dur-image` 700 ms, `--hw-dur-scroll-min/max` 600–900 ms, `--hw-stagger` 38 ms; curvas `--hw-ease-out` (a do site institucional), `--hw-ease-in-out`, `--hw-ease-in`, `--hw-ease-press` |
| `assets/css/movimento.css` | Estados de botões (hover, pressionado, foco, desabilitado, ocupado, confirmação), hover dos cards, entrada sequencial, painéis, transição entre páginas e movimento reduzido |
| `assets/js/global.js` (bloco *MOVIMENTO*) | `HW.rolarPara()` (rolagem por âncora), `HW.renderizarGrade()` (entrada sequencial + FLIP), `HW.colapsar()` (remoção animada), `HW.trocarTexto()` (valores que mudam), `HW.animarAltura()` |

Comportamentos principais:

- **Categoria como âncora.** Os quatro botões da seção de nichos destacam a categoria, filtram o marketplace e fazem a página descer até ele na mesma página (sem recarregar nem navegar; a query string é atualizada com `history.replaceState` para o botão *Voltar* restaurar o filtro). Depois de uma pausa de 140 ms (para a seleção aparecer), a rolagem dura de 700 a 900 ms conforme a distância, com aceleração e desaceleração, e compensa o header fixo. Um gesto **novo** de roda/touchpad, um toque ou teclas de rolagem a interrompem; a inércia de um gesto iniciado antes do clique é ignorada (sem isso, a animação era cancelada logo no início ao usar touchpad). A rolagem normal do mouse/touchpad não é alterada. As abas da barra do marketplace só rolam se a grade estiver acima da tela.
- **Grade.** Filtros, busca, ordenação e "carregar mais" não apagam o marketplace: cards que permanecem deslizam até a nova posição (técnica FLIP, com Web Animations) e os novos entram em sequência. A altura anterior é mantida durante a troca e liberada suavemente, sem saltos de página.
- **Carrinho.** Feedback imediato no botão (verde, "Adicionado", ícone de confirmação), contador com pulso e anel no botão do carrinho, selo "No carrinho" no card. O mini carrinho **não** abre sozinho. Remoções atualizam totais na hora e o item sai animado.
- **Páginas.** Transição entre documentos com a View Transition API (`@view-transition { navigation: auto; }`), suportada em navegadores Chromium recentes; o header permanece fixo durante a troca. Nos demais navegadores a navegação é a padrão e o conteúdo montado por JS entra com um fade curto.
- **Movimento reduzido.** Com `prefers-reduced-motion: reduce`, rolagens são instantâneas, entradas e transições entre páginas são desligadas; todas as funções continuam disponíveis.
- **Desempenho.** Apenas `transform` e `opacity` são animados (exceto o recolhimento de altura na remoção). O overlay dos painéis não usa `backdrop-filter`: o desfoque animado em tela cheia derrubava a taxa de quadros nos testes.

## Design tokens, fontes e referências

Todos os tokens estão em `assets/css/tokens.css` e documentados em `docs/design-system.md` (cores, tipografia, layout, movimento, com a origem de cada valor).

Fontes: Manrope e DM Mono locais. Títulos usam a mesma pilha declarada pelo site (`"Barlow Condensed", Impact, sans-serif`) — **o site não carrega Barlow Condensed**, então o título aparece em Impact (Windows/macOS) ou na sans-serif do sistema. Ver `docs/design-system.md`, seção 2.

## Funcionalidades simuladas

- Preços (ver seção *Preços demonstrativos*).
- Checkout: identificação, entrega e forma de pagamento. A forma de pagamento é só uma seleção — não há campos de cartão e nada é processado. Ao finalizar, atraso artificial + confirmação com pedido `DEMO-…`.
- Header, footer e botão de WhatsApp: reproduções visuais. Links institucionais marcados com `data-demo` não navegam.
- "Fluxo previsto" na confirmação: descreve o que poderá ocorrer após a implementação.

## Limitações

- Sem backend, autenticação, pagamento, e-mail ou integração.
- Catálogo estático; campos derivados para filtros precisam de validação (ver inventário, seção 6).
- Testado em Chromium; Firefox e Safari não foram executados.
- Sem JavaScript o conteúdo não é montado (há aviso em `<noscript>`).
- `_originais/` (38 MB) é material de referência e pode ficar fora da publicação.

## Pontos de integração futura

Os trechos estão marcados no código com `PONTO DE INTEGRAÇÃO`.

| Integração | Onde |
|---|---|
| Catálogo real | `HW.carregarCatalogo()` em `global.js` — trocar o `fetch` do JSON pela API, mantendo o formato |
| Estoque e disponibilidade | Campo `comercial` do produto; exibir em `.p-card__body` (`HW.cardProduto`) e em `.pd-buy` (`produto.js`) |
| Preços | `comercial.preco` em `produtos.json` → `HW.precoDe()` |
| Frete | `calcularFrete()` em `cotacao.js` |
| Pagamento | `enviarPedido()` em `cotacao.js` — integrar o gateway; hoje só registra a forma escolhida |
| Carrinho no servidor | Funções de leitura/gravação no topo de `carrinho.js`; a API `HW.carrinho` pode ser mantida |
| Processamento de pedidos e envio do formulário | `enviarPedido()` em `cotacao.js` — montar o payload (formulário + `HW.carrinho.itens()`) e enviar |
| CRM / ERP | No backend que receber a solicitação; o `id` e o `codigo` do produto seguem em cada item |
| Header e footer reais | Constantes `HEADER` e `FOOTER` em `global.js`, injetadas em `[data-hw-header]` e `[data-hw-footer]` |
| Checkout convencional | `finalizar-cotacao.html` já separa contato, empresa e resumo; acrescentar endereço, frete e pagamento como novas seções |

Antes da publicação, validar com a equipe comercial as inconsistências listadas em `docs/inventario-produtos.md` (em especial o **código 010 duplicado**).
