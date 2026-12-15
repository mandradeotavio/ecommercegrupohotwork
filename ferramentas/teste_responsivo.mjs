import { chromium } from 'playwright';
const OUT = process.argv[2]; const B = 'http://127.0.0.1:8765/';
const larguras = [1920, 1440, 1280, 1024, 768, 430, 375];
const PID = 'suprimentos-gerais-010-papel-grafico-sanfonado-e-fita-de-impressao-6-cores';
const carrinho = JSON.stringify({ v: 1, itens: [
  { id: 'eletrica-010-disjuntor-caixa-moldada-tripolar-weg-125a-modelo-dwp250l-125', opcoes: { 'Corrente nominal (In)': '150A' }, qtd: 3, obs: '' },
  { id: 'suprimentos-gerais-006-conector-de-engate-rapido-60a-pino-teflon-conector-macho-fem', opcoes: {}, qtd: 20, obs: 'Bitola 7/8".' },
  { id: 'instrumentacao-controle-001-controlador-de-processos-pid-contemp-c514-c504-ctm45', opcoes: {}, qtd: 2, obs: '' }] });
const paginas = [['index', 'index.html'], ['produto', 'produto.html?id=' + PID], ['carrinho', 'carrinho.html'], ['finalizar', 'finalizar-cotacao.html'], ['confirmacao', 'confirmacao.html']];
const b = await chromium.launch(); let problemas = 0;
for (const w of larguras) {
  const ctx = await b.newContext({ viewport: { width: w, height: w < 700 ? 800 : 900 }, isMobile: w < 700, hasTouch: w < 700 });
  await ctx.addInitScript(([c]) => { localStorage.setItem('hotwork.cotacao.v1', c); sessionStorage.setItem('hotwork.cotacao.confirmacao', JSON.stringify({ protocolo: 'DEMO-A1B2C3', data: new Date().toISOString(), itens: JSON.parse(c).itens })); }, [carrinho]);
  const p = await ctx.newPage(); const erros = []; p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); }); p.on('pageerror', e => erros.push(e.message));
  for (const [nome, url] of paginas) {
    await p.goto(B + url, { waitUntil: 'networkidle' }); await p.waitForTimeout(300);
    const H = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < H; y += 600) { await p.evaluate(y => window.scrollTo(0, y), y); await p.waitForTimeout(40); }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(250);
    const r = await p.evaluate(() => {
      const cw = document.documentElement.clientWidth; const fora = [];
      document.querySelectorAll('body *').forEach(e => { const s = getComputedStyle(e); if (s.position === 'fixed' || s.visibility === 'hidden' || s.display === 'none') return; if (e.closest('.hw-drawer,.filters,.hw-overlay,.hw-tabs__list,.cat-tabs,.cat-card,.hw-sr-only,.hw-skip')) return; const b = e.getBoundingClientRect(); if (b.width && (b.right > cw + 1 || b.left < -1)) fora.push(e.tagName + '.' + String(e.className).slice(0, 40) + ' ' + Math.round(b.left) + '→' + Math.round(b.right)); });
      const cortados = [...document.querySelectorAll('h1,h2,.hw-btn,.hw-tabs__tab')].filter(e => e.offsetParent && !e.closest('.hw-tabs__list,.hw-sr-only') && !e.classList.contains('hw-sr-only') && e.scrollWidth > e.clientWidth + 1).map(e => e.textContent.trim().slice(0, 30));
      const pequenos = [...document.querySelectorAll('main button, main a.hw-btn, main select, main input:not([type=checkbox]):not([type=radio])')].filter(e => e.offsetParent && !e.closest('.filters')).filter(e => { const b = e.getBoundingClientRect(); return b.height < 40 && b.width > 0; }).map(e => (e.className || e.tagName).toString().slice(0, 30) + ' ' + Math.round(e.getBoundingClientRect().height));
      return { sw: document.documentElement.scrollWidth, cw, fora: fora.slice(0, 5), cortados, pequenos: [...new Set(pequenos)].slice(0, 6), cols: (() => { const g = document.querySelector('.catalogo .p-grid'); return g ? getComputedStyle(g).gridTemplateColumns.split(' ').length : null; })() };
    });
    const ruim = r.sw > r.cw || r.fora.length || r.cortados.length || erros.length;
    if (ruim) problemas++;
    console.log(`${ruim ? 'ALERTA' : 'ok    '} ${w}px ${nome.padEnd(11)} scrollW=${r.sw}/${r.cw}${r.cols ? ' colunas=' + r.cols : ''}${r.fora.length ? ' FORA:' + r.fora.join(' ; ') : ''}${r.cortados.length ? ' CORTADOS:' + r.cortados.join(' ; ') : ''}${w < 700 && r.pequenos.length ? ' alvos<40px:' + r.pequenos.join(' ; ') : ''}${erros.length ? ' ERROS:' + erros.join(';') : ''}`);
    erros.length = 0;
    await p.screenshot({ path: `${OUT}/${nome}-${w}.png`, fullPage: true });
  }
  { // menu (≤1100) e painéis de filtros e cotação
    await p.goto(B + 'index.html', { waitUntil: 'networkidle' });
    if (w <= 1100) { await p.click('.hw-menu'); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/menu-${w}.png` }); await p.keyboard.press('Escape'); }
    await p.locator('#catalogo').scrollIntoViewIfNeeded(); await p.click('[data-abrir-filtros]'); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/filtros-${w}.png` });
    await p.locator('#filtros .hw-check').first().click(); await p.waitForTimeout(300); const t = await p.locator('[data-fechar-filtros]').innerText();
    await p.click('[data-fechar-filtros]'); await p.waitForTimeout(700);
    console.log(`       ${w}px filtros em painel: "${t.trim()}" → fechado=${!(await p.getAttribute('#filtros', 'class')).includes('is-open')} cards=${await p.locator('.p-card').count()}`);
    await p.click('[data-abrir-carrinho]'); await p.waitForTimeout(700); await p.screenshot({ path: `${OUT}/mini-${w}.png` });
  }
  await ctx.close();
}
await b.close(); console.log('páginas com alerta:', problemas);
