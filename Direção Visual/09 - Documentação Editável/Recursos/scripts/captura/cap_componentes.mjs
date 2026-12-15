// Biblioteca de componentes: recortes em 2x, estados interativos, retângulos e estilos computados
import { navegador, contexto, abrir, destino, ITENS, porCodigo, forcar, retangulos, salvarJSON, RAIZ } from './comum.mjs';

const C = '05 - Biblioteca de Componentes';
const DADOS = `${RAIZ}/09 - Documentação Editável/Recursos/dados`;
const id = (c, n) => porCodigo(c, n).id;
const ELE = id('eletrica', '008'), SUP = id('suprimentos-gerais', '014'), INS = id('instrumentacao-controle', '001');
const LONGO = id('suprimentos-gerais', '006'), CURTO = id('instrumentacao-controle', '002'), BARATO = id('suprimentos-gerais', '018');
const REG = id('instrumentacao-controle', '002');
const erros = []; const feitos = [];
const rects = {};

async function recorte(page, sel, partes, pad = 0) {
  try {
    const el = page.locator(sel).first();
    await el.waitFor({ state: 'visible', timeout: 6000 });
    await el.evaluate((e) => { const r = e.getBoundingClientRect(); if (r.top < 150 || r.bottom > innerHeight - 20) e.scrollIntoView({ block: r.height > innerHeight - 200 ? 'start' : 'center', behavior: 'instant' }); });
    await page.waitForTimeout(120);
    if (!pad) await el.screenshot({ path: destino(C, ...partes) });
    else {
      const b = await el.boundingBox();
      await page.screenshot({ path: destino(C, ...partes), clip: { x: Math.max(0, b.x - pad), y: Math.max(0, b.y - pad), width: b.width + pad * 2, height: b.height + pad * 2 } });
    }
    feitos.push(partes.join('/'));
  } catch (e) { erros.push(`${partes.join('/')}: ${e.message.split('\n')[0]}`); }
}
async function comEstado(page, sel, estados, fn) {
  let soltar = null;
  try { soltar = await forcar(page, sel, estados); await page.waitForTimeout(450); await fn(); }
  catch (e) { erros.push(`${sel} ${estados}: ${e.message.split('\n')[0]}`); }
  finally { if (soltar) await soltar().catch(() => {}); await page.waitForTimeout(250); }
}
const card = (pid) => `.p-card[data-produto="${pid}"]`;
async function todos(page) {
  for (let i = 0; i < 3; i++) {
    const b = page.locator('[data-carregar-mais]');
    if (!(await b.isVisible().catch(() => false))) break;
    await b.click(); await page.waitForTimeout(900);
  }
  await page.evaluate(async () => { document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }); await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; })))); });
}

const browser = await navegador();

