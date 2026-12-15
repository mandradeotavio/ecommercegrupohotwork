// Storyboards (quadros cronometrados), curva real de rolagem e vídeos das interações
import fs from 'node:fs';
import { navegador, contexto, abrir, destino, ITENS, salvarJSON, RAIZ } from './comum.mjs';

const UX = '06 - Experiência do Usuário';
const SB = `${UX}/Storyboards de Interação`;
const AN = `${UX}/Animações e Transições`;
const DADOS = `${RAIZ}/09 - Documentação Editável/Recursos/dados`;
const meta = {};
const browser = await navegador();

// Captura quadros o mais rápido possível durante `dur` ms após `acao`
async function quadros(page, nome, acao, dur, { clip = null, pasta = SB } = {}) {
  const lista = [];
  const f0 = destino(pasta, 'quadros', nome, 'q00-antes.png');
  await page.screenshot({ path: f0, clip: clip || undefined });
  lista.push({ arq: 'q00-antes.png', t: -1, y: await page.evaluate(() => scrollY) });
  const t0 = Date.now();
  await acao();
  let i = 1;
  while (Date.now() - t0 < dur) {
    const t = Date.now() - t0; const y = await page.evaluate(() => Math.round(scrollY));
    const arq = `q${String(i).padStart(2, '0')}-${t}ms.png`;
    await page.screenshot({ path: destino(pasta, 'quadros', nome, arq), clip: clip || undefined });
    lista.push({ arq, t, y }); i += 1;
  }
  meta[nome] = lista;
}

/* 1) Âncora dos nichos — desktop e celular */
for (const [nome, w, h] of [['ancora-nichos-desktop-1440', 1440, 900], ['ancora-nichos-mobile-390', 390, 844]]) {
  const ctx = await contexto(browser, { w, h });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.cat-nav').offsetTop - document.querySelector('.hw-header').offsetHeight));
  await page.waitForTimeout(700);
  const alvo = page.locator('.cat-card[data-cat="eletrica"]');
  const b = await alvo.boundingBox();
  await quadros(page, nome, async () => { if (w < 600) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }, 2100);
  await ctx.close();
}

/* 2) Curva de rolagem medida quadro a quadro (sem capturas, para não interferir) */
for (const [nome, w, h] of [['desktop', 1440, 900], ['mobile', 390, 844]]) {
  const ctx = await contexto(browser, { w, h });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.cat-nav').offsetTop - document.querySelector('.hw-header').offsetHeight));
  await page.waitForTimeout(700);
  await page.evaluate(() => {
    window.__curva = []; const t0 = performance.now();
    const passo = () => { window.__curva.push([Math.round(performance.now() - t0), Math.round(scrollY)]); if (performance.now() - t0 < 1600) requestAnimationFrame(passo); };
    document.querySelector('.cat-card[data-cat="instrumentacao-controle"]').addEventListener('click', () => requestAnimationFrame(passo), { once: true });
  });
  const b = await page.locator('.cat-card[data-cat="instrumentacao-controle"]').boundingBox();
  if (w < 600) await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); else await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
  await page.waitForTimeout(1900);
  const curva = await page.evaluate(() => window.__curva);
  const final = await page.evaluate(() => ({ y: scrollY, header: document.querySelector('.hw-header').getBoundingClientRect().height, titulo: document.querySelector('#catalogo-titulo').getBoundingClientRect().top, barra: document.querySelector('.mk-bar').getBoundingClientRect().top }));
  meta[`curva-${nome}`] = { curva, final };
  await ctx.close();
}

/* 3) Entrada dos cards ao trocar de aba (sem rolagem) */
{
  const ctx = await contexto(browser, { w: 1440, h: 900 });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.mk-bar').getBoundingClientRect().top + scrollY - 81));
  await page.waitForTimeout(500);
  await quadros(page, 'entrada-cards-troca-de-aba', () => page.click('.f-cat[data-cat="instrumentacao-controle"]'), 900);
  await ctx.close();
}

