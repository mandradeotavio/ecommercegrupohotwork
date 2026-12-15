// Capturas de layout: 5 páginas + estados principais × 7 larguras
import fs from 'node:fs';
import { navegador, contexto, abrir, pronto, destino, LARGURAS, ITENS, porCodigo, salvarJSON, RAIZ } from './comum.mjs';

const PID = porCodigo('instrumentacao-controle', '001').id;
const L = '04 - Layouts das Interfaces';

export async function preencherCheckout(page) {
  const f = { nome: 'Comprador Demonstração', email: 'compras@exemplo.com.br', telefone: '11999990000', empresa: 'Empresa Exemplo Ltda', cep: '01001000', endereco: 'Rua de Exemplo', numero: '100', cidade: 'São Paulo' };
  for (const [k, v] of Object.entries(f)) await page.fill(`[name="${k}"]`, v);
  await page.selectOption('[name="estado"]', 'SP');
  await page.check('[name="pagamento"][value="pix"]', { force: true });
}

const browser = await navegador();
const log = [];

// 1) Gera uma confirmação real pelo fluxo de checkout (uma vez)
let confirmacao;
{
  const ctx = await contexto(browser, { carrinho: ITENS, reduzido: true });
  const page = await ctx.newPage();
  await abrir(page, 'finalizar-cotacao.html');
  await preencherCheckout(page);
  await Promise.all([page.waitForURL(/confirmacao/, { timeout: 15000 }), page.click('[data-enviar]')]);
  confirmacao = await page.evaluate(() => sessionStorage.getItem('hotwork.cotacao.confirmacao'));
  await ctx.close();
}

for (const { w, h, pasta } of LARGURAS) {
  const f = (nome) => destino(L, pasta, `${nome}-${w}.png`);
  const tirar = async (page, nome, full) => { await page.screenshot({ path: f(nome), fullPage: !!full }); log.push(`${pasta}/${nome}-${w}.png`); };

  // Página Produtos (estático)
  {
    const ctx = await contexto(browser, { w, h, reduzido: true });
    const page = await ctx.newPage();
    await abrir(page, 'index.html');
    await tirar(page, 'produtos-pagina-completa', true);
    await tirar(page, 'produtos-primeira-dobra');
    // Filtros abertos
    await page.evaluate(() => document.querySelector('#catalogo').scrollIntoView());
    await page.click('[data-abrir-filtros]'); await page.waitForTimeout(500);
    await tirar(page, 'filtros-abertos');
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    // Busca sem resultados
    await page.fill('#catalogo input[type="search"]', 'xyzinexistente'); await page.waitForTimeout(700);
    await page.evaluate(() => document.querySelector('#catalogo').scrollIntoView());
    await page.waitForTimeout(300);
    await tirar(page, 'busca-sem-resultados');
    // Menu responsivo
    if (w <= 1100) {
      await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(200);
      await page.click('.hw-menu'); await page.waitForTimeout(400);
      await tirar(page, 'menu-aberto');
    }
    await ctx.close();
  }
  // Seleção de nicho → marketplace filtrado (com movimento real)
  {
    const ctx = await contexto(browser, { w, h });
    const page = await ctx.newPage();
    await abrir(page, 'index.html');
    await page.evaluate(() => window.scrollTo(0, document.querySelector('.cat-nav').offsetTop - 40));
    await page.waitForTimeout(400);
    await page.click('.cat-card[data-cat="eletrica"]');
    await page.waitForTimeout(2200);
    await tirar(page, 'marketplace-filtrado-eletrica');
    await ctx.close();
  }
  // Mini carrinho, produto, carrinho, checkout, confirmação
  {
    const ctx = await contexto(browser, { w, h, reduzido: true, carrinho: ITENS, confirmacao });
    const page = await ctx.newPage();
    await abrir(page, 'index.html');
    await page.click('.hw-cart-btn'); await page.waitForTimeout(600);
    await tirar(page, 'mini-carrinho-aberto');
    await abrir(page, `produto.html?id=${PID}`);
    await tirar(page, 'produto-pagina-completa', true);
    await tirar(page, 'produto-primeira-dobra');
    await abrir(page, 'carrinho.html');
    await tirar(page, 'carrinho-preenchido', true);
    await abrir(page, 'finalizar-cotacao.html');
    await tirar(page, 'checkout', true);
    await abrir(page, 'confirmacao.html');
    await tirar(page, 'confirmacao', true);
    await ctx.close();
  }
  // Carrinho vazio
  {
    const ctx = await contexto(browser, { w, h, reduzido: true });
    const page = await ctx.newPage();
    await abrir(page, 'carrinho.html');
    await tirar(page, 'carrinho-vazio');
    await ctx.close();
  }
  console.log('ok', w);
}
salvarJSON(`${RAIZ}/09 - Documentação Editável/Recursos/dados/confirmacao-exemplo.json`, { confirmacao });
fs.writeFileSync(`${RAIZ}/09 - Documentação Editável/Recursos/dados/lista-layouts.txt`, log.join('\n'));
await browser.close();
console.log(log.length, 'capturas');