/* ---------------- Página Produtos — desktop 1440, 2x ---------------- */
{
  const ctx = await contexto(browser, { w: 1440, h: 900, dpr: 2 });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await recorte(page, '.hw-header', ['Header', 'header-sobre-hero-transparente-1440.png']);
  await recorte(page, '.hw-nav > a.is-active', ['Header', 'header-item-ativo-produtos.png'], 16);
  await recorte(page, '.hw-brand-lockup', ['Header', 'header-logotipo-e-contexto.png'], 12);
  await recorte(page, '.pr-hero', ['Hero', 'hero-desktop-1440.png']);
  rects.hero = await retangulos(page, '.pr-hero', { titulo: '.pr-hero h1', texto: '.pr-hero__copy', rodape: '.pr-hero__foot', chamada: '.pr-hero__cue', eyebrow: '.pr-hero .hw-eyebrow', header: '.hw-header' });
  await page.hover('.pr-hero__cue'); await page.waitForTimeout(400);
  await recorte(page, '.pr-hero__foot', ['Hero', 'hero-rodape-chamada-hover.png']);
  await page.mouse.move(5, 5);
  await page.evaluate(() => window.scrollTo(0, 700)); await page.waitForTimeout(500);
  await page.screenshot({ path: destino(C, 'Header', 'header-apos-rolagem-1440.png'), clip: { x: 0, y: 0, width: 1440, height: 82 } }); feitos.push('Header/header-apos-rolagem-1440.png');

  // Nichos
  await recorte(page, '.cat-nav', ['Escolha de Nichos', 'secao-nichos-estado-inicial-1440.png']);
  rects.nichos = await retangulos(page, '.cat-nav', {
    grade: '.cat-nav__grid', sup: '.cat-card[data-cat="suprimentos-gerais"]', ele: '.cat-card[data-cat="eletrica"]', ins: '.cat-card[data-cat="instrumentacao-controle"]',
    supN: '.cat-card[data-cat="suprimentos-gerais"] .cat-card__n', supT: '.cat-card[data-cat="suprimentos-gerais"] .cat-card__title', supC: '.cat-card[data-cat="suprimentos-gerais"] .cat-card__count', supImg: '.cat-card[data-cat="suprimentos-gerais"] img',
    todos: '.cat-nav__all button', titulo: '.cat-nav h2', label: '.cat-nav .hw-label',
  });
  for (const [slug, nome] of [['suprimentos-gerais', 'suprimentos'], ['eletrica', 'eletrica'], ['instrumentacao-controle', 'instrumentacao']]) {
    const s = `.cat-card[data-cat="${slug}"]`;
    await recorte(page, s, ['Escolha de Nichos', `nicho-${nome}-normal.png`]);
    await page.hover(s); await page.waitForTimeout(900);
    await recorte(page, s, ['Escolha de Nichos', `nicho-${nome}-hover.png`]);
    await page.mouse.move(5, 5); await page.waitForTimeout(500);
  }
  await recorte(page, '.cat-nav__all button', ['Escolha de Nichos', 'botao-todos-os-produtos-ativo-estado-inicial.png'], 8);
  await ctx.close();
}
// Nichos selecionados (cada categoria), com movimento reduzido para não depender da rolagem
for (const [slug, nome] of [['suprimentos-gerais', 'suprimentos'], ['eletrica', 'eletrica'], ['instrumentacao-controle', 'instrumentacao']]) {
  const ctx = await contexto(browser, { w: 1440, h: 900, dpr: 2, reduzido: true });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.click(`.cat-card[data-cat="${slug}"]`); await page.waitForTimeout(400);
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.cat-nav').offsetTop - 81)); await page.waitForTimeout(300);
  await recorte(page, `.cat-card[data-cat="${slug}"]`, ['Escolha de Nichos', `nicho-${nome}-selecionado.png`]);
  await recorte(page, '.cat-nav', ['Escolha de Nichos', `secao-nichos-com-${nome}-selecionado-1440.png`]);
  if (slug === 'eletrica') {
    await recorte(page, '.cat-nav__all button', ['Escolha de Nichos', 'botao-todos-os-produtos-inativo.png'], 8);
    await page.hover('.cat-nav__all button'); await page.waitForTimeout(400);
    await recorte(page, '.cat-nav__all button', ['Escolha de Nichos', 'botao-todos-os-produtos-hover.png'], 8);
    await comEstado(page, '.cat-nav__all button', ['focus', 'focus-visible'], () => recorte(page, '.cat-nav__all button', ['Escolha de Nichos', 'botao-todos-os-produtos-foco.png'], 8));
    // Marketplace filtrado
    await page.evaluate(() => document.querySelector('#catalogo').scrollIntoView()); await page.waitForTimeout(300);
    await recorte(page, '.catalogo__head', ['Busca e Filtros', 'cabecalho-marketplace-categoria-eletrica.png']);
    await recorte(page, '.mk-bar__sub', ['Busca e Filtros', 'abas-de-categoria-eletrica-ativa.png']);
  }
  await ctx.close();
}