/* 4) Adicionar ao carrinho pelo card */
{
  const ctx = await contexto(browser, { w: 1440, h: 900 });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.p-grid').getBoundingClientRect().top + scrollY - 140));
  await page.waitForTimeout(400);
  const btn = page.locator('.p-card:nth-child(2) .p-card__add');
  await btn.hover(); await page.waitForTimeout(500);
  await quadros(page, 'adicionar-ao-carrinho-card', () => btn.click(), 2300);
  await ctx.close();
}

/* 5) Abertura do mini carrinho */
{
  const ctx = await contexto(browser, { w: 1440, h: 900, carrinho: ITENS });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await quadros(page, 'abertura-mini-carrinho', () => page.click('.hw-cart-btn'), 800);
  await ctx.close();
}

/* 6) Hover do card (sequência) */
{
  const ctx = await contexto(browser, { w: 1440, h: 900, dpr: 2 });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.p-grid').getBoundingClientRect().top + scrollY - 140));
  await page.waitForTimeout(400);
  const card = page.locator('.p-card:nth-child(1)'); const b = await card.boundingBox();
  const clip = { x: b.x - 30, y: b.y - 30, width: b.width + 60, height: b.height + 60 };
  await quadros(page, 'hover-card', () => page.mouse.move(b.x + b.width / 2, b.y + 120), 800, { clip });
  await ctx.close();
}

salvarJSON(`${DADOS}/movimento-medido.json`, meta);

/* 7) Vídeos (WebM gravado pelo navegador; convertido depois para MP4 e GIF) */
const VID = destino(AN, 'brutos', '.x').replace(/\.x$/, '');
async function gravar(nome, w, h, opts, roteiro) {
  const ctx = await contexto(browser, { w, h, video: VID, ...opts });
  const page = await ctx.newPage();
  await roteiro(page);
  const v = page.video(); await ctx.close();
  fs.renameSync(await v.path(), `${VID}/${nome}.webm`);
}
const aoNicho = (page) => page.evaluate(() => window.scrollTo({ top: document.querySelector('.cat-nav').offsetTop - document.querySelector('.hw-header').offsetHeight, behavior: 'instant' }));

