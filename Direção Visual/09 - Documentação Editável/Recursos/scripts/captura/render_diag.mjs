import fs from "node:fs"; import { navegador, BASE, RAIZ } from "./comum.mjs"; const browser = await navegador();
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