/* ---------------- Marketplace e cards ---------------- */
{
  const ctx = await contexto(browser, { w: 1440, h: 900, dpr: 2, carrinho: [ITENS[0]], ocultarFlutuante: true });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.evaluate(() => document.querySelector('#catalogo').scrollIntoView()); await page.waitForTimeout(400);
  await recorte(page, '.mk-bar', ['Busca e Filtros', 'barra-de-ferramentas-1440.png']);
  rects.mkbar = await retangulos(page, '.mk-bar', { busca: '.search', filtros: '.mk-btn', ordenar: '.mk-sort', vista: '.view-toggle', carrinho: '.mk-cart', abas: '.cat-tabs', contagem: '[data-contagem]' });
  await recorte(page, '.catalogo__head', ['Busca e Filtros', 'cabecalho-marketplace-todos.png']);
  await recorte(page, '.mk-sort', ['Busca e Filtros', 'ordenacao.png'], 4);
  await recorte(page, '.mk-cart', ['Botões', 'botao-carrinho-da-barra-normal.png'], 6);
  await page.hover('.mk-cart'); await page.waitForTimeout(400);
  await recorte(page, '.mk-cart', ['Botões', 'botao-carrinho-da-barra-hover.png'], 6);
  await page.hover('.mk-btn'); await page.waitForTimeout(400);
  await recorte(page, '.mk-btn', ['Botões', 'botao-filtros-hover.png'], 6);
  await page.mouse.move(5, 5); await page.waitForTimeout(300);
  await recorte(page, '.mk-btn', ['Botões', 'botao-filtros-normal.png'], 6);
  await recorte(page, '.view-toggle', ['Botões', 'alternador-grade-lista.png'], 6);
  // Grade completa (primeira linha)
  await page.evaluate(() => window.scrollTo(0, document.querySelector('.p-grid').getBoundingClientRect().top + scrollY - 160)); await page.waitForTimeout(400);
  await recorte(page, '.p-grid', ['Cards de Produtos', 'grade-de-produtos-4-colunas-1440.png']);
  rects.grade = await retangulos(page, '.p-grid', { c1: '.p-card:nth-child(1)', c2: '.p-card:nth-child(2)', c5: '.p-card:nth-child(5)' });
  // Card: anatomia
  await todos(page);
  const ancora = card(INS);
  await page.locator(ancora).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.mouse.move(5, 5); await page.waitForTimeout(500);
  await recorte(page, ancora, ['Cards de Produtos', 'card-instrumentacao-normal.png'], 30);
  rects.card = await retangulos(page, ancora, {
    midia: '.p-card[data-produto="' + INS + '"] .p-card__media', img: '.p-card[data-produto="' + INS + '"] .p-card__media img',
    corpo: '.p-card[data-produto="' + INS + '"] .p-card__body', cat: '.p-card[data-produto="' + INS + '"] .p-card__cat', codigo: '.p-card[data-produto="' + INS + '"] .hw-tag--code',
    nome: '.p-card[data-produto="' + INS + '"] .p-card__name', specs: '.p-card[data-produto="' + INS + '"] .p-card__specs', spec1: '.p-card[data-produto="' + INS + '"] .p-card__specs > div',
    dt: '.p-card[data-produto="' + INS + '"] .p-card__specs dt', dd: '.p-card[data-produto="' + INS + '"] .p-card__specs dd',
    preco: '.p-card[data-produto="' + INS + '"] .p-card__price', add: '.p-card[data-produto="' + INS + '"] .p-card__add', mais: '.p-card[data-produto="' + INS + '"] .p-card__more',
  });
  for (const [pid, nome] of [[ELE, 'eletrica'], [SUP, 'suprimentos']]) {
    await recorte(page, card(pid), ['Cards de Produtos', `card-${nome}-normal.png`], 30);
  }
  // Estados (card elétrica)
  const ce = card(ELE);
  await page.locator(ce).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(200);
  await page.hover(`${ce} .p-card__name`); await page.waitForTimeout(900);
  await recorte(page, ce, ['Cards de Produtos', 'card-eletrica-hover.png'], 30);
  await page.hover(`${ce} .p-card__add`); await page.waitForTimeout(500);
  await recorte(page, ce, ['Cards de Produtos', 'card-eletrica-hover-botao.png'], 30);
  await page.mouse.move(5, 5); await page.waitForTimeout(800);
  await comEstado(page, `${ce} .p-card__name a`, ['focus', 'focus-visible'], () => recorte(page, ce, ['Cards de Produtos', 'card-eletrica-foco-teclado.png'], 30));
  await comEstado(page, `${ce} .p-card__add`, ['hover', 'active'], () => recorte(page, `${ce} .p-card__buy`, ['Cards de Produtos', 'card-botao-pressionado.png'], 12));
  await recorte(page, `${ce} .p-card__buy`, ['Cards de Produtos', 'card-botao-normal.png'], 12);
  await comEstado(page, `${ce} .p-card__add`, ['focus', 'focus-visible'], () => recorte(page, `${ce} .p-card__buy`, ['Cards de Produtos', 'card-botao-foco.png'], 12));
  // Produto já no carrinho (selo) — o item ELE foi semeado no carrinho
  await recorte(page, ce, ['Cards de Produtos', 'card-eletrica-ja-no-carrinho.png'], 30);
  // Adicionar → confirmação
  const cs = card(SUP);
  await page.locator(cs).evaluate((e) => e.scrollIntoView({ block: 'center', behavior: 'instant' })); await page.waitForTimeout(200);
  await page.click(`${cs} .p-card__add`); await page.waitForTimeout(380);
  await page.mouse.move(5, 5);
  await recorte(page, cs, ['Cards de Produtos', 'card-suprimentos-adicionado-confirmacao.png'], 30);
  await page.screenshot({ path: destino(C, 'Notificações', 'toast-produto-adicionado-viewport-1440.png') }); feitos.push('Notificações/toast-produto-adicionado-viewport-1440.png');
  await recorte(page, '.hw-toast', ['Notificações', 'toast-produto-adicionado.png'], 10);
  await recorte(page, '.hw-cart-btn', ['Header', 'header-carrinho-com-contador.png'], 14);
  await page.waitForTimeout(2200);
  await recorte(page, cs, ['Cards de Produtos', 'card-suprimentos-apos-adicionar-selo.png'], 30);
  // Nomes longos/curtos, preços extremos
  await page.fill('#catalogo input[type="search"]', 'engate'); await page.waitForTimeout(900);
  await recorte(page, card(LONGO), ['Cards de Produtos', 'card-nome-longo-suprimentos-006.png'], 30);
  await page.fill('#catalogo input[type="search"]', 'registrador'); await page.waitForTimeout(900);
  await recorte(page, card(CURTO), ['Cards de Produtos', 'card-nome-curto-preco-alto-instrumentacao-002.png'], 30);
  await page.fill('#catalogo input[type="search"]', 'miçanga extremidade'); await page.waitForTimeout(900);
  await recorte(page, card(BARATO), ['Cards de Produtos', 'card-preco-baixo-suprimentos-018.png'], 30);
  // Busca preenchida + contador
  await page.fill('#catalogo input[type="search"]', 'termopar'); await page.waitForTimeout(900);
  await page.evaluate(() => document.querySelector('#catalogo').scrollIntoView()); await page.waitForTimeout(300);
  await recorte(page, '.mk-bar', ['Busca e Filtros', 'busca-preenchida-termopar.png']);
  await page.screenshot({ path: destino(C, 'Busca e Filtros', 'resultado-busca-termopar-viewport.png') }); feitos.push('Busca e Filtros/resultado-busca-termopar-viewport.png');
  await page.fill('#catalogo input[type="search"]', 'xyzinexistente'); await page.waitForTimeout(900);
  await recorte(page, '[data-sem-resultados]', ['Busca e Filtros', 'busca-sem-resultados.png'], 10);
  await page.fill('#catalogo input[type="search"]', ''); await page.waitForTimeout(900);
  // Vista em lista
  await page.click('[data-vista="lista"]'); await page.waitForTimeout(700);
  await recorte(page, '.p-card:nth-child(1)', ['Cards de Produtos', 'card-vista-lista.png'], 20);
  await page.click('[data-vista="grade"]'); await page.waitForTimeout(500);
  // Painel de filtros
  await page.click('[data-abrir-filtros]'); await page.waitForTimeout(600);
  await recorte(page, '#filtros', ['Busca e Filtros', 'painel-de-filtros-aberto.png']);
  await page.screenshot({ path: destino(C, 'Busca e Filtros', 'painel-de-filtros-com-overlay-viewport.png') }); feitos.push('Busca e Filtros/painel-de-filtros-com-overlay-viewport.png');
  try {
    const grupos = page.locator('#filtros details');
    const n = await grupos.count();
    for (let i = 0; i < n; i++) { const g = grupos.nth(i); if ((await g.getAttribute('open')) === null) await g.locator('summary').click(); }
    await page.waitForTimeout(300);
    await page.locator('#filtros details[data-grupo="preco"] .hw-check').first().click(); await page.waitForTimeout(700);
    await recorte(page, '#filtros', ['Busca e Filtros', 'painel-de-filtros-faixa-de-preco-selecionada.png']);
    await recorte(page, '.hw-icon-btn.filters__close', ['Botões', 'botao-icone-fechar-normal.png'], 8);
    await page.hover('.filters__close'); await page.waitForTimeout(400);
    await recorte(page, '.hw-icon-btn.filters__close', ['Botões', 'botao-icone-fechar-hover.png'], 8);
    await recorte(page, '.filters__foot', ['Botões', 'botao-primario-bloco-ver-produtos.png']);
  } catch (e) { erros.push('filtros: ' + e.message.split('\n')[0]); }
  await page.keyboard.press('Escape'); await page.waitForTimeout(600);
  await page.evaluate(() => document.querySelector('#catalogo').scrollIntoView()); await page.waitForTimeout(300);
  await recorte(page, '.active-filters', ['Busca e Filtros', 'filtros-ativos-etiquetas.png'], 10);
  await recorte(page, '.catalogo__head', ['Busca e Filtros', 'cabecalho-com-faixa-de-preco-ativa.png']);
  await recorte(page, '.active-filters .hw-chip', ['Botões', 'etiqueta-filtro-ativo.png'], 8);
  await recorte(page, '.clear-all', ['Botões', 'link-limpar-filtros.png'], 8);
  // Botões da página
  const outline = '[data-carregar-mais]';
  await page.click('.clear-all').catch(() => {}); await page.waitForTimeout(700);
  await recorte(page, outline, ['Botões', 'botao-outline-normal.png'], 10);
  await page.hover(outline); await page.waitForTimeout(400);
  await recorte(page, outline, ['Botões', 'botao-outline-hover.png'], 10);
  await page.mouse.move(5, 5);
  await comEstado(page, outline, ['focus', 'focus-visible'], () => recorte(page, outline, ['Botões', 'botao-outline-foco.png'], 10));
  await recorte(page, '.cta-band', ['Botões', 'faixa-de-chamada-com-botao-claro.png']);
  await recorte(page, '.cta-band .hw-btn--light', ['Botões', 'botao-claro-normal.png'], 10);
  await page.hover('.cta-band .hw-btn--light'); await page.waitForTimeout(400);
  await recorte(page, '.cta-band .hw-btn--light', ['Botões', 'botao-claro-hover.png'], 10);
  await page.mouse.move(5, 5);
  await recorte(page, '.f-cat[data-cat="eletrica"]', ['Botões', 'aba-categoria-normal.png'], 6);
  await page.hover('.f-cat[data-cat="eletrica"]'); await page.waitForTimeout(400);
  await recorte(page, '.f-cat[data-cat="eletrica"]', ['Botões', 'aba-categoria-hover.png'], 6);
  await page.mouse.move(5, 5);
  await recorte(page, '.hw-footer', ['Footer', 'footer-1440.png']);
  await page.addStyleTag({ content: '.hw-whatsapp{visibility:visible!important}' }); await recorte(page, '.hw-whatsapp', ['Footer', 'botao-flutuante-whatsapp-demonstrativo.png'], 14); await page.addStyleTag({ content: '.hw-whatsapp{visibility:hidden!important}' });
  // Mini carrinho preenchido e vazio
  await page.click('.hw-cart-btn'); await page.waitForTimeout(900);
  await recorte(page, '.hw-drawer.is-open', ['Carrinho', 'mini-carrinho-preenchido.png']);
  rects.drawer = await retangulos(page, '.hw-drawer.is-open', { cab: '.hw-drawer.is-open .hw-drawer__head', item: '.hw-drawer.is-open .hw-mini-item', qty: '.hw-drawer.is-open .hw-qty', remover: '.hw-drawer.is-open .hw-remove', rodape: '.hw-drawer.is-open .hw-drawer__foot', total: '.hw-drawer.is-open .hw-drawer__total' });
  await page.screenshot({ path: destino(C, 'Carrinho', 'mini-carrinho-com-overlay-viewport-1440.png') }); feitos.push('Carrinho/mini-carrinho-com-overlay-viewport-1440.png');
  await recorte(page, '.hw-drawer.is-open .hw-mini-item', ['Carrinho', 'mini-carrinho-item.png'], 6);
  await recorte(page, '.hw-drawer.is-open .hw-qty', ['Botões', 'seletor-quantidade.png'], 8);
  await recorte(page, '.hw-drawer.is-open .hw-remove', ['Botões', 'botao-remover.png'], 8);
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  await ctx.close();
}
{
  const ctx = await contexto(browser, { w: 1440, h: 900, dpr: 2, reduzido: true });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.click('.hw-cart-btn'); await page.waitForTimeout(500);
  await recorte(page, '.hw-drawer.is-open', ['Carrinho', 'mini-carrinho-vazio.png']);
  await page.keyboard.press('Escape');
  await recorte(page, '.hw-cart-btn', ['Header', 'header-carrinho-vazio.png'], 14);
  await ctx.close();
}

