import { chromium } from 'playwright';
const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1123, height: 794 } });
await p.goto(process.argv[2], { waitUntil: 'networkidle' });
await p.evaluate(async () => { await document.fonts.ready; });
const r = await p.evaluate(() => {
  const out = [];
  document.querySelectorAll('.pg').forEach((pg) => {
    const n = pg.dataset.pagina; const body = pg.querySelector('.pg__body'); if (!body) return;
    const bb = body.getBoundingClientRect();
    body.querySelectorAll('figure, table, .nota, .cartao, .leg, p, .kpi, .sumario').forEach((e) => {
      const r = e.getBoundingClientRect(); if (r.height === 0) return;
      if (r.bottom > bb.bottom + 2 || r.right > bb.right + 2) out.push(`p${n}: ${e.tagName.toLowerCase()}.${(e.className || '').toString().split(' ')[0]} passa ${Math.round(Math.max(r.bottom - bb.bottom, r.right - bb.right))}px`);
    });
    body.querySelectorAll('.fill, .g2, .g3, .g4, .g5, .g6, .row, .col').forEach((e) => {
      if (e.scrollHeight > e.clientHeight + 3 && getComputedStyle(e).overflow === 'visible') out.push(`p${n}: ${e.className} conteúdo ${e.scrollHeight} > ${e.clientHeight}`);
    });
  });
  return out;
});
console.log(r.length ? r.join('\n') : 'nenhum transbordamento'); await b.close();
