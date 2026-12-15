// Identidade visual: amostras de cor (PNG+SVG), pranchas, gradientes, texturas, ícones, tipografia, elementos decorativos
import fs from 'node:fs';
import { navegador, BASE, RAIZ, salvarJSON } from './comum.mjs';

const P = JSON.parse(fs.readFileSync(`${RAIZ}/09 - Documentação Editável/Recursos/dados/paleta.json`, 'utf8'));
const ID = `${RAIZ}/01 - Identidade Visual`;
const EG = `${RAIZ}/03 - Elementos Gráficos`;
const mk = (d) => { fs.mkdirSync(d, { recursive: true }); return d; };
const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const rgb = (h) => { const x = h.replace('#', ''); return [0, 2, 4].map((i) => parseInt(x.slice(i, i + 2), 16)); };
const lum = (h) => { const [r, g, b] = rgb(h).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const CSSBASE = `<base href="${BASE}"><link rel="stylesheet" href="assets/css/tokens.css"><link rel="stylesheet" href="assets/css/global.css"><link rel="stylesheet" href="assets/css/componentes.css"><link rel="stylesheet" href="assets/css/ecommerce.css">`;
const ESTILO = `<style>body{margin:0;background:#fff;font-family:Manrope,Arial,sans-serif;color:#17252d}*{box-sizing:border-box}.m{font-family:"DM Mono",monospace}</style>`;

const browser = await navegador();
const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 2 });
await page.goto(BASE + 'index.html', { waitUntil: 'networkidle' }); // mesma origem: as fontes carregam sem bloqueio de CORS
async function render(html, arq, { w = 1200, sel = '#r', transparente = false } = {}) {
  await page.setViewportSize({ width: w, height: 800 });
  await page.setContent(`<!doctype html><html><head><meta charset="utf-8">${CSSBASE}${ESTILO}</head><body>${html}</body></html>`, { waitUntil: 'networkidle' });
  await page.evaluate(async () => { await Promise.all(['400 16px Manrope', '600 16px Manrope', '700 16px Manrope', '800 16px Manrope', '400 16px "DM Mono"'].map((f) => document.fonts.load(f).catch(() => null))); await document.fonts.ready; await new Promise((r) => setTimeout(r, 120)); });
  if (transparente) await page.evaluate(() => { document.documentElement.style.background = 'transparent'; document.body.style.background = 'transparent'; });
  await page.locator(sel).screenshot({ path: arq, omitBackground: transparente });
}

/* ---------------- Paleta: amostras individuais ---------------- */
const PC = mk(`${ID}/Paleta de Cores/Amostras`);
let n = 0;
for (const [grupo, nome, hex, varn, funcao, aplic] of P.cores) {
  n += 1;
  const base = `${String(n).padStart(2, '0')}-${slug(grupo)}-${slug(nome)}`;
  const [r, g, b] = rgb(hex); const claro = lum(hex) > 0.5;
  const borda = hex.toLowerCase() === '#ffffff' || lum(hex) > 0.85 ? 'outline:1px solid #d5dbdd;outline-offset:-1px;' : '';
  await render(`<div id="r" style="width:560px;background:#fff;border:1px solid #e3e7e8">
    <div style="height:250px;background:${hex};${borda}position:relative"><span class="m" style="position:absolute;left:24px;bottom:18px;font-size:13px;letter-spacing:.06em;color:${claro ? '#0b1014' : '#fff'}">${grupo.toUpperCase()}</span></div>
    <div style="padding:22px 24px 24px"><div style="font-weight:700;font-size:22px;letter-spacing:-.01em">${nome}</div>
    <div class="m" style="margin-top:12px;display:grid;grid-template-columns:70px 1fr;row-gap:6px;font-size:13px"><span style="color:#52646b">HEX</span><span>${hex.toUpperCase()}</span><span style="color:#52646b">RGB</span><span>${r}, ${g}, ${b}</span><span style="color:#52646b">CSS</span><span>${varn}</span></div>
    <p style="margin:14px 0 0;font-size:13px;line-height:1.55;color:#52646b">${funcao}</p></div></div>`, `${PC}/${base}.png`);
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  fs.writeFileSync(`${PC}/${base}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="560" height="420" viewBox="0 0 560 420">
  <rect width="560" height="420" fill="#ffffff" stroke="#e3e7e8"/>
  <rect width="560" height="250" fill="${hex}"${borda ? ' stroke="#d5dbdd"' : ''}/>
  <text x="24" y="232" font-family="DM Mono, monospace" font-size="13" letter-spacing=".8" fill="${claro ? '#0b1014' : '#ffffff'}">${esc(grupo.toUpperCase())}</text>
  <text x="24" y="290" font-family="Manrope, Arial, sans-serif" font-weight="700" font-size="22" fill="#17252d">${esc(nome)}</text>
  <text x="24" y="320" font-family="DM Mono, monospace" font-size="13" fill="#17252d"><tspan fill="#52646b">HEX</tspan>  ${hex.toUpperCase()}   <tspan fill="#52646b">RGB</tspan>  ${r}, ${g}, ${b}</text>
  <text x="24" y="344" font-family="DM Mono, monospace" font-size="13" fill="#17252d"><tspan fill="#52646b">CSS</tspan>  ${esc(varn)}</text>
  <text x="24" y="374" font-family="Manrope, Arial, sans-serif" font-size="12" fill="#52646b">${esc(funcao.length > 78 ? funcao.slice(0, 76) + '…' : funcao)}</text>
</svg>`);
}