/* ---------------- Página de produto (Registrador Gráfico: opções + 2 fotos) ---------------- */
{
  const ctx = await contexto(browser, { w: 1440, h: 900, dpr: 2 });
  const page = await ctx.newPage();
  await abrir(page, `produto.html?id=${REG}`);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.screenshot({ path: destino(C, 'Galeria de Produtos', 'produto-primeira-dobra-1440.png') }); feitos.push('Galeria de Produtos/produto-primeira-dobra-1440.png');
  rects.produto = await retangulos(page, 'body', {
    palco: '.pd-stage', contador: '.pd-gallery__count', miniaturas: '.pd-gallery__thumbs', info: '.pd-info', topo: '.pd-info__top', meta: '.pd-info__meta', titulo: '.pd-info h1',
    resumo: '.pd-info__resumo', essencial: '.pd-essential', opcoes: '.pd-options', preco: '.pd-buy__price', qtd: '.pd-buy .hw-qty', comprar: '.pd-buy .hw-btn--primary', sub: '.pd-buy__sub', header: '.hw-header',
  });
  await recorte(page, '.pd-stage', ['Galeria de Produtos', 'palco-da-galeria.png']);
  await recorte(page, '.pd-gallery__thumbs', ['Galeria de Produtos', 'miniaturas-foto-1-ativa.png'], 10);
  await page.hover('.pd-gallery__main'); await page.waitForTimeout(800);
  await recorte(page, '.pd-stage', ['Galeria de Produtos', 'palco-hover-indicador-ampliar.png']);
  await page.click('.pd-gallery__thumbs button:nth-child(2)'); await page.waitForTimeout(700);
  await recorte(page, '.pd-stage', ['Galeria de Produtos', 'palco-foto-2-selecionada.png']);
  await page.mouse.move(900, 400);
  await recorte(page, '.pd-info', ['Galeria de Produtos', 'coluna-de-informacoes.png']);
  await recorte(page, '.pd-options', ['Galeria de Produtos', 'seletores-de-opcoes.png'], 8);
  await page.hover('.pd-option label:nth-child(2)').catch(() => {}); await page.waitForTimeout(300);
  await recorte(page, '.pd-options', ['Galeria de Produtos', 'seletores-de-opcoes-hover.png'], 8);
  await page.mouse.move(5, 5);
  await recorte(page, '.pd-buy', ['Galeria de Produtos', 'bloco-de-compra.png'], 8);
  await recorte(page, '.pd-buy .hw-btn--primary', ['Botões', 'botao-primario-normal.png'], 10);
  await page.hover('.pd-buy .hw-btn--primary'); await page.waitForTimeout(400);
  await recorte(page, '.pd-buy .hw-btn--primary', ['Botões', 'botao-primario-hover.png'], 14);
  await page.mouse.move(5, 5); await page.waitForTimeout(300);
  await comEstado(page, '.pd-buy .hw-btn--primary', ['focus', 'focus-visible'], () => recorte(page, '.pd-buy .hw-btn--primary', ['Botões', 'botao-primario-foco.png'], 10));
  await comEstado(page, '.pd-buy .hw-btn--primary', ['hover', 'active'], () => recorte(page, '.pd-buy .hw-btn--primary', ['Botões', 'botao-primario-pressionado.png'], 14));
  await page.evaluate(() => document.querySelector('.pd-buy .hw-btn--primary').setAttribute('aria-disabled', 'true'));
  await page.waitForTimeout(300);
  await recorte(page, '.pd-buy .hw-btn--primary', ['Botões', 'botao-primario-desabilitado-demonstracao.png'], 10);
  await page.evaluate(() => document.querySelector('.pd-buy .hw-btn--primary').removeAttribute('aria-disabled'));
  await recorte(page, '.pd-buy .hw-qty', ['Botões', 'seletor-quantidade-grande-minimo-desabilitado.png'], 8);
  await page.click('.pd-buy .hw-qty button:last-child'); await page.waitForTimeout(300);
  await recorte(page, '.pd-buy .hw-qty', ['Botões', 'seletor-quantidade-grande-2-unidades.png'], 8);
  await page.click('.pd-buy .hw-btn--primary'); await page.waitForTimeout(400); await page.mouse.move(5, 5);
  await recorte(page, '.pd-buy', ['Galeria de Produtos', 'bloco-de-compra-adicionado.png'], 8);
  await recorte(page, '.pd-info__top', ['Galeria de Produtos', 'breadcrumb-e-voltar.png'], 8);
  await recorte(page, '.pd-tech', ['Galeria de Produtos', 'ficha-tecnica-completa.png']);
  await recorte(page, '.hw-tabs', ['Galeria de Produtos', 'abas-da-ficha-tecnica.png']);
  try {
    const abas = page.locator('.hw-tabs__tab'); const n = await abas.count();
    for (let i = 1; i < n; i++) { await abas.nth(i).click(); await page.waitForTimeout(400); await recorte(page, '.hw-tabs', ['Galeria de Produtos', `abas-da-ficha-tecnica-aba-${i + 1}.png`]); }
    await abas.nth(0).click();
  } catch (e) { erros.push('abas ' + e.message); }
  await recorte(page, '.pd-related', ['Galeria de Produtos', 'produtos-relacionados.png']);
  await recorte(page, '.hw-link--back', ['Botões', 'link-voltar.png'], 10);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
  await page.click('.pd-gallery__main'); await page.waitForTimeout(900);
  await page.screenshot({ path: destino(C, 'Galeria de Produtos', 'lightbox-ampliacao-1440.png') }); feitos.push('Galeria de Produtos/lightbox-ampliacao-1440.png');
  await page.keyboard.press('Escape');
  await ctx.close();
}

