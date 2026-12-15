# Tipografia

| Família | Pilha CSS | Pesos em uso | Origem | Licença | Arquivos |
|---|---|---|---|---|---|
| Manrope | `Manrope, Arial, Helvetica, sans-serif` | 400, 500, 600, 700, 800 (fonte variável 400–800) | https://fonts.google.com/specimen/Manrope | SIL OFL 1.1 (OFL-Manrope.txt) | Arquivos de Fonte/manrope-latin.woff2, manrope-latin-ext.woff2 |
| DM Mono | `"DM Mono", Consolas, monospace` | 400 | https://fonts.google.com/specimen/DM+Mono | SIL OFL 1.1 (OFL-DM-Mono.txt) | Arquivos de Fonte/dm-mono-latin.woff2, dm-mono-latin-ext.woff2 |
| Display | `"Barlow Condensed", Impact, sans-serif` | 800 | Barlow Condensed: https://fonts.google.com/specimen/Barlow+Condensed · Impact: sistema | OFL / proprietária | **Não incluídos**: o site institucional declara Barlow Condensed sem carregá-la; o e-commerce reproduz o mesmo comportamento. Em Windows/macOS os títulos usam Impact; em Linux, a sans-serif do sistema. Decisão pendente com o Marketing. |
| Interface | `Arial, Helvetica, sans-serif` | 400, 600 | sistema | — | — |

## Hierarquia
Ver `Pranchas/` (uma imagem por nível, renderizada com o CSS real) e o capítulo 05 do manual. Valores principais:

| Nível | Família / peso | Tamanho | Entrelinha | Espaçamento | Caixa |
|---|---|---|---|---|---|
| Headline | Display 800 | clamp(42px, 6.2vw, 92px) | .9 | -.02em | alta |
| Título de seção | Display 800 | clamp(38px, 5.4vw, 78px) | .92 | -.02em | alta |
| Título de nicho | Display 800 | clamp(44px, 6vw, 86px) / clamp(26px, 2.5vw, 36px) | .92 | -.015em | alta |
| Nome (produto) | Manrope 600 | clamp(30px, 3.5vw, 54px) | 1.06 | -.035em | — |
| Nome (card) | Manrope 700 | 17px (15px ≤ 560) | 1.3 | -.015em | — |
| Preço (card) | Manrope 700 | 26px (22px ≤ 560) | 1 | -.03em | — |
| Valor de especificação | Manrope 600 | 12.5px | 1.4 | — | — |
| Botões | Manrope 600/700 | 12–14px / 13px | 1.3 | — | — |
| Texto | Manrope 400 | 14px (resumo 15px) | 1.8 / 1.75 | — | — |
| Eyebrow | DM Mono 400 | 12px | 1.8 | .13em | alta |
| Rótulos e metadados | DM Mono 400 | 9–11px | 1.5–1.8 | .05–.1em | alta |
