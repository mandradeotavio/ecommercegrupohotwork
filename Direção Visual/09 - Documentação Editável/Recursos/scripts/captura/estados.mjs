import fs from 'node:fs';
import { navegador, contexto, abrir, destino, catalogo } from './comum.mjs';
const E = '06 - Experiência do Usuário/Estados das Interfaces';
const b = await navegador();
// 1) Falha no carregamento do catálogo (requisição do JSON bloqueada)
{ const ctx = await contexto(b, { w: 1440, h: 900, dpr: 1, reduzido: true }); const p = await ctx.newPage();
  await p.route(/produtos\.json/, (r) => r.abort());
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(1500);
  await p.evaluate(() => document.querySelector('#catalogo').scrollIntoView()); await p.waitForTimeout(300);
  await p.screenshot({ path: destino(E, 'erro-ao-carregar-catalogo-1440.png') });
  await p.goto('http://localhost:8765/produto.html?id=eletrica-008-contator-tripolar-de-potencia-65a'); await p.waitForTimeout(1500);
  await p.screenshot({ path: destino(E, 'erro-ao-carregar-produto-1440.png') }); await ctx.close(); }
// 2) Produto sem fotografia (JSON servido sem as imagens de um produto)
{ const ctx = await contexto(b, { w: 1440, h: 900, dpr: 2, reduzido: true }); const p = await ctx.newPage();
  const mod = JSON.parse(JSON.stringify(catalogo)); const alvo = mod.produtos.find((x) => x.codigo === '008'); alvo.imagens = [];
  await p.route(/produtos\.json/, (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(mod) }));
  await abrir(p, 'index.html?cat=eletrica');
  const c = p.locator(`.p-card[data-produto="${alvo.id}"]`); await c.evaluate((e) => e.scrollIntoView({ block: 'center' })); await p.waitForTimeout(300);
  const bb = await c.boundingBox(); await p.screenshot({ path: destino(E, 'card-sem-fotografia.png'), clip: { x: bb.x - 20, y: bb.y - 20, width: bb.width + 40, height: bb.height + 40 } });
  await ctx.close(); }
// 3) Carregando (requisição do JSON atrasada 3 s)
{ const ctx = await contexto(b, { w: 1440, h: 900, dpr: 1, reduzido: true }); const p = await ctx.newPage();
  await p.route(/produtos\.json/, async (r) => { await new Promise((s) => setTimeout(s, 3000)); r.continue(); });
  await p.goto('http://localhost:8765/index.html#catalogo'); await p.waitForTimeout(900);
  await p.screenshot({ path: destino(E, 'carregando-catalogo-1440.png') });
  await p.evaluate(() => window.scrollTo(0, 560)); await p.waitForTimeout(200);
  await p.screenshot({ path: destino(E, 'carregando-nichos-1440.png') }); await ctx.close(); }
await b.close(); console.log('estados ok');