/* ---------------- Carrinho, checkout, confirmação ---------------- */
{
  const ctx = await contexto(browser, { w: 1440, h: 900, dpr: 2, carrinho: ITENS, reduzido: true });
  const page = await ctx.newPage();
  await abrir(page, 'carrinho.html');
  await page.screenshot({ path: destino(C, 'Carrinho', 'carrinho-pagina-viewport-1440.png') }); feitos.push('Carrinho/carrinho-pagina-viewport-1440.png');
  await recorte(page, '.cart-item', ['Carrinho', 'carrinho-item.png'], 6);
  rects.cartItem = await retangulos(page, '.cart-item', { foto: '.cart-item__media', nome: '.cart-item__name', config: '.cart-item__config', unit: '.cart-item__unit', ctrl: '.cart-item__controls', qty: '.cart-item .hw-qty', sub: '.cart-item__sub', rem: '.cart-item .hw-remove', obs: '.cart-item__obs' });
  await recorte(page, '.summary', ['Carrinho', 'resumo-do-pedido.png'], 6);
  rects.resumo = await retangulos(page, '.summary', { kicker: '.summary__kicker', big: '.summary__big', linhas: '.summary__lines', total: '.summary__total', btn: '.summary .hw-btn--primary', link: '.summary .hw-link', nota: '.summary .hw-price-note' });
  await recorte(page, '.hw-page-head', ['Carrinho', 'cabecalho-com-etapas.png']);
  await recorte(page, '.steps', ['Carrinho', 'indicador-de-etapas-carrinho.png'], 8);
  await page.click('.cart-item__obs summary').catch(() => {}); await page.waitForTimeout(300);
  await recorte(page, '.cart-item', ['Carrinho', 'carrinho-item-observacao-aberta.png'], 6);
  await recorte(page, '.summary .hw-btn--primary', ['Botões', 'botao-finalizar-compra-painel-claro.png'], 10);
  
  // Checkout
  await abrir(page, 'finalizar-cotacao.html');
  await page.screenshot({ path: destino(C, 'Checkout', 'checkout-viewport-1440.png') }); feitos.push('Checkout/checkout-viewport-1440.png');
  await recorte(page, '.checkout__layout > *:first-child', ['Checkout', 'formulario-completo.png']);
  await recorte(page, '.pay', ['Checkout', 'forma-de-pagamento-sem-selecao.png'], 6);
  await recorte(page, '.summary', ['Checkout', 'resumo-checkout.png'], 6);
  await page.focus('[name="email"]'); await page.keyboard.type('compras@exemplo');
  await recorte(page, '[data-campo="email"]', ['Formulários', 'campo-em-foco-digitando.png'], 8);
  await page.fill('[name="email"]', '');
  await page.click('[data-enviar]'); await page.waitForTimeout(800);
  await page.screenshot({ path: destino(C, 'Checkout', 'checkout-erros-de-validacao-viewport.png') }); feitos.push('Checkout/checkout-erros-de-validacao-viewport.png');
  await recorte(page, '.form-errors', ['Checkout', 'resumo-de-erros.png'], 6);
  await recorte(page, '[data-campo="nome"]', ['Formulários', 'campo-com-erro.png'], 8);
  await recorte(page, '[data-campo="estado"]', ['Formulários', 'seletor-com-erro.png'], 8);
  await recorte(page, '[data-campo="pagamento"]', ['Formulários', 'pagamento-com-erro.png'], 8);
  await page.fill('[name="nome"]', 'Comprador Demonstração'); await page.locator('[name="nome"]').blur(); await page.waitForTimeout(300);
  await recorte(page, '[data-campo="nome"]', ['Formulários', 'campo-preenchido-valido.png'], 8);
  await page.fill('[name="cnpj"]', '11222333000181'); await page.locator('[name="cnpj"]').blur(); await page.waitForTimeout(200);
  await recorte(page, '[data-campo="cnpj"]', ['Formulários', 'campo-cnpj-com-mascara.png'], 8);
  await page.check('[name="pagamento"][value="boleto"]', { force: true }); await page.waitForTimeout(300);
  await recorte(page, '.pay', ['Checkout', 'forma-de-pagamento-boleto-selecionado.png'], 6);
  await recorte(page, '[data-campo="observacoes"]', ['Formulários', 'area-de-texto.png'], 8);
  await recorte(page, '.form-section', ['Formulários', 'secao-de-formulario-identificacao.png'], 6);
  await ctx.close();
}
{
  const conf = JSON.parse((await import('node:fs')).readFileSync(`${DADOS}/confirmacao-exemplo.json`, 'utf8')).confirmacao;
  const ctx = await contexto(browser, { w: 1440, h: 900, dpr: 2, reduzido: true, confirmacao: conf });
  const page = await ctx.newPage();
  await abrir(page, 'confirmacao.html');
  await recorte(page, '.confirm', ['Checkout', 'confirmacao-demonstrativa.png']);
  await ctx.close();
  const c2 = await contexto(browser, { w: 1440, h: 900, dpr: 2, reduzido: true });
  const p2 = await c2.newPage();
  await abrir(p2, 'carrinho.html');
  await recorte(p2, 'main', ['Carrinho', 'carrinho-vazio.png']);
  await abrir(p2, 'produto.html?id=inexistente');
  await p2.screenshot({ path: destino('06 - Experiência do Usuário', 'Estados das Interfaces', 'produto-inexistente-1440.png') });
  await abrir(p2, 'confirmacao.html');
  await p2.screenshot({ path: destino('06 - Experiência do Usuário', 'Estados das Interfaces', 'confirmacao-sem-pedido-1440.png') });
  await c2.close();
}

