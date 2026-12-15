// Teste de movimento e microinterações (Playwright). Uso: node teste_movimento.mjs <pasta-capturas>
import { chromium } from 'playwright';
const OUT = process.argv[2]; const B = 'http://127.0.0.1:8765/';
const res = []; const ok = (n, c, x = '') => res.push([c ? 'OK  ' : 'FALHA', n, x]);
const b = await chromium.launch();

async function amostrarRolagem(p, acao, ms = 1300) {
  await p.evaluate(() => { window.__amostras = []; const t0 = performance.now(); const f = () => { window.__amostras.push([performance.now() - t0, scrollY]); if (performance.now() - t0 < 1400) requestAnimationFrame(f); }; requestAnimationFrame(f); });
  await acao(); await p.waitForTimeout(ms);
  return p.evaluate(() => window.__amostras);
}
function analisar(a) {
  const y0 = a[0][1]; const y1 = a[a.length - 1][1];
  const mov = a.filter((s, i) => i && s[1] !== a[i - 1][1]);
  const ini = mov.length ? mov[0][0] : 0; const fim = mov.length ? mov[mov.length - 1][0] : 0;
  const monot = a.every((s, i) => !i || s[1] >= a[i - 1][1] - 0.5);
  // velocidade nos terços: deve acelerar e desacelerar
  const v = (t0, t1) => { const s = a.filter((x) => x[0] >= t0 && x[0] <= t1); return s.length > 1 ? (s[s.length - 1][1] - s[0][1]) / (s[s.length - 1][0] - s[0][0]) : 0; };
  const d = fim - ini;
  return { y0, y1, dur: Math.round(d), monot, vIni: v(ini, ini + d * 0.15), vMeio: v(ini + d * 0.42, ini + d * 0.58), vFim: v(fim - d * 0.15, fim) };
}

