// Refaz os recortes de card (sem barra fixa nem notificações por cima) e a primeira dobra do produto em viewport mais alto
import fs from 'node:fs';
import { navegador, contexto, abrir, destino, ITENS, porCodigo, forcar, retangulos, RAIZ } from './comum.mjs';
const C = '05 - Biblioteca de Componentes';
const DADOS = `${RAIZ}/09 - Documentação Editável/Recursos/dados`;
const id = (c, n) => porCodigo(c, n).id;
const ELE = id('eletrica', '008'), SUP = id('suprimentos-gerais', '014'), INS = id('instrumentacao-controle', '001');
const LONGO = id('suprimentos-gerais', '006'), CURTO = id('instrumentacao-controle', '002'), BARATO = id('suprimentos-gerais', '018'), REG = CURTO;
const card = (p) => `.p-card[data-produto="${p}"]`;
const semToast = (page) => page.evaluate(() => document.querySelectorAll('.hw-toast').forEach((t) => t.remove()));
async function posicionar(page, sel) { await page.locator(sel).first().evaluate((e) => window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 210, behavior: 'instant' })); await page.waitForTimeout(250); }
async function rec(page, sel, partes, pad = 0, mover = true) {
  if (mover) await posicionar(page, sel);
  const b = await page.locator(sel).first().boundingBox();
  await page.screenshot({ path: destino(C, ...partes), clip: { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.width + pad * 2, height: b.height + pad * 2 } });
}
async function estado(page, sel, est, fn) { const s = await forcar(page, sel, est); await page.waitForTimeout(450); await fn(); await s(); await page.waitForTimeout(250); }
const browser = await navegador();
{
  const ctx = await contexto(browser, { w: 1440, h: 960, dpr: 2, carrinho: [ITENS[0]], ocultarFlutuante: true });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  for (let i = 0; i < 3; i++) { const b = page.locator('[data-carregar-mais]'); if (!(await b.isVisible().catch(() => false))) break; await b.click(); await page.waitForTimeout(900); }
  await page.evaluate(async () => { document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }); await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))); });
  await page.mouse.move(5, 5);
  await rec(page, card(INS), ['Cards de Produtos', 'card-instrumentacao-normal.png'], 30);
  await rec(page, card(ELE), ['Cards de Produtos', 'card-eletrica-normal.png'], 30);
  await rec(page, card(SUP), ['Cards de Produtos', 'card-suprimentos-normal.png'], 30);
  await rec(page, card(ELE), ['Cards de Produtos', 'card-eletrica-ja-no-carrinho.png'], 30);
  await posicionar(page, card(ELE));
  await page.hover(`${card(ELE)} .p-card__name`); await page.waitForTimeout(900);
  await rec(page, card(ELE), ['Cards de Produtos', 'card-eletrica-hover.png'], 30, false);
  await page.hover(`${card(ELE)} .p-card__add`); await page.waitForTimeout(500);
  await rec(page, card(ELE), ['Cards de Produtos', 'card-eletrica-hover-botao.png'], 30, false);
  await page.mouse.move(5, 5); await page.waitForTimeout(800);
  await estado(page, `${card(ELE)} .p-card__name a`, ['focus', 'focus-visible'], () => rec(page, card(ELE), ['Cards de Produtos', 'card-eletrica-foco-teclado.png'], 30, false));
  await rec(page, `${card(ELE)} .p-card__buy`, ['Cards de Produtos', 'card-botao-normal.png'], 12, false);
  await estado(page, `${card(ELE)} .p-card__add`, ['hover', 'active'], () => rec(page, `${card(ELE)} .p-card__buy`, ['Cards de Produtos', 'card-botao-pressionado.png'], 12, false));
  await estado(page, `${card(ELE)} .p-card__add`, ['focus', 'focus-visible'], () => rec(page, `${card(ELE)} .p-card__buy`, ['Cards de Produtos', 'card-botao-foco.png'], 12, false));
  await posicionar(page, card(SUP));
  await page.click(`${card(SUP)} .p-card__add`); await page.waitForTimeout(380); await page.mouse.move(5, 5);
  await semToast(page);
  await rec(page, card(SUP), ['Cards de Produtos', 'card-suprimentos-adicionado-confirmacao.png'], 30, false);
  await page.waitForTimeout(2200); await semToast(page);
  await rec(page, card(SUP), ['Cards de Produtos', 'card-suprimentos-apos-adicionar-selo.png'], 30, false);
  for (const [q, p, nome] of [['engate', LONGO, 'card-nome-longo-suprimentos-006.png'], ['registrador', CURTO, 'card-nome-curto-preco-alto-instrumentacao-002.png'], ['miçanga extremidade', BARATO, 'card-preco-baixo-suprimentos-018.png']]) {
    await page.fill('#catalogo input[type="search"]', q); await page.waitForTimeout(900); await semToast(page);
    await rec(page, card(p), ['Cards de Produtos', nome], 30);
  }
  await page.fill('#catalogo input[type="search"]', ''); await page.waitForTimeout(900);
  await page.click('[data-vista="lista"]'); await page.waitForTimeout(700);
  await rec(page, '.p-card:nth-child(1)', ['Cards de Produtos', 'card-vista-lista.png'], 20);
  await ctx.close();
}
{
  // Produto: viewport mais alto para que toda a coluna de compra caiba na captura anotada
  const ctx = await contexto(browser, { w: 1440, h: 1180, dpr: 2, ocultarFlutuante: true });
  const page = await ctx.newPage();
  await abrir(page, `produto.html?id=${REG}`);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
  await page.screenshot({ path: destino(C, 'Galeria de Produtos', 'produto-primeira-dobra-1440x1180-anotacao.png') });
  const r = await retangulos(page, 'body', { palco: '.pd-stage', contador: '.pd-gallery__count', miniaturas: '.pd-gallery__thumbs', info: '.pd-info', topo: '.pd-info__top', meta: '.pd-info__meta', titulo: '.pd-info h1', resumo: '.pd-info__resumo', essencial: '.pd-essential', opcoes: '.pd-options', preco: '.pd-buy__price', qtd: '.pd-buy .hw-qty', comprar: '.pd-buy .hw-btn--primary', sub: '.pd-buy__sub' });
  const R = JSON.parse(fs.readFileSync(`${DADOS}/retangulos.json`, 'utf8')); R.produtoAlto = r; fs.writeFileSync(`${DADOS}/retangulos.json`, JSON.stringify(R, null, 2));
  console.log(JSON.stringify(r).slice(0, 400));
  await ctx.close();
}
await browser.close(); console.log('fix2 ok');