/* ---------------- Pranchas ---------------- */
const chip = (hex, nome, varn) => `<div style="background:#fff;border:1px solid #e3e7e8"><div style="height:110px;background:${hex};${lum(hex) > 0.85 ? 'box-shadow:inset 0 0 0 1px #d5dbdd' : ''}"></div><div style="padding:10px 12px 12px"><div style="font-weight:700;font-size:13px">${nome}</div><div class="m" style="font-size:11px;margin-top:4px">${hex.toUpperCase()}</div><div class="m" style="font-size:10px;color:#52646b;margin-top:2px">${varn}</div></div></div>`;
await render(`<div id="r" style="width:1600px;padding:48px;background:#f2f4f4"><div class="m" style="font-size:12px;letter-spacing:.13em;color:#bf3131">GRUPO HOTWORK BRASIL · E-COMMERCE INDUSTRIAL</div><h1 style="margin:10px 0 30px;font-size:44px;letter-spacing:-.02em">Paleta completa</h1>
  <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:12px">${P.cores.map(([, nome, hex, varn]) => chip(hex, nome, varn)).join('')}</div></div>`, `${ID}/Paleta de Cores/prancha-paleta-completa.png`, { w: 1600 });
const grupos = [...new Set(P.cores.map((c) => c[0]))];
const transp = (v, nome, varn, f) => `<div style="display:grid;grid-template-columns:150px 1fr;gap:16px;align-items:center;padding:10px 0;border-bottom:1px solid #dfe4e5"><div style="display:grid;grid-template-columns:1fr 1fr;height:56px"><div style="background:#0b1014;display:grid;place-items:center"><div style="width:48px;height:30px;${v.startsWith('opacity') ? 'background:#c73636;' + v.replace(':', ':') : 'background:' + v}"></div></div><div style="background:#f2f4f4;display:grid;place-items:center"><div style="width:48px;height:30px;${v.startsWith('opacity') ? 'background:#c73636;' + v : 'background:' + v}"></div></div></div><div><b style="font-size:13px">${nome}</b> <span class="m" style="font-size:11px;color:#52646b">${v} · ${varn}</span><div style="font-size:12px;color:#52646b;margin-top:2px">${f}</div></div></div>`;
await render(`<div id="r" style="width:1600px;padding:48px;background:#fff"><div class="m" style="font-size:12px;letter-spacing:.13em;color:#bf3131">GRUPO HOTWORK BRASIL · E-COMMERCE INDUSTRIAL</div><h1 style="margin:10px 0 30px;font-size:44px;letter-spacing:-.02em">Paleta por finalidade</h1>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:28px 48px">${grupos.map((g) => `<section><h2 class="m" style="font-size:13px;letter-spacing:.1em;text-transform:uppercase;font-weight:400;border-top:2px solid #0b1014;padding-top:10px;margin:0 0 12px">${g}</h2>
  ${P.cores.filter((c) => c[0] === g).map(([, nome, hex, varn, fn, ap]) => `<div style="display:grid;grid-template-columns:72px 1fr;gap:14px;align-items:center;margin-bottom:10px"><div style="height:52px;background:${hex};${lum(hex) > 0.85 ? 'box-shadow:inset 0 0 0 1px #d5dbdd' : ''}"></div><div><b style="font-size:14px">${nome}</b> <span class="m" style="font-size:11px">${hex.toUpperCase()} · ${varn}</span><div style="font-size:12px;line-height:1.45;color:#52646b">${ap}</div></div></div>`).join('')}</section>`).join('')}</div>
  <h2 class="m" style="font-size:13px;letter-spacing:.1em;text-transform:uppercase;font-weight:400;border-top:2px solid #0b1014;padding-top:10px;margin:36px 0 6px">Transparências, bordas, overlays e desabilitados (sobre escuro | sobre claro)</h2>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 48px">${P.transparencias.map(([, nome, v, varn, f]) => transp(v, nome, varn, f)).join('')}</div></div>`, `${ID}/Paleta de Cores/prancha-paleta-por-finalidade.png`, { w: 1600 });

