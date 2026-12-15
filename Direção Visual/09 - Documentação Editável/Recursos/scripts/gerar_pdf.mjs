// Converte o manual (ou o checklist) HTML em PDF A4 horizontal com Chromium (Playwright).
// Uso, com o projeto servido em http://localhost:8765 (python3 -m http.server 8765 na raiz):
//   node gerar_pdf.mjs <url-do-html> <arquivo-pdf-de-saída>
// Exemplo:
//   node gerar_pdf.mjs "http://localhost:8765/Dire%C3%A7%C3%A3o%20Visual/09%20-%20Documenta%C3%A7%C3%A3o%20Edit%C3%A1vel/HTML/manual.html" "../../../00 - Manual de Direção Visual.pdf"
// Servir por HTTP (e não por file://) garante que as fontes locais carreguem.
import { chromium } from 'playwright';

const [, , origem, destino] = process.argv;
if (!origem || !destino) { console.error('uso: node gerar_pdf.mjs <url> <saida.pdf>'); process.exit(1); }
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1123, height: 794 } });
await page.goto(origem, { waitUntil: 'networkidle' });
await page.evaluate(async () => {
  await document.fonts.ready;
  await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
});
const quebradas = await page.evaluate(() => [...document.images].filter((i) => !i.naturalWidth).map((i) => i.getAttribute('src')));
if (quebradas.length) console.warn('imagens quebradas:', quebradas);
await page.emulateMedia({ media: 'print' });
await page.pdf({ path: destino, width: '297mm', height: '210mm', printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
await browser.close();
console.log('PDF gerado:', destino, quebradas.length ? `(${quebradas.length} imagens quebradas)` : '');
