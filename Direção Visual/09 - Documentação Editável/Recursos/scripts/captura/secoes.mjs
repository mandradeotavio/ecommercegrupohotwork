import { navegador, contexto, abrir, salvarJSON, RAIZ, porCodigo, ITENS } from './comum.mjs';
const b = await navegador(); const out = {};
const S = { header: '.hw-header', hero: '.pr-hero', nichos: '.cat-nav', todos: '.cat-nav__all button', marketplace: '#catalogo', titulo: '.catalogo__head', barra: '.mk-bar', abas: '.mk-bar__sub', grade: '.p-grid', card: '.p-card', mais: '[data-carregar-mais]', carrinho: '.mk-cart', headerCarrinho: '.hw-cart-btn', faixa: '.cta-band', footer: '.hw-footer', whatsapp: '.hw-whatsapp', busca: '.search', filtros: '.mk-btn' };
for (const w of [1440, 375]) {
  const ctx = await contexto(b, { w, h: w > 600 ? 900 : 812, reduzido: true }); const p = await ctx.newPage();
  await abrir(p, 'index.html'); await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(300);
  out['produtos-' + w] = await p.evaluate((S) => { const o = { _h: document.documentElement.scrollHeight, _w: document.documentElement.clientWidth }; for (const [k, s] of Object.entries(S)) { const e = document.querySelector(s); if (!e) continue; const r = e.getBoundingClientRect(); o[k] = { x: Math.round(r.left), y: Math.round(r.top + scrollY), w: Math.round(r.width), h: Math.round(r.height) }; } return o; }, S);
  await ctx.close();
}
salvarJSON(`${RAIZ}/09 - Documentação Editável/Recursos/dados/secoes.json`, out); await b.close(); console.log(JSON.stringify(out).slice(0, 1500));
