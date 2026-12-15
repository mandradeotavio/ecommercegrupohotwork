# Pendências e Observações

Classificação: Implementado no protótipo · Diretriz de design aprovada · Pendente de implementação · Dependente de integração · Necessita validação.

| Item | Descrição | Classificação |
|---|---|---|
| Preços fictícios | Todos os preços (R$ 3,60 a R$ 18.450,00) são demonstrativos, centralizados em produtos.json (comercial.preco). | Dependente de integração |
| Estoque e disponibilidade | Campos existem com valor null; nenhum estado de produto indisponível foi desenhado ou implementado. | Dependente de integração |
| Frete | Exibido como "A calcular"; não há cálculo. | Dependente de integração |
| Pagamento e pedido | Escolha de pagamento sem campos de cartão; envio simulado com protocolo DEMO-…; nada é processado. | Dependente de integração |
| Header e footer | Reproduções demonstrativas; links institucionais não navegam; WhatsApp não envia mensagens. | Dependente de integração |
| Persistência do carrinho | localStorage do navegador (sem dados pessoais). Em produção, definir carrinho no servidor/sessão. | Dependente de integração |
| Fonte de display | "Barlow Condensed" declarada e não carregada (igual ao institucional): títulos variam por sistema operacional. | Necessita validação |
| Logotipo vetorial | Só há PNG/WebP do logotipo no projeto; obter SVG oficial com o Marketing. | Necessita validação |
| Navegadores e dispositivos | Testado em Chromium (headless) com emulação de celular; não testado em Safari, Firefox nem aparelhos físicos. | Necessita validação |
| Âncora com touchpad real | Correção da inércia testada com eventos simulados; confirmar em notebook com touchpad. | Necessita validação |
| Acessibilidade | Verificação estrutural automatizada; sem leitor de tela, zoom 200% ou auditoria de contraste completa. | Necessita validação |
| Desempenho | Lighthouse/Core Web Vitals não medidos. | Pendente de implementação |
| Estado de carregamento | Sem indicador/esqueleto enquanto o catálogo carrega. | Pendente de implementação |
| Erro de catálogo | Mensagem de erro aparece espremida em uma coluna da grade; mosaico de nichos fica vazio. | Pendente de implementação |
| Imagem indisponível | Etiqueta "Imagem indisponível" sem espaçamento e com baixo contraste; falha de download da foto não é tratada. | Pendente de implementação |
| Produtos com poucos atributos | O layout aceita 0–3 destaques, mas todos os 30 produtos têm 3; validar com dados reais. | Necessita validação |
| Código 010 duplicado | Dois produtos do catálogo de origem usam o código 010; o protótipo usa id único categoria-código-slug. | Necessita validação |
| Nome do arquivo de checkout | finalizar-cotacao.html é herança da fase de cotação; o conteúdo é checkout. | Necessita validação |
| Tokens e ícones sem uso | --hw-surface-2, --hw-glow-red, --hw-grad-card(-hover), --hw-shadow-card/-header e ícones energia/suprimentos/instrumentação. | Necessita validação |
| Transição entre páginas | View Transitions só em navegadores Chromium; nos demais há apenas a entrada de conteúdo (fallback). | Implementado no protótipo |
| Seleção de nichos + rolagem | Implementada conforme solicitado (filtro sem recarregar + âncora suave compensando o header). Não há divergência registrada. | Implementado no protótipo |
| Mosaico de nichos | Direção visual aprovada; deve ser preservada. | Diretriz de design aprovada |
| Hierarquia do card e botões comerciais | Diretriz aprovada na revisão 3. | Diretriz de design aprovada |
| Microinterações e fluidez | Diretriz aprovada na revisão 4; valores nos tokens de movimento. | Diretriz de design aprovada |

## Divergências entre o solicitado e o implementado

Nenhuma divergência aberta. A interação nichos → marketplace (filtro sem recarregar + rolagem suave compensando o header) está implementada conforme a última solicitação; a falha relatada em uso real (inércia do touchpad cancelando a rolagem) foi corrigida e coberta por teste automatizado, mas ainda deve ser confirmada em um notebook com touchpad.

## Observações sobre esta documentação

- Capturas feitas em Chromium (Playwright) no Linux: os títulos em display aparecem com a fonte sans-serif do sistema, não com Impact (Windows/macOS).
- O botão flutuante de WhatsApp foi ocultado apenas nos recortes de componentes de 1440 px, para não cobrir os elementos; ele aparece nas capturas de layout.
- Estados de erro e carregamento foram capturados interceptando a requisição do catálogo no navegador de teste; os arquivos do projeto não foram alterados.
- O estado "desabilitado" do botão primário foi demonstrado aplicando o atributo na captura; ele não ocorre no fluxo atual.