/* ---------------- Mobile 375, 2x ---------------- */
{
  const ctx = await contexto(browser, { w: 375, h: 812, dpr: 2, carrinho: [ITENS[0]] });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await recorte(page, '.hw-header', ['Header', 'header-mobile-375.png']);
  await recorte(page, '.pr-hero', ['Hero', 'hero-mobile-375.png']);
  await page.click('.hw-menu'); await page.waitForTimeout(500);
  await page.screenshot({ path: destino(C, 'Header', 'menu-mobile-aberto-375.png') }); feitos.push('Header/menu-mobile-aberto-375.png');
  await page.click('.hw-menu'); await page.waitForTimeout(400);
  await recorte(page, '.cat-nav', ['Escolha de Nichos', 'secao-nichos-mobile-375.png']);
  await page.evaluate(() => document.querySelector('#catalogo').scrollIntoView()); await page.waitForTimeout(300);
  await recorte(page, '.mk-bar', ['Busca e Filtros', 'barra-de-ferramentas-mobile-375.png']);
  await recorte(page, '.p-card:nth-child(1)', ['Cards de Produtos', 'card-mobile-horizontal-375.png'], 10);
  await recorte(page, '.p-card:nth-child(2)', ['Cards de Produtos', 'card-mobile-horizontal-375-b.png'], 10);
  await page.click('[data-abrir-filtros]'); await page.waitForTimeout(700);
  await page.screenshot({ path: destino(C, 'Busca e Filtros', 'painel-de-filtros-mobile-375.png') }); feitos.push('Busca e Filtros/painel-de-filtros-mobile-375.png');
  await page.keyboard.press('Escape'); await page.waitForTimeout(500);
  await recorte(page, '.hw-footer', ['Footer', 'footer-mobile-375.png']);
  await page.click('.hw-cart-btn'); await page.waitForTimeout(900);
  await page.screenshot({ path: destino(C, 'Carrinho', 'mini-carrinho-mobile-375.png') }); feitos.push('Carrinho/mini-carrinho-mobile-375.png');
  await page.keyboard.press('Escape'); await page.waitForTimeout(400);
  await abrir(page, `produto.html?id=${REG}`);
  await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(300);
  await page.screenshot({ path: destino(C, 'Galeria de Produtos', 'produto-mobile-375-primeira-dobra.png') }); feitos.push('Galeria de Produtos/produto-mobile-375-primeira-dobra.png');
  await page.evaluate(() => window.scrollTo(0, 1500)); await page.waitForTimeout(900);
  await page.screenshot({ path: destino(C, 'Galeria de Produtos', 'produto-mobile-375-barra-de-compra-fixa.png') }); feitos.push('Galeria de Produtos/produto-mobile-375-barra-de-compra-fixa.png');
  await abrir(page, 'carrinho.html');
  await page.screenshot({ path: destino(C, 'Carrinho', 'carrinho-mobile-375.png') }); feitos.push('Carrinho/carrinho-mobile-375.png');
  await abrir(page, 'finalizar-cotacao.html');
  await page.screenshot({ path: destino(C, 'Checkout', 'checkout-mobile-375.png') }); feitos.push('Checkout/checkout-mobile-375.png');
  await ctx.close();
}