await gravar('01-ancora-nichos-desktop', 1280, 800, {}, async (page) => {
  await abrir(page, 'index.html', { rolar: false }); await page.waitForTimeout(800);
  await page.mouse.move(640, 400);
  for (let i = 0; i < 6; i++) { await page.mouse.wheel(0, 120); await page.waitForTimeout(60); }
  await page.waitForTimeout(600); await aoNicho(page); await page.waitForTimeout(900);
  const b = await page.locator('.cat-card[data-cat="eletrica"]').boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 12 }); await page.waitForTimeout(500);
  await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(2600);
  await aoNicho(page); await page.waitForTimeout(900);
  const c = await page.locator('.cat-card[data-cat="instrumentacao-controle"]').boundingBox();
  await page.mouse.move(c.x + c.width / 2, c.y + c.height / 2, { steps: 12 }); await page.waitForTimeout(400);
  await page.mouse.click(c.x + c.width / 2, c.y + c.height / 2); await page.waitForTimeout(2600);
  await aoNicho(page); await page.waitForTimeout(900);
  const t = await page.locator('.cat-nav__all button').boundingBox();
  await page.mouse.move(t.x + t.width / 2, t.y + t.height / 2, { steps: 12 }); await page.waitForTimeout(400);
  await page.mouse.click(t.x + t.width / 2, t.y + t.height / 2); await page.waitForTimeout(2600);
});
await gravar('02-ancora-nichos-mobile', 390, 844, {}, async (page) => {
  await abrir(page, 'index.html', { rolar: false }); await page.waitForTimeout(800);
  await aoNicho(page); await page.waitForTimeout(900);
  const b = await page.locator('.cat-card[data-cat="suprimentos-gerais"]').boundingBox();
  await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(2600);
});
await gravar('03-adicionar-ao-carrinho-e-mini-carrinho', 1280, 800, {}, async (page) => {
  await abrir(page, 'index.html', { rolar: false });
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('.p-grid').getBoundingClientRect().top + scrollY - 150, behavior: 'instant' }));
  await page.waitForTimeout(700);
  for (const n of [1, 2]) {
    const b = await page.locator(`.p-card:nth-child(${n}) .p-card__add`).boundingBox();
    await page.mouse.move(b.x + b.width / 2, b.y - 160, { steps: 10 }); await page.waitForTimeout(500);
    await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 8 }); await page.waitForTimeout(350);
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(1400);
  }
  await page.click('.mk-cart'); await page.waitForTimeout(1300);
  await page.click('.hw-drawer.is-open .hw-qty button:last-child'); await page.waitForTimeout(900);
  await page.click('.hw-drawer.is-open .hw-remove'); await page.waitForTimeout(1300);
  await page.keyboard.press('Escape'); await page.waitForTimeout(900);
});
await gravar('04-busca-filtros-e-ordenacao', 1280, 800, {}, async (page) => {
  await abrir(page, 'index.html', { rolar: false });
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('#catalogo').offsetTop, behavior: 'instant' }));
  await page.waitForTimeout(700);
  await page.click('#catalogo input[type="search"]'); await page.keyboard.type('termopar', { delay: 110 }); await page.waitForTimeout(1500);
  await page.fill('#catalogo input[type="search"]', 'xyz'); await page.waitForTimeout(1300);
  await page.fill('#catalogo input[type="search"]', ''); await page.waitForTimeout(1200);
  await page.click('[data-abrir-filtros]'); await page.waitForTimeout(900);
  await page.locator('#filtros .hw-check').first().click(); await page.waitForTimeout(1000);
  await page.click('[data-fechar-filtros]'); await page.waitForTimeout(1300);
  await page.selectOption('#ordenar', 'maior'); await page.waitForTimeout(1500);
  await page.click('.clear-all').catch(() => {}); await page.waitForTimeout(1300);
});
await gravar('05-produto-galeria-e-transicao', 1280, 800, {}, async (page) => {
  await abrir(page, 'index.html', { rolar: false });
  await page.fill('#catalogo input[type="search"]', 'registrador'); await page.waitForTimeout(600);
  await page.evaluate(() => window.scrollTo({ top: document.querySelector('.p-grid').getBoundingClientRect().top + scrollY - 150, behavior: 'instant' }));
  await page.waitForTimeout(800);
  await page.click('.p-card:nth-child(1) .p-card__name a'); await page.waitForLoadState('networkidle'); await page.waitForTimeout(1300);
  await page.click('.pd-gallery__thumbs button:nth-child(2)'); await page.waitForTimeout(1100);
  await page.click('.pd-option label:nth-child(2)').catch(() => {}); await page.waitForTimeout(700);
  await page.click('.pd-gallery__main'); await page.waitForTimeout(1300);
  await page.keyboard.press('ArrowRight'); await page.waitForTimeout(900);
  await page.keyboard.press('Escape'); await page.waitForTimeout(700);
  await page.click('.pd-buy .hw-btn--primary'); await page.waitForTimeout(1800);
});
await gravar('06-carrinho-e-checkout', 1280, 800, { carrinho: ITENS }, async (page) => {
  await abrir(page, 'carrinho.html', { rolar: false }); await page.waitForTimeout(900);
  await page.click('.cart-item .hw-qty button:last-child'); await page.waitForTimeout(1000);
  await page.click('.cart-item:nth-child(3) .hw-remove').catch(() => {}); await page.waitForTimeout(1300);
  await page.click('.summary .hw-btn--primary'); await page.waitForLoadState('networkidle'); await page.waitForTimeout(1000);
  await page.click('[data-enviar]'); await page.waitForTimeout(2000);
});
await browser.close();
console.log('ok');
