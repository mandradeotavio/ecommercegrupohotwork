# Direção Visual — E-commerce Grupo Hotwork Brasil

**Design Handoff · UX/UI · Experiência Digital**
Desenvolvido pelo Departamento de Marketing · versão 1.0 · 02/12/2026
Referência: protótipo do e-commerce, revisão 4 (movimento e microinterações)

## 1. Objetivo da entrega

Este pacote reúne tudo o que a equipe de TI precisa para reproduzir a experiência visual e funcional aprovada do e-commerce, sem depender das conversas do desenvolvimento:

- o manual de direção visual em PDF;
- todos os recursos visuais usados nas interfaces;
- capturas reais da versão final;
- especificações em formatos legíveis por máquina (tokens em JSON e CSS);
- inventários, checklist de homologação e lista de pendências.

O e-commerce foi concebido para dar continuidade visual ao novo site institucional (https://grupohotwork.vercel.app/). Ele usa os produtos, fotografias e informações técnicas do catálogo do site anterior (https://hotworkbrasil.com.br/produtos/).

> **O protótipo não é um sistema de produção.** Os preços são fictícios, o checkout é simulado e não há backend. O TI tem autonomia para definir a arquitetura técnica, desde que preserve a experiência aprovada (capítulos 34 e 35 do manual).

## 2. Comece por aqui

1. **`00 - Manual de Direção Visual.pdf`** (85 páginas, A4 horizontal, sumário clicável) — o documento principal.
2. **`08 - Implementação e Homologação/Checklist de Implementação.pdf`** — para acompanhar e aprovar a implementação. Nada vem marcado.
3. **`07 - Especificações Visuais/Design Tokens/design-tokens.json`** (ou `.css`) — valores de cor, tipografia, medidas, sombras, camadas, breakpoints e movimento.

## 3. Estrutura das pastas

| Pasta | Conteúdo |
|---|---|
| `00 - Manual de Direção Visual.pdf` | Manual completo: contexto, princípios, design system, cada interface, movimento, jornada, responsividade, acessibilidade, estados, inventário, responsabilidades, diretrizes, checklist e pendências. |
| `01 - Identidade Visual/Logotipos` | `logo-simbolo.webp` (header e favicon) e `logo-completo.png` (footer), originais com transparência, mais uma cópia PNG do símbolo. O projeto não tem versão vetorial do logotipo. |
| `01 - Identidade Visual/Paleta de Cores` | Uma amostra por cor (`Amostras/`, PNG e SVG), pranchas completa / por finalidade / de combinações, páginas do manual, `cores.css`, `cores.json` e `aplicacoes-das-cores.md`. |
| `01 - Identidade Visual/Tipografia` | `Arquivos de Fonte/` (Manrope e DM Mono em .woff2, com as licenças OFL), `Pranchas/` (um nível por imagem) e `tipografia.md` (famílias, pesos, origem, licenças, links). |
| `01 - Identidade Visual/Gradientes` | Uma amostra por gradiente ou máscara e `gradientes.css` com os valores exatos. |
| `01 - Identidade Visual/Texturas` | Aplicações reais: overlay do hero, máscara radial das fotos de nicho, brilho azul do marketplace. |
| `01 - Identidade Visual/Referências Institucionais` | Capturas do site institucional usadas como referência. |
| `02 - Imagens/Hero` | Fotografia institucional do hero. |
| `02 - Imagens/Categorias` | Fotos dos três nichos (versões de 1080 px e de 600 px). |
| `02 - Imagens/Produtos/<nicho>/<código-slug>/` | Fotos de cada produto: `01.webp` (ampliada), `01-600.webp` (miniatura) e `original-*.png` (arquivo original do catálogo antigo). |
| `02 - Imagens/Fundos` | Cor de fundo medida em cada fotografia (prancha PNG e CSV). |
| `02 - Imagens/prancha-tratamento-das-imagens.png` | Regras de tratamento das fotos. |
| `03 - Elementos Gráficos/Ícones` | 17 ícones da interface em SVG, PNG transparente (versões escura e clara) e prancha; `icones.md`. |
| `03 - Elementos Gráficos/SVG` | SVGs extraídos do código: redes sociais, WhatsApp e seta do select. |
| `03 - Elementos Gráficos/Elementos Decorativos` | Marcadores, filetes e barras construídos em CSS, em PNG e SVG. |
| `03 - Elementos Gráficos/Outros Elementos` | Selo "No carrinho", etiquetas, contador, componente de preço e aviso de preços. |
| `04 - Layouts das Interfaces` | Capturas em `Desktop/` (1920, 1440, 1280), `Tablet/` (1024, 768) e `Mobile/` (430, 375): páginas completas, primeira dobra, marketplace filtrado, filtros, menu, mini carrinho, busca sem resultados, carrinho cheio e vazio, checkout e confirmação. `Pranchas Comparativas/` traz as larguras lado a lado. |
| `05 - Biblioteca de Componentes/<componente>` | Recortes em resolução 2× de cada componente e estado (normal, hover, foco, pressionado, selecionado, adicionado, desabilitado…). As imagens com prefixo `anotado-` ou `prancha-` são as versões anotadas, exportadas do manual. |
| `06 - Experiência do Usuário/User Flow` | Arquitetura da informação e jornada principal (SVG e PNG). |
| `06 - Experiência do Usuário/Jornada de Compra` | Fluxos alternativos (SVG e PNG). |
| `06 - Experiência do Usuário/Estados das Interfaces` | Estados especiais: vazio, erro, carregamento, sem foto, formulário inválido, produto inexistente. |
| `06 - Experiência do Usuário/Storyboards de Interação` | Storyboards montados (PNG) e `quadros/`, com os quadros brutos de cada interação. O tempo de cada quadro está no nome do arquivo. |
| `06 - Experiência do Usuário/Animações e Transições` | Seis vídeos de interações reais (MP4, WebM e GIF), a curva de rolagem medida (SVG e PNG), as tabelas de motion design e os tokens de movimento. |
| `07 - Especificações Visuais` | `Design Tokens/` (JSON e CSS); `Medidas e Espaçamentos/` (estilos computados no navegador em 1440, 1024, 768 e 375 px, em JSON e MD, mais as pranchas de medidas); `Grids/`; `Breakpoints/`; `Mapeamento CSS/`. |
| `08 - Implementação e Homologação` | `Checklist de Implementação.pdf`, `Inventário de Recursos.csv` (separado por `;`, UTF-8), `Inventário de Componentes.md` e `Pendências e Observações.md`. |
| `09 - Documentação Editável` | Fonte HTML e CSS do manual e do checklist, além dos scripts que geram tokens, diagramas, pranchas, documentos, capturas e PDFs. |

## 4. Como usar

- **Localizar um componente:** veja o capítulo 32 do manual ou `08 - …/Inventário de Componentes.md`. Cada componente traz páginas, arquivos, classes, variáveis, estados e a pasta de capturas.
- **Usar os design tokens:** importe `design-tokens.css` ou converta `design-tokens.json` para o sistema de temas escolhido. Os nomes `--hw-*` são os mesmos do protótipo; os valores `--dv-*` só dão nome a cores que o CSS usa de forma literal.
- **Ver os layouts:** o nome de cada arquivo em `04 - Layouts das Interfaces` segue o padrão `interface-estado-largura.png`.
- **Consultar as animações:** comece pelos vídeos em `06 - …/Animações e Transições` e depois veja as tabelas de motion design (capítulo 25 do manual). Durações e curvas estão em `design-tokens.json → movimento`.
- **Encontrar um recurso:** procure em `Inventário de Recursos.csv`. Ele lista nome, categoria, caminho original no projeto, caminho nesta pasta, formato, dimensões, interface, finalidade, origem, licença e observações. Também registra os recursos externos e os que não puderam ser copiados.

## 5. Como atualizar a documentação

Requisitos:

- Python 3 com Pillow;
- Node.js com Playwright (`npm i playwright` e depois `npx playwright install chromium`, numa pasta de ferramentas fora do projeto ou dentro de `09 - Documentação Editável/Recursos/scripts`);
- o projeto servido localmente: `python3 -m http.server 8765` na raiz do repositório.

Passos:

1. **Capturas (opcional, se a interface mudou):** rode os roteiros em `Recursos/scripts/captura/`. Use `cap_layouts.mjs`, `cap_componentes.mjs`, `cap_fix2.mjs`, `cap_movimento.mjs`, `cap_videos.mjs`, `cap_identidade.mjs` e `estados.mjs`.
2. **Tokens, documentos e diagramas:**
   ```bash
   python3 gerar_tokens.py
   python3 gerar_documentos.py
   python3 gerar_diagramas.py
   ```
3. **Textos do manual:** edite `manual_p1.py` (fundamentos e design system), `manual_p2.py` (interfaces) e `manual_p3.py` (experiência e implementação); os itens do checklist e das pendências ficam em `checklist_dados.py`. O visual do documento está em `CSS/manual.css`.
4. **HTML e PDF:**
   ```bash
   python3 gerar_manual.py
   python3 gerar_checklist.py
   node gerar_pdf.mjs "http://localhost:8765/Dire%C3%A7%C3%A3o%20Visual/09%20-%20Documenta%C3%A7%C3%A3o%20Edit%C3%A1vel/HTML/manual.html" "../../../00 - Manual de Direção Visual.pdf"
   ```
   O HTML usa caminhos relativos. As imagens grandes passam por cópias otimizadas em `Recursos/imagens-manual/`, criadas automaticamente; os originais ficam nas pastas 01 a 07. Para conferir se alguma página transborda, use `captura/checar_manual.mjs`.

## 6. Limitações do protótipo

A lista completa está em `08 - …/Pendências e Observações.md` e no capítulo 37 do manual. Os pontos principais:

- **Preços:** fictícios. Também não há estoque, disponibilidade, frete calculado, pagamento real nem processamento de pedido.
- **Header, footer e WhatsApp:** são reproduções demonstrativas; os links institucionais não navegam.
- **Fonte de display:** "Barlow Condensed" é declarada mas não carregada, como no site institucional. Os títulos variam conforme o sistema operacional. Nestas capturas, feitas em Linux, aparece a sans-serif do sistema.
- **Testes:** feitos só em Chromium, com emulação de celular. Não houve testes em Safari, Firefox, aparelhos físicos ou leitores de tela.
- **Estados pendentes:** falta indicador de carregamento; a mensagem de erro do catálogo aparece espremida numa coluna; o card sem foto tem baixo contraste.
- **Logotipo:** não há versão vetorial (SVG).

## 7. Licenças e origem

- **Marca e conteúdo:** marca, fotografias e conteúdo técnico pertencem ao Grupo Hotwork Brasil. As fotos de produto vêm do catálogo do site anterior.
- **Fontes:** Manrope e DM Mono estão sob a SIL Open Font License 1.1, e os arquivos de licença estão incluídos.
- **Ícones:** desenho próprio do projeto, sem dependência externa.
- **WhatsApp:** a cor `#25d366` pertence à marca WhatsApp e aparece apenas no botão demonstrativo.
