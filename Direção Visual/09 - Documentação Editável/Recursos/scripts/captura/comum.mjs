// Utilidades compartilhadas pelos roteiros de captura da Direção Visual
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const BASE = 'http://localhost:8765/';
export const RAIZ = process.env.DV || fileURLToPath(new URL('../../../../', import.meta.url)).replace(/\/$/, ''); // pasta Direção Visual
export const catalogo = JSON.parse(fs.readFileSync(new URL('../../../../../assets/data/produtos.json', import.meta.url), 'utf8'));
export const porCodigo = (cat, cod) => catalogo.produtos.find((p) => p.categoria.slug === cat && p.codigo === cod);

export const LARGURAS = [
  { w: 1920, h: 1080, pasta: 'Desktop' }, { w: 1440, h: 900, pasta: 'Desktop' }, { w: 1280, h: 800, pasta: 'Desktop' },
  { w: 1024, h: 768, pasta: 'Tablet' }, { w: 768, h: 1024, pasta: 'Tablet' },
  { w: 430, h: 932, pasta: 'Mobile' }, { w: 375, h: 812, pasta: 'Mobile' },
];
export const movel = (w) => w <= 600;

// Carrinho de exemplo (apenas ids de produto e quantidades; nenhum dado pessoal)
export const ITENS = [
  { id: porCodigo('eletrica', '008').id, opcoes: {}, qtd: 2, obs: '' },
  { id: porCodigo('instrumentacao-controle', '001').id, opcoes: {}, qtd: 1, obs: '' },
  { id: porCodigo('suprimentos-gerais', '020').id, opcoes: {}, qtd: 3, obs: '' },
];

export function destino(...partes) {
  const f = path.join(RAIZ, ...partes);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  return f;
}

export async function navegador() { return chromium.launch(); }

export async function contexto(browser, { w = 1440, h = 900, dpr = 1, reduzido = false, carrinho = null, video = null, confirmacao = null, ocultarFlutuante = false } = {}) {
  const ctx = await browser.newContext({
    viewport: { width: w, height: h }, deviceScaleFactor: dpr, isMobile: movel(w), hasTouch: movel(w),
    reducedMotion: reduzido ? 'reduce' : 'no-preference', locale: 'pt-BR',
    ...(video ? { recordVideo: { dir: video, size: { width: w, height: h } } } : {}),
  });
  await ctx.addInitScript(([itens, conf]) => {
    try {
      if (!sessionStorage.getItem('__dv_init')) {
        sessionStorage.setItem('__dv_init', '1');
        localStorage.removeItem('hotwork.catalogo.prefs.v1');
        if (itens) localStorage.setItem('hotwork.cotacao.v1', JSON.stringify({ v: 1, itens }));
        else localStorage.removeItem('hotwork.cotacao.v1');
        if (conf) sessionStorage.setItem('hotwork.cotacao.confirmacao', conf);
      }
    } catch (e) { /* sem acesso */ }
  }, [carrinho, confirmacao]);
  if (ocultarFlutuante) await ctx.addInitScript(() => { document.addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = '.hw-whatsapp{visibility:hidden!important}'; document.head.appendChild(s); }); });
  return ctx;
}

// Espera fontes, imagens (inclusive as de carregamento tardio) e revelações
export async function pronto(page, { rolar = true } = {}) {
  await page.waitForLoadState('networkidle');
  await page.evaluate(() => document.fonts.ready);
  if (rolar) {
    await page.evaluate(async () => {
      const passo = innerHeight * 0.8;
      for (let y = 0; y < document.documentElement.scrollHeight; y += passo) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
      window.scrollTo(0, 0);
    });
  }
  await page.evaluate(async () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
    document.querySelectorAll('.hw-reveal').forEach((e) => e.classList.add('is-visible'));
  });
  await page.waitForTimeout(500);
}

export async function abrir(page, url, opts) {
  await page.goto(BASE + url, { waitUntil: 'domcontentloaded' });
  await pronto(page, opts);
}

// Força pseudo-classes (hover, active, focus-visible) pelo protocolo do DevTools
export async function forcar(page, seletor, estados) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
  const { root } = await cdp.send('DOM.getDocument', { depth: -1 });
  const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: seletor });
  await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: estados });
  return async () => { await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] }); await cdp.detach(); };
}

// Retângulos de elementos relativos a um contêiner (para anotações no manual)
export async function retangulos(page, contSel, mapa) {
  return page.evaluate(([c, m]) => {
    const base = document.querySelector(c).getBoundingClientRect();
    const out = { _w: base.width, _h: base.height };
    for (const [k, s] of Object.entries(m)) {
      const e = document.querySelector(s); if (!e) continue;
      const r = e.getBoundingClientRect();
      out[k] = { x: +(r.left - base.left).toFixed(1), y: +(r.top - base.top).toFixed(1), w: +r.width.toFixed(1), h: +r.height.toFixed(1) };
    }
    return out;
  }, [contSel, mapa]);
}

export const salvarJSON = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(d, null, 2)); };
