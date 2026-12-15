# Relatório de testes

Execução em 02/12/2026 (após a revisão 4: movimento e microinterações), em navegador real (Chromium via Playwright 1.65), com o projeto servido por `python3 -m http.server 8765`. Os roteiros estão em `ferramentas/teste_jornada.mjs`, `ferramentas/teste_responsivo.mjs` e `ferramentas/teste_movimento.mjs`.

## 1. Jornada funcional — 86 de 86 verificações aprovadas

| Área | Verificações |
|---|---|
| Catálogo | 12 cards iniciais; os 30 produtos acessíveis por "Carregar mais"; nenhuma imagem quebrada; a fotografia de cada card corresponde ao produto do JSON; os 72 arquivos de imagem (36 × 2 versões) respondem 200 |
| Busca | `PID` → 001, 008, 009 (não traz "Engate Rápido"); `termopar` → 8 produtos; `WEG` → 008 e 010; `60A` → 005, 006, 014, 019, 033; código `027` → 1 produto; NCM `8544.49.00` → 4 produtos; sem acento e em maiúsculas; nome internacional (`Nichrome`); estado sem resultados; limpar busca |
| Categorias e filtros | Painel de filtros abre com foco interno; cada card com preço, 2–3 atributos e botão de compra visível; card de categoria filtra, atualiza título e contador, fica destacado e atualiza a URL **sem recarregar nem rolar a página**; filtro de corrente aparece em Elétrica e **não** aparece em Instrumentação; filtro por tipo; busca + filtros combinados; limpar filtros |
| Preços | Ordenação por menor e maior preço; filtro por faixa (acima de R$ 2.000 → 3 produtos); subtotais e total recalculados ao mudar quantidades; total no checkout e na confirmação; indicação de preços ilustrativos; ausência de descontos, promoções e parcelamento |
| Ordenação e visualização | A–Z, Z–A, código; grade/lista; preferência mantida após recarregar |
| Página de produto | Navegação por identificador único; breadcrumb de 4 níveis; "Voltar" preserva a pesquisa; abas por clique e por teclado; aviso de NCM; seletor de quantidade; produto inexistente tratado |
| Galeria | Troca de fotografia; ampliação; navegação por setas; fechamento por Esc com retorno do foco |
| Cotação | Contador do header; notificação com "Continuar navegando" e "Ver carrinho"; mesma configuração soma quantidade e configuração diferente cria nova linha; persistência após recarregar e navegar |
| Mini carrinho | Abre com foco interno; foco preso no painel; incremento; remoção; Esc fecha e devolve o foco |
| Carrinho | Decremento, quantidade digitada, observação técnica persistente; nenhum preço, frete, desconto ou estoque na interface; `localStorage` corrompido e itens inválidos saneados sem erro |
| Finalização | "Solicitar orçamento deste produto"; 10 campos obrigatórios apontados com resumo de erros focado; máscaras de telefone, CNPJ e CEP; CNPJ e e-mail inválidos recusados; CNPJ alfanumérico válido aceito |
| Confirmação | Tela demonstrativa com protocolo `DEMO-…`; carrinho esvaziado; **nenhum dado pessoal** em `localStorage`/`sessionStorage`; **nenhuma requisição externa** durante toda a jornada |
| Geral | Link "Ir para o conteúdo" é o primeiro foco; links institucionais não navegam; **zero erros ou avisos no console** |

## 2. Responsividade — 5 páginas × 7 larguras

Larguras: 1920, 1440, 1280, 1024, 768, 430 e 375 px. Em cada combinação foram verificados largura de rolagem × largura da janela, elementos fora da área visível, títulos e botões com texto cortado e erros de console.

| Largura | Colunas do catálogo | Filtros | Resultado |
|---|---|---|---|
| 1920 / 1440 / 1280 | 4 | painel expansível | sem overflow |
| 1024 | 3 | painel expansível | sem overflow |
| 768 | 2 | painel expansível | sem overflow |
| 430 / 375 | 1 (card horizontal) | painel expansível | sem overflow |

Também verificados em todas as larguras: menu responsivo (até 1100 px), painel de filtros (aplica e fecha, com contagem no botão "Ver N produtos") e mini carrinho.

Problemas encontrados e corrigidos durante os testes:

1. Overflow horizontal na página de produto até 768 px (lista de abas alargando a coluna) — colunas passaram a `minmax(0, 1fr)`.
2. Overflow na página de produto em 430/375 px (grade de relacionados em 2 colunas) — 1 coluna no celular.
3. Borda padrão do navegador nos grupos de opções (`fieldset`) — removida.
4. Hero alto demais (690 px) por quebra do título em 3 linhas — reduzido para ~565 px em 1440.