// Aplicação: combinações de fundo × texto × ação
const combo = (bg, fg, sub, acao, rot) => `<div style="background:${bg};padding:22px;min-height:150px"><div class="m" style="font-size:10px;letter-spacing:.1em;color:${sub}">${rot}</div><div style="margin-top:10px;font-weight:700;font-size:18px;color:${fg}">Contator Tripolar 65A</div><div style="margin-top:6px;font-size:12px;color:${sub}">Texto secundário</div><div style="margin-top:14px;display:flex;gap:8px;align-items:center"><span style="background:${acao};color:#fff;font-size:12px;font-weight:700;padding:9px 12px">Adicionar ao carrinho</span><span style="color:${fg};font-weight:700;font-size:18px"><small style="color:#e04442;font-size:11px">R$</small> 742,00</span></div></div>`;
await render(`<div id="r" style="width:1400px;padding:40px;background:#fff"><h1 style="margin:0 0 20px;font-size:32px">Combinações aprovadas</h1><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px">
 ${combo('#0b1014', '#ffffff', '#b6c2c7', '#c73636', 'FUNDO DO MARKETPLACE #0B1014')}${combo('#16212a', '#ffffff', '#b6c2c7', '#c73636', 'CARD #16212A')}${combo('#080d11', '#ffffff', '#b6c2c7', '#c73636', 'FUNDO PROFUNDO #080D11')}${combo('#16212a', '#ffffff', '#b6c2c7', '#3a8cc8', 'HOVER: AÇÃO EM AZUL #3A8CC8')}</div>
 <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:10px"><div style="background:#f2f4f4;padding:22px;color:#0b1014"><div class="m" style="font-size:10px;letter-spacing:.1em;color:#c73636">01 · PAPEL #F2F4F4</div><div style="margin-top:10px;font-weight:800;font-size:26px">ELÉTRICA</div><div class="m" style="margin-top:20px;font-size:10px">9 PRODUTOS →</div></div>
 <div style="background:#f2f4f4;padding:22px;color:#17252d"><div class="m" style="font-size:10px;letter-spacing:.1em;color:#52646b">RESUMO · TINTA #17252D</div><div style="margin-top:10px;font-weight:800;font-size:26px;color:#0b1014">R$ 5.826,00</div><span style="display:inline-block;margin-top:12px;background:#c73636;color:#fff;font-size:12px;font-weight:700;padding:9px 12px">Finalizar compra</span></div>
 <div style="background:linear-gradient(115deg,#8e2026,#c73636 56%,#1d6f9f 154%);padding:22px;color:#f5f8f8"><div class="m" style="font-size:10px;letter-spacing:.1em">FAIXA DE CHAMADA</div><div style="margin-top:10px;font-weight:800;font-size:22px">PRECISA DE AJUDA TÉCNICA?</div><span style="display:inline-block;margin-top:12px;background:#f4f7f6;color:#0b1014;font-size:12px;font-weight:600;padding:9px 12px">Ver meu carrinho</span></div>
 <div style="background:#16212a;padding:22px;color:#fff"><div class="m" style="font-size:10px;letter-spacing:.1em;color:#b6c2c7">CONFIRMAÇÃO</div><span style="display:inline-block;margin-top:14px;background:#4cc38a;color:#06281a;font-size:12px;font-weight:700;padding:9px 12px">✓ Adicionado</span><div style="margin-top:12px;font-size:12px;color:#ff8f8a">Mensagem de erro #FF8F8A</div></div></div></div>`, `${ID}/Paleta de Cores/prancha-combinacoes-de-uso.png`, { w: 1400 });

/* ---------------- Gradientes ---------------- */
const G = mk(`${ID}/Gradientes`);
const xadrez = 'background-color:#fff;background-image:linear-gradient(45deg,#d9dddf 25%,transparent 25%,transparent 75%,#d9dddf 75%),linear-gradient(45deg,#d9dddf 25%,transparent 25%,transparent 75%,#d9dddf 75%);background-size:24px 24px;background-position:0 0,12px 12px';
let gcss = '/* Gradientes e máscaras do e-commerce (valores exatos do projeto) */\n';
for (const [nome, varn, valor, uso, status] of P.gradientes) {
  const mascara = nome.startsWith('mascara');
  const fundo = mascara ? `background:#0b1014` : (nome.startsWith('brilho') ? 'background:#0b1014' : xadrez);
  const camada = mascara ? `background:#c73636;-webkit-mask-image:${valor.split(' + ')[0]};mask-image:${valor.split(' + ')[0]}` : `background:${valor}`;
  await render(`<div id="r" style="width:1000px;background:#fff;border:1px solid #e3e7e8"><div style="height:360px;${fundo};position:relative"><div style="position:absolute;inset:0;${camada}"></div></div>
   <div style="padding:20px 24px"><b style="font-size:18px">${nome}</b> <span class="m" style="font-size:12px;color:#52646b">· ${varn} · ${status}</span><div class="m" style="margin-top:10px;font-size:12px;line-height:1.6;word-break:break-all">${valor}</div><div style="margin-top:8px;font-size:13px;color:#52646b">${uso}</div></div></div>`, `${G}/gradiente-${nome}.png`, { w: 1000 });
  gcss += `\n/* ${nome} — ${uso} [${status}] */\n.${nome} { ${mascara ? 'mask-image' : 'background'}: ${valor.replace(' + ', ', ')}; } /* ${varn} */\n`;
}
fs.writeFileSync(`${G}/gradientes.css`, gcss);

