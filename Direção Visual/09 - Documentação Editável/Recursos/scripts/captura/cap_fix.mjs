// Refaz os recortes que falharam (painel de filtros, etiquetas, link do carrinho) e renderiza os diagramas em PNG
import fs from 'node:fs';
import { navegador, contexto, abrir, destino, ITENS, BASE, RAIZ } from './comum.mjs';
const C = '05 - Biblioteca de Componentes';
const browser = await navegador();
const rec = async (page, sel, partes, pad = 0) => {
  const el = page.locator(sel).first(); await el.scrollIntoViewIfNeeded({ timeout: 5000 }); await page.waitForTimeout(80);
  if (!pad) return el.screenshot({ path: destino(C, ...partes) });
  const b = await el.boundingBox();
  return page.screenshot({ path: destino(C, ...partes), clip: { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.width + pad * 2, height: b.height + pad * 2 } });
};
{
  const ctx = await contexto(browser, { w: 1440, h: 900, dpr: 2 });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.evaluate(() => document.querySelector('#catalogo').scrollIntoView()); await page.waitForTimeout(300);
  await page.click('[data-abrir-filtros]'); await page.waitForTimeout(700);
  const grupos = page.locator('#filtros details.f-group'); const n = await grupos.count();
  for (let i = 0; i < n; i++) { const g = grupos.nth(i); if ((await g.getAttribute('open')) === null) await g.locator('summary').click(); }
  await page.waitForTimeout(400);
  await rec(page, '#filtros', ['Busca e Filtros', 'painel-de-filtros-todos-os-grupos-abertos.png']);
  await page.locator('#filtros details[data-grupo="preco"] .hw-check').first().click(); await page.waitForTimeout(800);
  await page.evaluate(() => { document.querySelector('#filtros .filters__scroll').scrollTop = 0; });
  await rec(page, '#filtros', ['Busca e Filtros', 'painel-de-filtros-faixa-de-preco-selecionada.png']);
  await rec(page, '.hw-icon-btn.filters__close', ['Botões', 'botao-icone-fechar-normal.png'], 8);
  await page.hover('.filters__close'); await page.waitForTimeout(400);
  await rec(page, '.hw-icon-btn.filters__close', ['Botões', 'botao-icone-fechar-hover.png'], 8);
  await rec(page, '.filters__foot', ['Botões', 'botao-primario-bloco-ver-produtos.png']);
  await page.click('[data-fechar-filtros]'); await page.waitForTimeout(700);
  await page.evaluate(() => document.querySelector('#catalogo').scrollIntoView()); await page.waitForTimeout(400);
  await rec(page, '.active-filters', ['Busca e Filtros', 'filtros-ativos-etiquetas.png'], 10);
  await rec(page, '.catalogo__head', ['Busca e Filtros', 'cabecalho-com-faixa-de-preco-ativa.png']);
  await rec(page, '.active-filters .hw-chip', ['Botões', 'etiqueta-filtro-ativo.png'], 8);
  await rec(page, '.clear-all', ['Botões', 'link-limpar-filtros.png'], 8);
  await page.screenshot({ path: destino(C, 'Busca e Filtros', 'resultado-faixa-de-preco-viewport.png') });
  await ctx.close();
}
{
  const ctx = await contexto(browser, { w: 1440, h: 900, dpr: 2, carrinho: ITENS, reduzido: true });
  const page = await ctx.newPage();
  await abrir(page, 'carrinho.html');
  await rec(page, '.hw-link--back', ['Botões', 'link-continuar-comprando.png'], 10);
  await rec(page, '.cart__actions', ['Carrinho', 'acoes-abaixo-da-lista.png'], 6);
  await ctx.close();
}
// Diagramas SVG → PNG 2x, com as fontes do projeto (mesma origem do servidor local)
const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width: 1800, height: 1100 } });
await page.goto(BASE + 'index.html', { waitUntil: 'networkidle' });
for (const rel of ['06 - Experiência do Usuário/User Flow/arquitetura-da-informacao.svg', '06 - Experiência do Usuário/User Flow/jornada-principal.svg', '06 - Experiência do Usuário/Jornada de Compra/fluxos-alternativos.svg', '06 - Experiência do Usuário/Animações e Transições/curva-de-rolagem-medida.svg']) {
  const s = fs.readFileSync(`${RAIZ}/${rel}`, 'utf8');
  await page.setContent(`<!doctype html><html><head><base href="${BASE}"><link rel="stylesheet" href="assets/css/tokens.css"><style>body{margin:0}</style></head><body>${s.replace(/^<\?xml[^>]*>/, '')}</body></html>`, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await Promise.all(['400 16px Manrope', '600 16px Manrope', '700 16px Manrope', '800 16px Manrope', '400 16px "DM Mono"'].map((f) => document.fonts.load(f).catch(() => null))); await document.fonts.ready; });
  await page.locator('svg').first().screenshot({ path: `${RAIZ}/${rel.replace(/\.svg$/, '.png')}` });
}
await browser.close();
console.log('fix ok');
