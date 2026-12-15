# Inventário de produtos migrados

Extração realizada em 01/12/2026 a partir das três páginas oficiais do catálogo no site antigo. Dados centralizados em `assets/data/produtos.json` (gerado por `ferramentas/gerar_dados.py`).

## 1. Totais por categoria

| Categoria | Página de origem | Produtos | Fotografias |
|---|---|---:|---:|
| Elétrica | https://hotworkbrasil.com.br/produtos/eletrica/ | 9 | 10 |
| Suprimentos Gerais | https://hotworkbrasil.com.br/produtos/suprimentos-gerais/ | 15 | 17 |
| Instrumentação e Controle | https://hotworkbrasil.com.br/produtos/instrumentacao-controle/ | 6 | 9 |
| **Total** | | **30** | **36** |

A conferência preliminar do briefing (9 / 15 / 6 = 30 registros) foi **confirmada** na extração.

## 2. Lista completa

| # | Categoria | Código original | Produto | Identificador interno (`id`) | Fotos | Specs | NCM sugerido |
|---:|---|---|---|---|---:|---:|---|
| 1 | Elétrica | 003 | Cabo de Alimentação Flexível 4x35mm² | `eletrica-003-cabo-de-alimentacao-flexivel-4x35mm2` | 1 | 5 | 8544.49.00 |
| 2 | Elétrica | 004 | Cabo de Alimentação Flexível 4x50mm² | `eletrica-004-cabo-de-alimentacao-flexivel-4x50mm2` | 1 | 4 | 8544.49.00 |
| 3 | Elétrica | 005 | Cabo de Interligação / Extensão Triplo | `eletrica-005-cabo-de-interligacao-extensao-triplo` | 1 | 3 | 8544.49.00 |
| 4 | Elétrica | 033 | Cabo de Interligação / Extensão Duplo | `eletrica-033-cabo-de-interligacao-extensao-duplo` | 1 | 4 | 8544.42.00 |
| 5 | Elétrica | 007 | Conector de Painel e Cabo (300A) | `eletrica-007-conector-de-painel-e-cabo-300a` | 2 | 5 | 8536.90.90 |
| 6 | Elétrica | 008 | Contator Tripolar de Potência 65A | `eletrica-008-contator-tripolar-de-potencia-65a` | 1 | 5 | 8536.49.00 |
| 7 | Elétrica | 010 | Disjuntor Caixa Moldada Tripolar WEG 125A Modelo DWP250L-125-3 | `eletrica-010-disjuntor-caixa-moldada-tripolar-weg-125a-modelo-dwp250l-125` | 1 | 5 | 8536.20.00 |
| 8 | Elétrica | 027 | Barra Chata de Cobre Eletrolítico (Barramento) | `eletrica-027-barra-chata-de-cobre-eletrolitico-barramento` | 1 | 4 | 7407.10.10 |
| 9 | Elétrica | 009 | Contator de Potência para Alta Corrente SW 200A (Pinos Roscados) | `eletrica-009-contator-de-potencia-para-alta-corrente-sw-200a-pinos-roscad` | 1 | 4 | 8536.49.00 |
| 10 | Suprimentos Gerais | 012 | Fita de Aço para Fixação (Inox/Galvanizado) | `suprimentos-gerais-012-fita-de-aco-para-fixacao-inox-galvanizado` | 1 | 4 | 7220.20.90 |
| 11 | Suprimentos Gerais | 013 | Selo Metálico (Fecho para Fita de Aço) | `suprimentos-gerais-013-selo-metalico-fecho-para-fita-de-aco` | 1 | 4 | 8309.90.00 |
| 12 | Suprimentos Gerais | 014 | Resistência Elétrica Esteira Flexível (15x10) | `suprimentos-gerais-014-resistencia-eletrica-esteira-flexivel-15x10` | 1 | 5 | 8516.80.10 |
| 13 | Suprimentos Gerais | 015 | Resistência Elétrica Esteira Flexível Larga (21x07) | `suprimentos-gerais-015-resistencia-eletrica-esteira-flexivel-larga-21x07` | 1 | 5 | 8516.80.10 |
| 14 | Suprimentos Gerais | 028 | Manta de Fibra Cerâmica 1" (25mm) / 2" (50mm) | `suprimentos-gerais-028-manta-de-fibra-ceramica-1-25mm-2-50mm` | 1 | 5 | 6806.10.00 |
| 15 | Suprimentos Gerais | 020 | Fio de Níquel-Cromo (Liga NiCr 80/20) | `suprimentos-gerais-020-fio-de-niquel-cromo-liga-nicr-80-20` | 1 | 4 | 7505.22.00 |
| 16 | Suprimentos Gerais | 010 | Papel Gráfico Sanfonado e Fita de Impressão (6 Cores) | `suprimentos-gerais-010-papel-grafico-sanfonado-e-fita-de-impressao-6-cores` | 3 | 4 | 4823.40.00 |
| 17 | Suprimentos Gerais | 016 | Miçanga Cerâmica de Corpo Principal | `suprimentos-gerais-016-micanga-ceramica-de-corpo-principal` | 1 | 5 | 8516.90.00 |
| 18 | Suprimentos Gerais | 017 | Miçanga Cerâmica Principal com Furo | `suprimentos-gerais-017-micanga-ceramica-principal-com-furo` | 1 | 4 | 8516.90.00 |
| 19 | Suprimentos Gerais | 018 | Miçanga Cerâmica de Extremidade | `suprimentos-gerais-018-micanga-ceramica-de-extremidade` | 1 | 4 | 8516.90.00 |
| 20 | Suprimentos Gerais | 019 | Miçanga Cerâmica Longa para Rabicho | `suprimentos-gerais-019-micanga-ceramica-longa-para-rabicho` | 1 | 4 | 8516.90.00 |
| 21 | Suprimentos Gerais | 006 | Conector de Engate Rápido 60A (Pino Teflon) Conector Macho/Femea 60A + capa + parafuso + pino | `suprimentos-gerais-006-conector-de-engate-rapido-60a-pino-teflon-conector-macho-fem` | 1 | 5 | 8536.90.90 |
| 22 | Suprimentos Gerais | 011 | Máquina de Arquear Manual (Catraca) | `suprimentos-gerais-011-maquina-de-arquear-manual-catraca` | 1 | 4 | 8205.59.00 |
| 23 | Suprimentos Gerais | 025 | Roda de Poliuretano Moldado (Carga Pesada) | `suprimentos-gerais-025-roda-de-poliuretano-moldado-carga-pesada` | 1 | 5 | 8302.20.00 |
| 24 | Suprimentos Gerais | 026 | Micro ventilador Axial de Exaustão | `suprimentos-gerais-026-micro-ventilador-axial-de-exaustao` | 1 | 4 | 8414.59.90 |
| 25 | Instrumentação e Controle | 001 | Controlador de Processos PID (Contemp C514 / C504 / CTM45) | `instrumentacao-controle-001-controlador-de-processos-pid-contemp-c514-c504-ctm45` | 2 | 6 | 9032.89.82 |
| 26 | Instrumentação e Controle | 002 | Registrador Gráfico | `instrumentacao-controle-002-registrador-grafico` | 2 | 5 | 9030.84.90 |
| 27 | Instrumentação e Controle | 021 | Cabo de Extensão de Termopar (Tipo K) | `instrumentacao-controle-021-cabo-de-extensao-de-termopar-tipo-k` | 1 | 4 | 8544.49.00 |
| 28 | Instrumentação e Controle | 022 | Fio de Termopar Nu com Fibra de Vidro (800°C) | `instrumentacao-controle-022-fio-de-termopar-nu-com-fibra-de-vidro-800c` | 2 | 5 | 9025.90.10 |
| 29 | Instrumentação e Controle | 023 | Conectores Compensados Termopar (Macho/Fêmea) | `instrumentacao-controle-023-conectores-compensados-termopar-macho-femea` | 1 | 5 | 8536.69.90 |
| 30 | Instrumentação e Controle | 024 | Unidade de Solda de Termopar (TAU) | `instrumentacao-controle-024-unidade-de-solda-de-termopar-tau` | 1 | 4 | 8515.80.90 |