/* ---------------- Estilos computados (1440 e 375) ---------------- */
const SELETORES = {
  'body': 'body', 'header': '.hw-header', 'header-inner': '.hw-header__inner', 'nav-link': '.hw-nav > a', 'nav-link-ativo': '.hw-nav > a.is-active', 'nav-contato': '.hw-nav .hw-nav-contact',
  'botao-carrinho-header': '.hw-cart-btn', 'contador-header': '.hw-cart-count', 'container': '.hw-container', 'eyebrow': '.hw-eyebrow', 'label': '.hw-label',
  'hero': '.pr-hero', 'hero-inner': '.pr-hero__inner', 'hero-h1': '.pr-hero h1', 'hero-copy': '.pr-hero__copy', 'hero-foot': '.pr-hero__foot',
  'nichos-secao': '.cat-nav', 'nichos-h2': '.cat-nav h2', 'nichos-grade': '.cat-nav__grid', 'nicho-card': '.cat-card', 'nicho-card-lg': '.cat-card--lg', 'nicho-numero': '.cat-card__n',
  'nicho-titulo': '.cat-card__title', 'nicho-titulo-lg': '.cat-card--lg .cat-card__title', 'nicho-contagem': '.cat-card__count', 'nicho-imagem': '.cat-card img', 'nicho-imagem-lg': '.cat-card--lg img', 'botao-todos': '.cat-nav__all button', 'botao-todos-contador': '.cat-nav__all button small',
  'catalogo': '.catalogo', 'catalogo-h2': '.catalogo__head h2', 'aviso-precos': '.hw-price-note', 'contagem': '.catalogo__count', 'barra': '.mk-bar', 'barra-principal': '.mk-bar__main', 'busca-input': '.search .hw-input',
  'botao-filtros': '.mk-btn', 'ordenar-rotulo': '.mk-sort label', 'ordenar-select': '.mk-sort .hw-select', 'botao-carrinho-barra': '.mk-cart', 'aba-categoria': '.f-cat', 'barra-sub': '.mk-bar__sub',
  'grade': '.p-grid', 'card': '.p-card', 'card-midia': '.p-card__media', 'card-imagem': '.p-card__media img', 'card-corpo': '.p-card__body', 'card-meta': '.p-card__meta', 'card-categoria': '.p-card__cat', 'card-codigo': '.p-card .hw-tag--code',
  'card-nome': '.p-card__name', 'card-specs': '.p-card__specs', 'card-spec-linha': '.p-card__specs > div', 'card-spec-rotulo': '.p-card__specs dt', 'card-spec-valor': '.p-card__specs dd', 'card-compra': '.p-card__buy',
  'card-preco': '.p-card__price', 'card-preco-moeda': '.p-card__price span', 'card-botao': '.p-card__add', 'card-ver-detalhes': '.p-card__more', 'botao-outline': '[data-carregar-mais]',
  'faixa-cta': '.cta-band', 'faixa-cta-h2': '.cta-band h2', 'botao-claro': '.cta-band .hw-btn--light', 'footer': '.hw-footer', 'footer-grade': '.hw-footer__grid', 'footer-link': '.hw-footer__links > a', 'footer-titulo': '.hw-footer__links h2', 'whatsapp': '.hw-whatsapp',
};
const PROPS = ['font-family', 'font-size', 'font-weight', 'line-height', 'letter-spacing', 'text-transform', 'color', 'background-color', 'background-image', 'width', 'height', 'min-height', 'padding', 'margin', 'gap', 'border', 'border-radius', 'box-shadow', 'grid-template-columns', 'grid-auto-rows', 'max-width', 'aspect-ratio', 'object-fit', 'position', 'top', 'z-index', 'transition'];
for (const w of [1440, 1024, 768, 375]) {
  const ctx = await contexto(browser, { w, h: 900, reduzido: true });
  const page = await ctx.newPage();
  await abrir(page, 'index.html');
  const est = await page.evaluate(([S, P]) => {
    const o = {};
    for (const [k, s] of Object.entries(S)) {
      const e = document.querySelector(s); if (!e) continue;
      const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
      o[k] = { seletor: s, caixa: { w: +r.width.toFixed(1), h: +r.height.toFixed(1) } };
      for (const p of P) o[k][p] = cs.getPropertyValue(p);
    }
    return o;
  }, [SELETORES, PROPS]);
  salvarJSON(`${DADOS}/estilos-computados-${w}.json`, est);
  await ctx.close();
}

salvarJSON(`${DADOS}/retangulos.json`, rects);
salvarJSON(`${DADOS}/componentes-capturados.json`, { feitos, erros });
await browser.close();
console.log('feitos', feitos.length, 'erros', erros.length); console.log(erros.join('\n'));