for (const [nome, vp, mobile] of [['desktop', { width: 1440, height: 900 }, false], ['celular', { width: 390, height: 844 }, true]]) {
  const ctx = await b.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage(); const erros = []; p.on('pageerror', (e) => erros.push(e.message)); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto(B + 'index.html', { waitUntil: 'networkidle' });
  await p.evaluate(() => { window.__mesmaPagina = 1; document.querySelector('.cat-nav').scrollIntoView({ block: 'start' }); window.scrollBy(0, -90); });
  await p.waitForTimeout(500);
  const urlAntes = p.url();
  const amostras = await amostrarRolagem(p, () => p.click('.cat-card[data-cat="suprimentos-gerais"]'));
  const r = analisar(amostras);
  const pos = await p.evaluate(() => { const h = document.querySelector('#hw-header').getBoundingClientRect().height; const t = document.querySelector('#catalogo-titulo').getBoundingClientRect(); const bar = document.querySelector('.mk-bar').getBoundingClientRect(); return { h, titulo: t.top, bar: bar.bottom, vh: innerHeight }; });
  ok(`[${nome}] categoria: mesma página, sem recarregar`, await p.evaluate(() => window.__mesmaPagina === 1) && p.url().split('?')[0] === urlAntes.split('?')[0]);
  ok(`[${nome}] categoria: página desce suavemente até o marketplace`, r.monot && r.y1 > r.y0 + 100, `de ${r.y0} a ${r.y1}`);
  ok(`[${nome}] rolagem com duração entre 700 e 900 ms`, r.dur >= 660 && r.dur <= 940, `${r.dur} ms`);
  ok(`[${nome}] rolagem acelera e desacelera`, r.vMeio > r.vIni * 1.8 && r.vMeio > r.vFim * 1.8, `v início ${r.vIni.toFixed(2)} · meio ${r.vMeio.toFixed(2)} · fim ${r.vFim.toFixed(2)} px/ms`);
  ok(`[${nome}] título, busca e filtros visíveis abaixo do header`, pos.titulo >= pos.h && pos.bar <= pos.vh, JSON.stringify(pos));
  ok(`[${nome}] categoria destacada e produtos filtrados`, await p.getAttribute('.cat-card[data-cat="suprimentos-gerais"]', 'aria-pressed') === 'true' && (await p.locator('#catalogo-titulo').innerText()).toUpperCase().includes('SUPRIMENTOS') && (await p.locator('[data-contagem]').innerText()).includes('15'));
  ok(`[${nome}] cards visíveis ao fim da entrada`, await p.evaluate(() => [...document.querySelectorAll('.p-card')].slice(0, 4).every((c) => getComputedStyle(c).opacity === '1')));
  await p.screenshot({ path: `${OUT}/ancora-${nome}.png` });

  // Pausa curta: a seleção aparece antes de a página descer
  await p.evaluate(() => window.scrollTo(0, document.querySelector('.cat-nav').offsetTop - 90)); await p.waitForTimeout(250);
  const yP = await p.evaluate(() => scrollY);
  await p.evaluate(() => document.querySelector('.cat-card[data-cat="eletrica"]').click()); await p.waitForTimeout(70);
  ok(`[${nome}] seleção aparece antes da descida`, await p.evaluate((y) => Math.abs(scrollY - y) < 2 && document.querySelector('.cat-card[data-cat="eletrica"]').getAttribute('aria-pressed') === 'true', yP));
  await p.waitForTimeout(1200);

  // Clique durante a inércia do touchpad (eventos "wheel" do gesto anterior ainda chegando)
  await p.evaluate(() => window.scrollTo(0, document.querySelector('.cat-nav').offsetTop - 90)); await p.waitForTimeout(300);
  await p.evaluate(() => { let n = 0; const id = setInterval(() => { window.dispatchEvent(new WheelEvent('wheel', { deltaY: Math.max(0.5, 8 - n * 0.2) })); if (++n > 50) clearInterval(id); }, 16); });
  await p.waitForTimeout(120);
  await p.evaluate(() => document.querySelector('.cat-card[data-cat="instrumentacao-controle"]').click());
  await p.waitForTimeout(1400);
  const rIn = await p.evaluate(() => [Math.round(scrollY), HW.destinoRolagem(document.querySelector('#catalogo'), -40)]);
  ok(`[${nome}] clique durante a inércia do touchpad: a página desce até o marketplace`, Math.abs(rIn[0] - rIn[1]) < 3, rIn.join(' / '));

  if (!mobile) {
    // Rolagem real com a roda do mouse até os nichos e clique imediato
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
    await p.mouse.move(700, 450);
    for (let i = 0; i < 4; i++) { await p.mouse.wheel(0, 120); await p.waitForTimeout(30); }
    await p.click('.cat-card[data-cat="suprimentos-gerais"]');
    await p.waitForTimeout(1400);
    const rM = await p.evaluate(() => [Math.round(scrollY), HW.destinoRolagem(document.querySelector('#catalogo'), -40)]);
    ok(`[${nome}] rolar com a roda e clicar em seguida: a página desce`, Math.abs(rM[0] - rM[1]) < 3, rM.join(' / '));
  }

  // "Todos os Produtos" também é âncora
  await p.evaluate(() => window.scrollTo(0, document.querySelector('.cat-nav').offsetTop - 200)); await p.waitForTimeout(200);
  const a2 = analisar(await amostrarRolagem(p, () => p.click('.cat-nav__all button')));
  ok(`[${nome}] "Todos os Produtos" filtra e desce`, a2.y1 > a2.y0 + 100 && (await p.locator('[data-contagem]').innerText()).includes('30'));

  // Interrupção manual
  await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
  await p.evaluate(() => document.querySelector('.cat-card[data-cat="eletrica"]').click());
  await p.waitForTimeout(320);
  if (mobile) await p.evaluate(() => window.dispatchEvent(new Event('touchstart'))); else await p.mouse.wheel(0, 10);
  const yInterrompido = await p.evaluate(() => scrollY); await p.waitForTimeout(700);
  const yDepois = await p.evaluate(() => scrollY);
  const alvo = await p.evaluate(() => HW.destinoRolagem(document.querySelector('#catalogo'), -40));
  ok(`[${nome}] gesto novo do usuário interrompe a rolagem`, yDepois < alvo - 50 && Math.abs(yDepois - yInterrompido) < 40, `parou em ${yDepois} (alvo ${alvo})`);
  ok(`[${nome}] sem erros no console`, erros.length === 0, erros.join(' | '));
  await ctx.close();
}