/* ---------------- Texturas (aplicações reais) ---------------- */
const TX = mk(`${ID}/Texturas`);
await render(`<div id="r" style="width:1400px;height:520px;position:relative;isolation:isolate;overflow:hidden;background:#080d11"><img src="assets/images/institucional/hotwork-plant.jpg" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:74% 40%;z-index:-2"><div style="position:absolute;inset:0;z-index:-1;background:var(--hw-grad-hero-overlay)"></div><div class="m" style="position:absolute;left:30px;bottom:24px;color:#fff;font-size:12px;letter-spacing:.1em">FOTOGRAFIA DO HERO + --hw-grad-hero-overlay</div></div>`, `${TX}/textura-hero-fotografia-com-overlay.png`, { w: 1400 });
await render(`<div id="r" style="width:1400px;height:520px;position:relative;overflow:hidden"><img src="assets/images/institucional/hotwork-plant.jpg" style="width:100%;height:100%;object-fit:cover;object-position:74% 40%"><div class="m" style="position:absolute;left:30px;bottom:24px;color:#fff;font-size:12px;letter-spacing:.1em;background:#0b1014;padding:6px 10px">FOTOGRAFIA ORIGINAL, SEM OVERLAY</div></div>`, `${TX}/textura-hero-fotografia-sem-overlay.png`, { w: 1400 });
await render(`<div id="r" style="width:1400px;height:520px;background-color:#0b1014;background-image:var(--hw-glow-blue);position:relative"><div class="m" style="position:absolute;left:30px;bottom:24px;color:#b6c2c7;font-size:12px;letter-spacing:.1em">#0B1014 + --hw-glow-blue (marketplace, coluna de informações do produto)</div></div>`, `${TX}/textura-brilho-azul-do-marketplace.png`, { w: 1400 });
await render(`<div id="r" style="display:flex;gap:10px;padding:10px;background:#f2f4f4">${['', '-webkit-mask-image:radial-gradient(closest-side,#000 72%,transparent 100%);mask-image:radial-gradient(closest-side,#000 72%,transparent 100%)'].map((m, i) => `<div style="width:480px;height:400px;background:#e0dfe2;position:relative;overflow:hidden"><img src="assets/images/produtos/eletrica/010-disjuntor-caixa-moldada-tripolar-weg-125/01-600.webp" style="position:absolute;right:-6%;bottom:-2%;height:104%;aspect-ratio:1;object-fit:contain;${m}"><span class="m" style="position:absolute;left:16px;top:14px;font-size:11px;letter-spacing:.08em;background:#0b1014;color:#fff;padding:5px 8px">${i ? 'COM MÁSCARA RADIAL (USO REAL)' : 'SEM MÁSCARA'}</span></div>`).join('')}</div>`, `${TX}/textura-mascara-radial-da-fotografia-de-nicho.png`, { w: 1000 });