O identificador interno combina **categoria + código original + slug do nome** e é a chave única usada na URL (`produto.html?id=…`), no carrinho e nos relacionados. O código original é preservado apenas para exibição.

## 3. Imagens

- **35 arquivos originais únicos** recuperados (100% das fotografias publicadas), todos na maior resolução disponível no `srcset` (1080×1080 px; uma fotografia em 1438×1093 px). Total: 36.4 MB em `assets/images/produtos/_originais/` (arquivo de referência; não é carregado pelo front-end).
- **36 associações produto × fotografia**, cada uma convertida para WebP em duas versões: `NN.webp` (resolução original, página de produto e ampliação) e `NN-600.webp` (cards, miniaturas e carrinho). Total servido: 2.9 MB.
- Organização: `assets/images/produtos/<categoria>/<código>-<slug>/`.
- Nenhuma fotografia ausente. Nenhuma imagem substituída, recortada ou retocada: a conversão altera apenas o formato de arquivo. O campo `fundo` de cada imagem guarda a cor média das bordas da fotografia, usada como cor do painel de apresentação.
- O site antigo não usa `data-src` nem carregamento tardio por script nas fotos de produto; `src` e `srcset` foram inspecionados e a maior largura foi escolhida.

## 4. Inconsistências e pontos para validação