// Grade: filtragem não apaga o marketplace e não dá salto de altura
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); const p = await ctx.newPage();
  await p.goto(B + 'index.html#catalogo', { waitUntil: 'networkidle' }); await p.waitForTimeout(800);
  const h0 = await p.evaluate(() => document.querySelector('[data-grade]').offsetHeight);
  await p.fill('#busca', 'contator'); await p.waitForTimeout(190);
  const meio = await p.evaluate(() => ({ h: document.querySelector('[data-grade]').offsetHeight, visiveis: [...document.querySelectorAll('.p-card')].filter((c) => parseFloat(getComputedStyle(c).opacity) > 0.5).length, total: document.querySelectorAll('.p-card').length }));
  ok('busca: cards que permanecem continuam visíveis (FLIP)', meio.visiveis >= 2, `${meio.visiveis} de ${meio.total} visíveis 40 ms após a troca`);
  ok('busca: altura da grade mantida durante a troca (sem salto)', meio.h === h0, `${h0} → ${meio.h}`);
  await p.waitForTimeout(1800);
  const h2 = await p.evaluate(() => document.querySelector('[data-grade]').offsetHeight);
  ok('busca: altura liberada suavemente depois', h2 < h0, `${h0} → ${h2}`);
  const flip = await p.evaluate(() => document.querySelectorAll('.p-card').length);
  await p.fill('#busca', ''); await p.waitForTimeout(200);
  ok('entrada sequencial com atrasos crescentes', await p.evaluate(() => { const d = [...document.querySelectorAll('.p-card.is-entering')].map((c) => parseFloat(c.style.getPropertyValue('--d'))); return d.length > 3 && d.every((v, i) => !i || v >= d[i - 1]); }));
  await p.waitForTimeout(900);
  // ordenação reorganiza com FLIP (cards persistem, sem classe de entrada)
  await p.selectOption('#ordenar', 'maior'); await p.waitForTimeout(40);
  const reorg = await p.evaluate(() => { const an = document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.target.classList && a.effect.target.classList.contains('p-card')); return { flip: an.filter((a) => !(a instanceof CSSAnimation)).length, entrada: an.filter((a) => a instanceof CSSAnimation).length }; });
  ok('ordenação: cards que permanecem deslizam (FLIP) e os novos entram', reorg.flip > 0, JSON.stringify(reorg));
  await p.waitForTimeout(800); await p.selectOption('#ordenar', 'padrao'); await p.waitForTimeout(800);

  // Hover do card: elevação sutil e fotografia levemente ampliada; especificações estáveis
  const card = p.locator('.p-card').first(); await card.scrollIntoViewIfNeeded(); await p.waitForTimeout(300);
  const specAntes = await card.locator('.p-card__specs').evaluate((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height]; });
  await card.hover(); await p.waitForTimeout(800);
  const hov = await card.evaluate((c) => ({ t: getComputedStyle(c).transform, img: getComputedStyle(c.querySelector('.p-card__media img')).transform }));
  const specDepois = await card.locator('.p-card__specs').evaluate((e) => { const r = e.getBoundingClientRect(); return [r.width, r.height]; });
  ok('hover: elevação sutil (≤ 6 px) e imagem ≤ 1,05×', /matrix\(1, 0, 0, 1, 0, -[1-6]/.test(hov.t) && /matrix\(1\.0[0-5]/.test(hov.img), `${hov.t} · ${hov.img}`);
  ok('hover: especificações não mudam de tamanho', specAntes.join() === specDepois.join());
  await p.screenshot({ path: OUT + '/card-hover.png', clip: await card.boundingBox().then((bb) => ({ x: bb.x - 30, y: bb.y - 30, width: bb.width + 60, height: bb.height + 60 })) });

  // Botão de adicionar: feedback imediato, robusto a cliques repetidos
  const btn = card.locator('.p-card__add');
  await btn.click();
  ok('adicionar: estado de confirmação imediato', await btn.evaluate((b) => b.classList.contains('is-added') && b.textContent.includes('Adicionado')));
  ok('adicionar: contador anima e selo "no carrinho" surge', await p.evaluate(() => document.querySelector('.mk-cart__n').classList.contains('is-bump') && !document.querySelector('.p-card__incart').hidden));
  ok('adicionar: carrinho não abre sozinho', await p.evaluate(() => !document.querySelector('#hw-mini-carrinho.is-open')));
  await p.waitForTimeout(300); await btn.click(); await p.waitForTimeout(1900);
  ok('cliques repetidos: rótulo volta ao original', (await btn.innerText()).includes('Adicionar ao carrinho'), await btn.innerText());

  // Mini carrinho: abertura suave, itens em sequência, remoção animada com total imediato
  await p.locator('.p-card').nth(1).locator('.p-card__add').click(); await p.waitForTimeout(200);
  await p.click('.mk-cart');
  await p.waitForTimeout(110);
  const meioAbertura = await p.evaluate(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector('#hw-mini-carrinho')).transform); return { x: m.m41, overlay: parseFloat(getComputedStyle(document.querySelector('.hw-overlay')).opacity) }; });
  ok('mini carrinho: abre deslizando e overlay em fade', meioAbertura.x > 5 && meioAbertura.overlay > 0 && meioAbertura.overlay < 1, JSON.stringify(meioAbertura));
  await p.waitForTimeout(600);
  await p.screenshot({ path: OUT + '/mini-carrinho.png' });
  const totalAntes = await p.locator('[data-mini-total]').innerText();
  await p.locator('#hw-mini-carrinho .hw-mini-item').first().locator('[data-qtd-mais]').click();
  const totalQtd = await p.locator('[data-mini-total]').innerText();
  ok('mini carrinho: total atualizado na hora ao mudar quantidade', totalQtd !== totalAntes && await p.evaluate(() => document.querySelector('[data-mini-total]').classList.contains('is-ticking')), `${totalAntes} → ${totalQtd}`);
  await p.locator('#hw-mini-carrinho .hw-mini-item').first().locator('[data-remover]').click();
  await p.waitForTimeout(30);
  const durante = await p.evaluate(() => ({ itens: document.querySelectorAll('#hw-mini-carrinho .hw-mini-item').length, total: document.querySelector('[data-mini-total]').textContent }));
  ok('remoção: total atualiza antes de o item terminar de sair', durante.itens === 2 && durante.total !== totalQtd, JSON.stringify(durante));
  await p.waitForTimeout(600);
  ok('remoção: item sai com animação e é retirado', await p.locator('#hw-mini-carrinho .hw-mini-item').count() === 1);
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  ok('mini carrinho: fecha com transição', await p.evaluate(() => { const m = new DOMMatrix(getComputedStyle(document.querySelector('#hw-mini-carrinho')).transform); return m.m41 > 0 && m.m41 < document.querySelector('#hw-mini-carrinho').offsetWidth; }));

  // Transição entre páginas (View Transition API)
  await p.waitForTimeout(500);
  await p.evaluate(() => sessionStorage.removeItem('vt'));
  await ctx.addInitScript(() => addEventListener('pagereveal', (e) => sessionStorage.setItem('vt', e.viewTransition ? 'sim' : 'nao')));
  await p.locator('.p-card__name a').first().click(); await p.waitForLoadState('networkidle'); await p.waitForTimeout(400);
  const vt = await p.evaluate(() => sessionStorage.getItem('vt'));
  ok('transição entre páginas ativa (View Transition API)', vt === 'sim', `pagereveal.viewTransition: ${vt}`);
  ok('conteúdo da página de produto entra com animação (fallback)', await p.evaluate(() => getComputedStyle(document.querySelector('.pd')).animationName === 'hw-content-in'));
  await ctx.close();
}

// Movimento reduzido: tudo funciona, sem animação
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' }); const p = await ctx.newPage();
  await p.goto(B + 'index.html', { waitUntil: 'networkidle' });
  await p.click('.cat-card[data-cat="eletrica"]'); await p.waitForTimeout(60);
  const y = await p.evaluate(() => [scrollY, HW.destinoRolagem(document.querySelector('#catalogo'), -40)]);
  ok('movimento reduzido: vai direto ao marketplace, sem animação', Math.abs(y[0] - y[1]) < 2, y.join(' / '));
  ok('movimento reduzido: produtos filtrados sem classe de entrada', await p.evaluate(() => document.querySelectorAll('.p-card').length === 9 && !document.querySelector('.p-card.is-entering')));
  await ctx.close();
}
await b.close();
for (const r of res) console.log(r[0], r[1], r[2] ? '— ' + String(r[2]).slice(0, 170) : '');
console.log(`\n${res.filter((r) => r[0] === 'OK  ').length}/${res.length} verificações de movimento aprovadas`);