/* ---------------- Ícones ---------------- */
await page.goto(BASE + 'index.html', { waitUntil: 'networkidle' });
const ic = await page.evaluate(() => {
  const o = { ...window.HW.icones };
  document.querySelectorAll('.hw-footer__social a').forEach((a) => { o['social-' + a.getAttribute('aria-label').toLowerCase().replace(/[^a-z]/g, '')] = a.innerHTML; });
  const w = document.querySelector('.hw-whatsapp svg'); if (w) o['whatsapp'] = w.outerHTML;
  const sel = getComputedStyle(document.querySelector('.hw-select')).backgroundImage; o['seta-do-seletor'] = decodeURIComponent(sel.replace(/^url\("data:image\/svg\+xml,/, '').replace(/"\)$/, ''));
  return o;
});
const USO = {
  seta: ['Seta de avanço', 'Botões e links primários (hw-btn, hw-link)', 'em uso'], setaVoltar: ['Seta de retorno', 'Links "Voltar" (hw-link--back)', 'em uso'], setaDiagonal: ['Seta diagonal', 'Ações que levam a outra página ("Ver meu carrinho", "Ver carrinho")', 'em uso'],
  mais: ['Mais', 'Botão "Carregar mais produtos" (inline no HTML)', 'em uso'], check: ['Confirmação', 'Botão em estado "Adicionado"', 'em uso'], fechar: ['Fechar', 'Painéis, lightbox e notificações', 'em uso'],
  busca: ['Busca', 'Campo de busca e estado sem resultados', 'em uso'], filtros: ['Filtros', 'Botão "Filtros" da barra (inline no HTML)', 'em uso'], grade: ['Grade', 'Alternador de vista e botão "Todos os Produtos"', 'em uso'],
  lista: ['Lista', 'Alternador de vista (inline no HTML)', 'em uso'], zoom: ['Ampliar', 'Indicador "Ampliar" da galeria', 'em uso'], lixeira: ['Remover', 'Remoção de item no mini carrinho e no carrinho', 'em uso'],
  cotacao: ['Carrinho', 'Header, barra do marketplace, botão do card, página de produto', 'em uso'], documento: ['Documento', 'Estado de carrinho vazio', 'em uso'],
  energia: ['Energia', 'Definido em HW.icones; sem uso na versão final', 'sem uso'], suprimentos: ['Suprimentos', 'Definido em HW.icones; sem uso na versão final', 'sem uso'], instrumentacao: ['Instrumentação', 'Definido em HW.icones; sem uso na versão final', 'sem uso'],
  'social-facebook': ['Facebook', 'Footer (demonstrativo)', 'em uso'], 'social-linkedin': ['LinkedIn', 'Footer (demonstrativo)', 'em uso'], 'social-instagram': ['Instagram', 'Footer (demonstrativo)', 'em uso'], 'social-email': ['E-mail', 'Footer (demonstrativo)', 'em uso'],
  whatsapp: ['WhatsApp', 'Botão flutuante (demonstrativo)', 'em uso'], 'seta-do-seletor': ['Seta do seletor', 'Campos select (data URI no CSS, cor #b6c2c7)', 'em uso'],
};
const ICO = mk(`${EG}/Ícones`); const SVGD = mk(`${EG}/SVG`); mk(`${ICO}/PNG`);
const iconesMeta = [];
for (const [k, s0] of Object.entries(ic)) {
  let s = s0.trim();
  if (k.startsWith('social-')) s = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${s.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
  else if (k === 'whatsapp') s = s.replace(/<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round">');
  else if (!s.includes('xmlns')) s = s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  s = s.replace(/ aria-hidden="true"| focusable="false"/g, '');
  const pasta = k.startsWith('social-') || k === 'whatsapp' || k === 'seta-do-seletor' ? SVGD : ICO;
  const nome = slug(k.replace(/([A-Z])/g, '-$1'));
  fs.writeFileSync(`${pasta}/${nome}.svg`, s + '\n');
  const tam = (s.match(/width="(\d+)"/) || [])[1];
  const traco = (s.match(/stroke-width="([\d.]+)"/) || [])[1] || 'preenchido';
  iconesMeta.push({ chave: k, arquivo: `${pasta === ICO ? 'Ícones' : 'SVG'}/${nome}.svg`, nome: USO[k]?.[0] || k, uso: USO[k]?.[1] || '', status: USO[k]?.[2] || '', tamanho: tam ? `${tam}px` : '', traco, svg: s });
  for (const [cor, sufixo] of [['#0b1014', 'escuro'], ['#f2f5f4', 'claro']]) {
    await render(`<div id="r" style="width:96px;height:96px;display:grid;place-items:center;color:${cor}">${s.replace(/width="\d+" height="\d+"/, 'width="96" height="96"')}</div>`, `${ICO}/PNG/${nome}-${sufixo}.png`, { w: 200, transparente: true });
  }
}
salvarJSON(`${RAIZ}/09 - Documentação Editável/Recursos/dados/icones.json`, iconesMeta);
// Prancha de ícones
const cel = (m) => `<div style="border:1px solid #e3e7e8;padding:16px 14px;background:${m.status === 'sem uso' ? '#fafbfb' : '#fff'}"><div style="height:56px;display:grid;place-items:center;color:${m.chave === 'whatsapp' ? '#25d366' : '#0b1014'}">${m.svg.replace(/width="\d+" height="\d+"/, 'width="40" height="40"')}</div><b style="display:block;margin-top:10px;font-size:13px">${m.nome}</b><div class="m" style="font-size:10px;color:#52646b;margin-top:3px">${m.arquivo.split('/')[1]} · ${m.tamanho} · traço ${m.traco}</div><div style="font-size:11px;line-height:1.4;color:${m.status === 'sem uso' ? '#bf3131' : '#52646b'};margin-top:6px">${m.uso}</div></div>`;
await render(`<div id="r" style="width:1600px;padding:44px;background:#f2f4f4"><div class="m" style="font-size:12px;letter-spacing:.13em;color:#bf3131">GRUPO HOTWORK BRASIL · ICONOGRAFIA</div><h1 style="margin:10px 0 6px;font-size:40px">Biblioteca de ícones</h1><p style="margin:0 0 24px;color:#52646b;font-size:14px">Traço fino de 1,5 px em grade 24 × 24, cor herdada (currentColor). Desenho próprio do projeto, no estilo do site institucional; sem biblioteca externa.</p>
  <div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px">${iconesMeta.map(cel).join('')}</div>
  <h2 class="m" style="font-size:13px;letter-spacing:.1em;font-weight:400;margin:28px 0 10px">CARACTERES TIPOGRÁFICOS USADOS COMO ÍCONE</h2><div style="display:grid;grid-template-columns:repeat(6,1fr);gap:10px">${[['→', 'Avanço em cards de nicho e "Ver detalhes"'], ['↓', 'Chamada "Ver catálogo" do hero e "Ficha técnica completa"'], ['×', 'Remover etiqueta de filtro, limpar busca'], ['−', 'Diminuir quantidade'], ['+', 'Aumentar quantidade, abrir grupo de filtro'], ['✓', 'Selo "No carrinho" (::before)']].map(([c, u]) => `<div style="border:1px solid #e3e7e8;padding:14px;background:#fff"><div style="font-size:34px;height:50px;display:grid;place-items:center">${c}</div><div style="font-size:11px;color:#52646b">${u}</div></div>`).join('')}</div></div>`, `${ICO}/prancha-de-icones.png`, { w: 1600 });

/* ---------------- Elementos decorativos (construídos em CSS) ---------------- */
const ED = mk(`${EG}/Elementos Decorativos`);
const DEC = [
  ['marcador-eyebrow', '7 × 7 px · #e04442 (--hw-red-bright) · .hw-eyebrow::before', '<div style="width:7px;height:7px;background:#e04442"></div>', 'Quadrado vermelho antes do eyebrow e da etapa atual'],
  ['marcadores-de-categoria', '7 × 7 px · Elétrica #3a8cc8 · Suprimentos #f05a28 · Instrumentação #b9dcf4 · .p-card__cat::before / .f-cat::before', '<div style="display:flex;gap:10px"><i style="width:7px;height:7px;background:#3a8cc8"></i><i style="width:7px;height:7px;background:#f05a28"></i><i style="width:7px;height:7px;background:#b9dcf4"></i></div>', 'Identificam a categoria em cards e abas'],
  ['barra-do-nicho-ativo', '6 px · #c73636 · .cat-card::before (scaleY 0 → 1, 420 ms)', '<div style="width:6px;height:120px;background:#c73636"></div>', 'Barra vertical do card de nicho selecionado'],
  ['sublinhado-ativo', '2 px · #c73636 · .hw-nav > a.is-active::after / .f-cat::after', '<div style="width:90px;height:2px;background:#c73636"></div>', 'Item ativo do menu e aba de categoria ativa'],
  ['filete-do-hero', '2 px · #c73636 · border-top de .pr-hero__copy', '<div style="width:270px;height:2px;background:#c73636"></div>', 'Linha sobre o texto de apoio do hero'],
  ['barra-da-faixa-de-chamada', '5 px · #3a8cc8 · .cta-band::before', '<div style="width:5px;height:120px;background:#3a8cc8"></div>', 'Barra azul na lateral da faixa vermelha'],
  ['barra-de-erro', '3 px · #e04442 · .form-errors::before', '<div style="width:3px;height:80px;background:#e04442"></div>', 'Lateral do resumo de erros'],
  ['marcador-de-nota', '6 × 6 px · #e04442 · .pd-notes li::before', '<div style="width:6px;height:6px;background:#e04442"></div>', 'Itens das notas da página de produto'],
];
let decSvg = 0;
for (const [nome, spec, html, uso] of DEC) {
  await render(`<div id="r" style="width:640px;background:#fff;border:1px solid #e3e7e8"><div style="height:200px;background:#0b1014;display:grid;place-items:center">${html.replace(/<i /g, '<i style="display:block" ').replace('<i style="display:block" style="', '<i style="display:block;')}</div><div style="padding:16px 18px"><b style="font-size:15px">${nome.replace(/-/g, ' ')}</b><div class="m" style="font-size:11px;margin-top:6px;color:#52646b">${spec}</div><div style="font-size:12px;margin-top:6px;color:#52646b">${uso}</div></div></div>`, `${ED}/${nome}.png`, { w: 700 });
  const m = html.match(/width:(\d+)px;height:(\d+)px;background:(#\w+)/);
  if (m) { fs.writeFileSync(`${ED}/${nome}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" width="${m[1]}" height="${m[2]}" viewBox="0 0 ${m[1]} ${m[2]}"><rect width="${m[1]}" height="${m[2]}" fill="${m[3]}"/></svg>\n`); decSvg++; }
}
fs.writeFileSync(`${ED}/marcadores-de-categoria.svg`, '<svg xmlns="http://www.w3.org/2000/svg" width="41" height="7" viewBox="0 0 41 7"><rect width="7" height="7" fill="#3a8cc8"/><rect x="17" width="7" height="7" fill="#f05a28"/><rect x="34" width="7" height="7" fill="#b9dcf4"/></svg>\n');

/* ---------------- Outros elementos (etiquetas e selos, com o CSS real) ---------------- */
const OE = mk(`${EG}/Outros Elementos`);
const OUT = [
  ['selo-no-carrinho', '<span class="p-card__incart" style="position:static">No carrinho</span>'],
  ['etiqueta-codigo', '<span class="hw-tag hw-tag--code">ID 008</span>'],
  ['etiqueta-categoria', '<span class="p-card__meta" style="width:220px"><span class="p-card__cat" style="--cor:#3a8cc8">Elétrica</span><span class="hw-tag hw-tag--code">ID 008</span></span>'],
  ['aviso-precos-ilustrativos', '<span class="hw-price-note">Preços ilustrativos para fins de prototipagem.</span>'],
  ['contador-do-carrinho', '<span style="position:relative;display:inline-block;width:20px;height:20px"><span class="hw-cart-count" style="top:0;right:0">3</span></span>'],
  ['preco-componente', '<span class="p-card__price"><span>R$</span>742,00</span>'],
];
for (const [nome, html] of OUT) {
  await render(`<div id="r" style="display:inline-block;padding:22px 26px;background:#16212a;color:#f2f5f4">${html}</div>`, `${OE}/${nome}.png`, { w: 600 });
}

/* ---------------- Tipografia: pranchas com o CSS real ---------------- */
const TP = mk(`${ID}/Tipografia/Pranchas`);
const NIV = [
  ['headline-hero', 'Headline (hero, confirmação, cabeçalhos internos)', '<h1 class="hw-display" style="font-size:var(--hw-fs-mega);line-height:.9;letter-spacing:-.02em">Tecnologia e precisão<br><span style="color:rgb(255 255 255 / 62%)">para a indústria.</span></h1>', 'display · 800 · clamp(42px, 6.2vw, 92px) · lh .9 · ls -.02em · maiúsculas', '#080d11'],
  ['titulo-de-secao', 'Título de seção (marketplace)', '<h2 class="hw-display" style="font-size:clamp(38px,5.4vw,78px);line-height:.92;letter-spacing:-.02em">Todos os produtos</h2>', 'display · 800 · clamp(38px, 5.4vw, 78px) · lh .92 · ls -.02em · maiúsculas', '#0b1014'],
  ['titulo-de-nicho', 'Título de nicho (card grande / cards menores)', '<div style="display:flex;gap:40px;align-items:flex-end;color:#0b1014"><span class="cat-card__title" style="font-size:clamp(44px,6vw,86px)">Elétrica</span><span class="cat-card__title">Suprimentos Gerais</span></div>', 'display · 800 · clamp(44px, 6vw, 86px) e clamp(26px, 2.5vw, 36px) · lh .92 · maiúsculas', '#f2f4f4'],
  ['titulo-do-produto', 'Nome na página de produto', '<h1 style="font:600 clamp(30px,3.5vw,54px)/1.06 var(--hw-font-body);letter-spacing:-.035em;color:#fff">Registrador Gráfico</h1>', 'Manrope · 600 · clamp(30px, 3.5vw, 54px) · lh 1.06 · ls -.035em', '#080d11'],
  ['nome-no-card', 'Nome do produto no card', '<h3 class="p-card__name" style="min-height:0;max-width:300px">Contator Tripolar de Potência 65A</h3>', 'Manrope · 700 · 17px (15px até 560 px) · lh 1.3 · ls -.015em · até 2 linhas (3 no celular)', '#16212a'],
  ['preco', 'Preço (card / página de produto)', '<div style="display:flex;gap:40px;align-items:baseline"><span class="p-card__price"><span>R$</span>742,00</span><span class="hw-price pd-price"><span>R$</span>18.450,00</span></div>', 'Manrope · 700 · 26px (22px celular) / clamp(34px, 3.2vw, 46px) · ls -.03em · "R$" 13px/16px #e04442', '#16212a'],
  ['especificacoes', 'Especificações técnicas do card', '<dl class="p-card__specs" style="width:300px"><div><dt>Tensão de isolamento</dt><dd>0,6/1kV</dd></div><div><dt>Isolamento</dt><dd>HEPR 90°C</dd></div></dl>', 'rótulo DM Mono 400 · 9px · ls .05em · maiúsculas · 78% · valor Manrope 600 · 12,5px', '#16212a'],
  ['categoria-e-codigo', 'Categoria e código', '<div class="p-card__meta" style="width:300px"><span class="p-card__cat" style="--cor:#3a8cc8">Elétrica</span><span class="hw-tag hw-tag--code">ID 008</span></div>', 'DM Mono · 400 · 9px · ls .1em · maiúsculas · #b6c2c7', '#16212a'],
  ['rotulos-e-eyebrow', 'Eyebrow e rótulo numerado', '<div><span class="hw-eyebrow">Catálogo industrial</span><span class="hw-label"><b>01</b>Escolha um nicho</span></div>', 'DM Mono · 400 · 12px ls .13em (eyebrow) · 11px ls .06em (rótulo) · maiúsculas', '#0b1014'],
  ['botoes', 'Botões', '<div style="display:flex;gap:12px"><span class="hw-btn hw-btn--primary">Finalizar compra <svg width="20" height="20" viewBox="0 0 24 24" fill="none"><path d="M4 12h16m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.5"/></svg></span><span class="p-card__add" style="width:220px">Adicionar ao carrinho</span></div>', 'Manrope · 600 · 12px (hw-btn; 14px nas ações finais) · 700 · 13px (botão do card)', '#0b1014'],
  ['texto-auxiliar', 'Texto corrido e auxiliar', '<p class="pd-info__resumo" style="margin:0">Registrador para monitoramento contínuo de temperatura em processos térmicos.</p><p class="hw-price-note" style="margin-top:14px">Preços ilustrativos para fins de prototipagem.</p>', 'Manrope · 400 · 15px lh 1.75 (resumo) · 14px lh 1.8 (corpo) · DM Mono 10px (avisos)', '#080d11'],
];
for (const [nome, rot, html, spec, bg] of NIV) {
  const claro = bg === '#f2f4f4';
  await render(`<div id="r" style="width:1400px;background:#fff;border:1px solid #e3e7e8"><div style="padding:40px 44px;background:${bg};color:#f2f5f4" class="${claro ? '' : ''}">${html}</div><div style="padding:16px 44px;display:flex;justify-content:space-between;gap:20px"><b style="font-size:15px">${rot}</b><span class="m" style="font-size:12px;color:#52646b">${spec}</span></div></div>`, `${TP}/tipografia-${nome}.png`, { w: 1400 });
}
// Espécimes das famílias
await render(`<div id="r" style="width:1400px;display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;padding:12px;background:#f2f4f4">
  <div style="background:#0b1014;color:#fff;padding:30px"><div class="m" style="font-size:11px;letter-spacing:.1em;color:#b6c2c7">DISPLAY · "Barlow Condensed", Impact, sans-serif</div><div style="font:800 88px/.9 var(--hw-font-display);text-transform:uppercase;margin-top:20px">Aa</div><div style="font:800 26px/1.1 var(--hw-font-display);text-transform:uppercase;margin-top:16px">ABCDEFGHIJKLM<br>NOPQRSTUVWXYZ<br>0123456789</div><p style="font-size:12px;color:#b6c2c7;line-height:1.6;margin-top:18px">A fonte declarada não é carregada (como no site institucional). Nesta captura, em Linux, o navegador usou o fallback do sistema; no Windows/macOS aparece Impact.</p></div>
  <div style="background:#0b1014;color:#fff;padding:30px"><div class="m" style="font-size:11px;letter-spacing:.1em;color:#b6c2c7">TEXTO E INTERFACE · Manrope 400–800</div><div style="font:600 88px/.9 Manrope;margin-top:20px">Aa</div><div style="margin-top:16px;line-height:1.5">${[400, 500, 600, 700, 800].map((w) => `<div style="font-weight:${w};font-size:20px">Manrope ${w} — Contator 65A</div>`).join('')}</div></div>
  <div style="background:#0b1014;color:#fff;padding:30px"><div class="m" style="font-size:11px;letter-spacing:.1em;color:#b6c2c7">RÓTULOS E DADOS · DM Mono 400</div><div class="m" style="font-size:88px;line-height:.9;margin-top:20px">Aa</div><div class="m" style="font-size:16px;line-height:1.7;margin-top:16px;letter-spacing:.06em">ABCDEFGHIJKLMNOPQRSTUVWXYZ<br>abcdefghijklmnopqrstuvwxyz<br>0123456789 · ID 008 · R$<br>NCM 8544.49.00</div></div></div>`, `${TP}/especime-das-familias.png`, { w: 1400 });

await browser.close();
console.log('identidade ok', iconesMeta.length, 'ícones', decSvg);