| Tipo | Produto(s) | Descrição |
|---|---|---|
| Código duplicado | Elétrica 010 · Suprimentos Gerais 010 | O código **ID 010** é usado por dois produtos diferentes: *Disjuntor Caixa Moldada Tripolar WEG 125A Modelo DWP250L-125-3* e *Papel Gráfico Sanfonado e Fita de Impressão (6 Cores)*. As fotografias do segundo têm numeração 33–35, o que sugere que o código correto possa ser outro. |
| Fotografia compartilhada | Elétrica 003 e 004 | Os cabos 4x35mm² e 4x50mm² usam o mesmo arquivo (`5.png`) no site de origem. |
| Divergência de conteúdo | Elétrica 010 | O título informa 125A e o modelo DWP250L-125-3; os atributos informam "125A ou 150A". |
| Divergência de conteúdo | Elétrica 009 | O título informa "SW 200A"; o atributo "Tipo de Chaveamento" cita faixa típica de 100A a 300A conforme o modelo exato. |
| Divergência de conteúdo | Suprimentos Gerais 014 | O título informa o formato 15x10; o nome internacional cita "Size 15x10 or 12x08". |
| Divergência de conteúdo | Suprimentos Gerais 006 | Atributos publicados como parágrafo com marcadores (•), não como lista; grafia "Femea" preservada conforme o título original. |
| Grafia | Elétrica 003 | O atributo "Isolamento" traz "Borracha Elastromérica" (provável "Elastomérica"). Preservado sem correção. |
| Sequência de códigos | — | Códigos usados: 001–028 e 033. Não há registros para 029, 030, 031 e 032 (nem 034–036, embora existam fotografias numeradas 33–36). |
| Atributo repetido | Suprimentos Gerais 028 | A manta traz duas linhas "Espessura" (1" e 2"); ambas foram mantidas na tabela técnica. |

Nenhuma dessas divergências foi corrigida: o protótipo exibe o conteúdo como publicado e registra a observação na aba *Atributos e especificações* do produto (campo `notas`).

## 5. Dados ausentes na origem

- **Preço**: inexistente na origem (o catálogo opera por cotação). A partir da revisão 3 do protótipo, `comercial.preco` traz **valores fictícios** para demonstrar a experiência de compra — ver README, seção *Preços demonstrativos*.
- **Estoque, disponibilidade, prazo e unidade de venda**: inexistentes; `estoque` e `disponibilidade` são `null`.
- **Dimensões, peso e embalagem**: informados apenas dentro dos atributos de alguns produtos; não há campo estruturado.
- **Fabricante**: citado somente como referência em 5 produtos (WEG, Contemp, Yokogawa, Fuji Electric). Tratado como "fabricante de referência", não como marca confirmada de fornecimento.
- **Fichas técnicas (PDF), certificados e manuais**: não publicados.

## 6. Campos derivados (curadoria editorial — validar)

Para viabilizar filtros, alguns campos foram derivados **exclusivamente de termos presentes no texto de cada produto** (tabela de curadoria em `ferramentas/gerar_dados.py`):

| Campo | Valores | Origem |
|---|---|---|
| `tipo` | Cabos, Conectores, Contatores, Disjuntores, Barramentos, Fitas e selos de fixação, Resistências elétricas, Isolantes térmicos, Fios, Consumíveis para registrador, Miçangas cerâmicas, Ferramentas, Rodas e rodízios, Ventilação, Controladores, Registradores, Equipamentos de solda | Substantivo principal do nome oficial |
| `facetas.aplicacao` | Alimentação e distribuição de energia, Interligação de resistências, Chaveamento e proteção elétrica, Montagem de painéis e quadros, Fixação e montagem em campo, Aquecimento, Isolamento térmico, Fabricação e reparo de resistências, Medição e registro de temperatura, Controle de processo térmico | Agrupamento do texto do campo Aplicação |
| `marcasReferencia` | WEG, Yokogawa, Fuji Electric, Contemp | Marcas citadas nos atributos/título |
| `modelosReferencia` | WEG Linha CWB (CWB65), DWP250L-125-3, Série WEG DWP, B9565AW, DL-5000-B, B9573AN, B9906JA, CMBB, CMBBH, CMEB, CTBD, Contemp C514, Contemp C504, Contemp CTM45, Yokogawa µR10000, Yokogawa GX10/20, Fuji Electric PH series | Modelos e part numbers citados |
| `facetas.corrente` | 60 A, 300 A, 65 A, 125 A, 150 A, 200 A | Correntes citadas no título/atributos |
| `facetas.temperatura` | 1050 °C, 1260 °C, ~1200 °C, 800 °C | Temperaturas máximas citadas |
| `facetas.material` | Cobre, Aço inoxidável, Aço galvanizado, Níquel-Cromo (NiCr 80/20), Cerâmica de alta alumina, Fibra cerâmica, Latão, Poliuretano, Ferro fundido, Fibra de vidro | Materiais citados |
| `facetas.sinal` | Termopar Tipo K | Menção a Termopar Tipo K |
| `opcoes` | ver JSON | Alternativas escritas na origem como "X ou Y" (ex.: 125A ou 150A) |
| `resumo` | — | Primeiras frases da descrição técnica original, sem reescrita |
| `destaques` | — | Até 3 atributos originais escolhidos para o card |