5. Revisão v2: halo na categoria selecionada, títulos de categoria sobre a fotografia no celular e botão principal quebrando em duas linhas na página de produto — corrigidos.

6. Revisão 3: o aviso de "sem resultados" era desenhado dentro do botão do carrinho (atributo `data-vazio` em comum) — renomeado; controles do carrinho estourando a largura no celular — corrigidos.

## 2b. Movimento — 45 de 45 verificações aprovadas (`ferramentas/teste_movimento.mjs`)

Medido quadro a quadro em desktop (1440 × 900) e celular (390 × 844, toque):

| Verificação | Resultado |
|---|---|
| Categoria do mosaico (e "Todos os Produtos"): mesma página, sem recarregar | aprovado |
| Rolagem até o marketplace | 785 ms (desktop) · 879 ms (celular), monotônica |
| Perfil de velocidade | início 0,16 → meio 2,65 → fim 0,18 px/ms (acelera e desacelera) |
| Posição final | título a 48 px abaixo do header (desktop) e 20 px (celular); barra de busca/filtros visível |
| Pausa antes da descida | categoria destacada, página ainda parada aos 70 ms |
| Clique durante a inércia do touchpad / logo após usar a roda do mouse | a página desce até o marketplace |
| Interrupção por gesto novo de roda / toque | rolagem para onde o usuário assumiu o controle |
| Busca: cards que permanecem continuam visíveis | aprovado; altura da grade mantida durante a troca e liberada depois |
| Entrada sequencial e ordenação com FLIP | aprovado |
| Hover do card | elevação de 4 px, foto 1,035×, especificações sem alteração de tamanho |
| Adicionar ao carrinho | confirmação imediata, contador animado, selo no card, carrinho não abre sozinho, cliques repetidos restauram o rótulo |
| Mini carrinho | abre deslizando com overlay em fade (inclusive na 1ª vez), total atualiza antes do item terminar de sair, fecha com transição |
| Transição entre páginas | `pagereveal.viewTransition` presente na navegação para a página de produto |
| `prefers-reduced-motion` | rolagem instantânea, sem classes de entrada, filtros funcionando |

Problemas encontrados e corrigidos nesta rodada:

0. **Âncora dos nichos sem efeito em uso real** (relatado na revisão): a inércia do touchpad continuava emitindo eventos de rolagem após o clique e o código os tratava como interrupção do usuário, cancelando a animação no primeiro quadro. Os testes anteriores não simulavam esse cenário. Corrigido; cenários de inércia e roda real incluídos na bateria. Também foi adicionada versão (`?v=`) aos arquivos para evitar cache antigo no navegador.

1. Primeira abertura do mini carrinho sem transição (painel criado e aberto no mesmo quadro) — o estado fechado agora é calculado antes da abertura.
2. Queda de quadros ao abrir painéis (~11 fps) causada pelo `backdrop-filter: blur` do overlay; sem o desfoque, ~55 fps no navegador de teste. O desfoque foi removido do overlay e do lightbox.
3. Clicar duas vezes em "Adicionar" deixava o rótulo preso em "Adicionado" (card e página de produto).
4. Notificação de produto adicionado sobreposta ao mini carrinho aberto — ela agora recolhe enquanto um painel está aberto.
5. O aviso de "texto deslocado" na contagem invertida da categoria ativa: o fundo agora cresce ao redor do texto, sem movê-lo.

Limite da medição: o navegador de teste renderiza por software; taxas de quadros absolutas em máquinas reais com GPU tendem a ser maiores. A comparação relativa (com e sem desfoque) é o dado relevante.

## 3. Comparação visual com o site institucional

Capturas lado a lado em `docs/capturas/` (referência × e-commerce). Conferido: header (alturas, logotipo, tipografia mono do bloco de marca, borda inferior), títulos em caixa alta com a segunda linha em cinza, rótulos numerados em DM Mono, botões vermelhos de 53 px com seta, cards escuros com painel de imagem claro, faixa vermelha de chamada e footer claro em 4 colunas.

## 4. O que não foi coberto

- Testado apenas em Chromium. Firefox e Safari não foram executados.
- Leitores de tela não foram testados com usuários; a verificação foi estrutural (papéis ARIA, rótulos, foco e teclado).
- Contraste verificado por inspeção das combinações de token, sem auditoria automatizada completa.
- Desempenho não foi medido (Lighthouse); as imagens servidas somam cerca de 3 MB com carregamento tardio.

## 5. Como repetir

```bash
python3 -m http.server 8765            # na raiz do projeto
npm i playwright                       # em uma pasta de ferramentas, fora do projeto
node ferramentas/teste_jornada.mjs <pasta-de-capturas>
node ferramentas/teste_responsivo.mjs <pasta-de-capturas>
node ferramentas/teste_movimento.mjs <pasta-de-capturas>
```
