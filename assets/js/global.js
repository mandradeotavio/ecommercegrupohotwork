/* ==========================================================================
   global.js — namespace HW, utilitários, carregamento do catálogo,
   header/footer demonstrativos, painéis (drawers), foco e animações de entrada
   ========================================================================== */
(function () {
  'use strict';

  const HW = (window.HW = window.HW || {});
  document.documentElement.classList.remove('no-js');

  /* ---- Utilitários ---------------------------------------------------- */
  HW.esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  HW.qs = (sel, raiz = document) => raiz.querySelector(sel);
  HW.qsa = (sel, raiz = document) => Array.from(raiz.querySelectorAll(sel));
  HW.plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  HW.urlProduto = (p) => `produto.html?id=${encodeURIComponent(p.id)}`;
  HW.reduzMovimento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  HW.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

  /* Armazenamento tolerante a falhas (modo privado, cota, JSON inválido) */
  HW.armazenar = {
    ler(chave, area = localStorage) {
      try { const bruto = area.getItem(chave); return bruto == null ? null : JSON.parse(bruto); }
      catch (e) { try { area.removeItem(chave); } catch (_) { /* sem acesso */ } return null; }
    },
    gravar(chave, valor, area = localStorage) {
      try { area.setItem(chave, JSON.stringify(valor)); return true; } catch (e) { return false; }
    },
    remover(chave, area = localStorage) { try { area.removeItem(chave); } catch (e) { /* sem acesso */ } },
  };

  /* ---- Ícones (traço fino, mesmo estilo do site institucional) -------- */
  const svg = (d, t = 20, extra = '') => `<svg width="${t}" height="${t}" viewBox="0 0 24 24" fill="none" aria-hidden="true" focusable="false"><path d="${d}" stroke="currentColor" stroke-width="1.5" ${extra}/></svg>`;
  HW.icones = {
    seta: svg('M4 12h16m-6-6 6 6-6 6'),
    setaVoltar: svg('M20 12H4m6-6-6 6 6 6'),
    setaDiagonal: svg('M5 19 19 5M5 5h14v14'),
    mais: svg('M12 5v14M5 12h14', 16),
    check: svg('m5 12.5 4.5 4.5L19 7.5', 16),
    fechar: svg('M6 6l12 12M18 6 6 18', 18),
    busca: svg('M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm5-1.5L20 20', 20, 'stroke-linecap="round"'),
    filtros: svg('M4 7h10m4 0h2M4 17h2m4 0h10M14 4.5v5M6 14.5v5', 18, 'stroke-linecap="round"'),
    grade: svg('M4.5 4.5h6v6h-6zM13.5 4.5h6v6h-6zM4.5 13.5h6v6h-6zM13.5 13.5h6v6h-6z', 18),
    lista: svg('M4 6h16M4 12h16M4 18h16', 18),
    zoom: svg('M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm5-1.5L20 20M10.5 8v5M8 10.5h5', 16, 'stroke-linecap="round"'),
    lixeira: svg('M5 7h14M10 7V4.5h4V7M7 7l.8 12.5h8.4L17 7M10 10.5v6M14 10.5v6', 16, 'stroke-linecap="round" stroke-linejoin="round"'),
    cotacao: svg('M3 4.5h2.6l2.1 10.2h9.9L19.5 8H6.6M9 19.2a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8Zm8 0a.9.9 0 1 0 0-1.8.9.9 0 0 0 0 1.8Z', 22, 'stroke-linecap="round" stroke-linejoin="round"'),
    documento: svg('M7 3.5h7l4 4v13H7zM14 3.5v4h4M10 12h5M10 16h5', 26, 'stroke-linejoin="round" stroke-linecap="round"'),
    energia: svg('M13 3 6 13.5h5L10 21l8-11h-5.5L13 3Z', 26, 'stroke-linejoin="round"'),
    suprimentos: svg('M12 3 4 7v10l8 4 8-4V7l-8-4Zm0 9L4 7m8 5 8-5m-8 5v9', 26, 'stroke-linejoin="round"'),
    instrumentacao: svg('M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0ZM12 9v8M18 6h3M18 10h2', 26, 'stroke-linecap="round" stroke-linejoin="round"'),
  };

  /* ---- Catálogo (fonte única: assets/data/produtos.json) --------------
     PONTO DE INTEGRAÇÃO: substituir este fetch pela API do catálogo real. */
  let promessaCatalogo = null;
  HW.carregarCatalogo = function () {
    if (!promessaCatalogo) {
      promessaCatalogo = fetch('assets/data/produtos.json?v=20261202b', { cache: 'no-cache' })
        .then((r) => { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r.json(); })
        .then((dados) => {
          const porId = new Map(dados.produtos.map((p) => [p.id, p]));
          return { ...dados, porId, obter: (id) => porId.get(id) || null };
        });
    }
    return promessaCatalogo;
  };
  HW.erroCatalogo = (alvo) => {
    if (!alvo) return;
    alvo.innerHTML = `<div class="hw-empty hw-empty--center" role="alert"><h3>Não foi possível carregar o catálogo.</h3>
      <p>Abra o protótipo por um servidor HTTP local (por exemplo, <span class="hw-mono">python3 -m http.server</span>) e recarregue a página.</p></div>`;
  };

  /* ---- Componentes compartilhados ------------------------------------- */
  HW.imagemProduto = (p) => (p.imagens && p.imagens[0]) || null;
  HW.midiaProduto = (p, classe, tamanho = 600) => {
    const img = HW.imagemProduto(p);
    if (!img) return `<div class="${classe}" data-sem-imagem><span class="hw-tag">Imagem indisponível</span></div>`;
    return `<div class="${classe}" style="--fundo:${HW.esc(img.fundo)}"><img src="${HW.esc(img.thumb)}" alt="${HW.esc(img.alt)}" width="${tamanho}" height="${tamanho}" loading="lazy" decoding="async"></div>`;
  };
  /* Preço — PONTO DE INTEGRAÇÃO: os valores vêm de produto.comercial.preco
     (demonstrativos no protótipo). Trocar a fonte não exige mudar a interface. */
  const fmtBRL = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  HW.precoDe = (p) => (p && p.comercial && typeof p.comercial.preco === 'number' ? p.comercial.preco : null);
  HW.moeda = (v) => (v == null ? '—' : 'R$ ' + fmtBRL.format(v));
  HW.precoHTML = (v, classe = 'hw-price') => (v == null ? `<p class="${classe}">Sob consulta</p>`
    : `<p class="${classe}"><span>R$</span>${fmtBRL.format(v)}</p>`);

  /* Card do marketplace. Ordem de leitura: fotografia → nome → preço e botão
     → especificações → código e categoria. */
  HW.cardProduto = function (p, i = 0) {
    const img = HW.imagemProduto(p);
    const specs = (p.destaques || []).slice(0, 3).map((s) => `<div><dt>${HW.esc(s.rotulo)}</dt><dd title="${HW.esc(s.valor)}">${HW.esc(s.valor)}</dd></div>`).join('');
    return `<article class="p-card" style="--i:${i % 12}" data-produto="${HW.esc(p.id)}" data-cat="${HW.esc(p.categoria.slug)}">
      <div class="p-card__media" style="--fundo:${HW.esc(img ? img.fundo : '#f5f7f6')}">
        ${img ? `<img src="${HW.esc(img.thumb)}" alt="${HW.esc(img.alt)}" width="600" height="600" loading="lazy" decoding="async">` : '<span class="hw-tag">Imagem indisponível</span>'}
        <span class="p-card__incart" data-no-carrinho="${HW.esc(p.id)}" hidden></span>
      </div>
      <div class="p-card__body">
        <div class="p-card__meta"><span class="p-card__cat">${HW.esc(p.categoria.nome)}</span><span class="hw-tag hw-tag--code">ID ${HW.esc(p.codigo)}</span></div>
        <h3 class="p-card__name"><a href="${HW.urlProduto(p)}">${HW.esc(p.nome)}</a></h3>
        ${specs ? `<dl class="p-card__specs">${specs}</dl>` : ''}
        <div class="p-card__buy">
          ${HW.precoHTML(HW.precoDe(p), 'p-card__price')}
          <button type="button" class="p-card__add" data-adicionar="${HW.esc(p.id)}" aria-label="Adicionar ${HW.esc(p.nome)} ao carrinho">${HW.icones.cotacao}<span>Adicionar ao carrinho</span></button>
          <span class="p-card__more" aria-hidden="true">Ver detalhes <i>→</i></span>
        </div>
      </div>
    </article>`;
  };

  /* ---- Header e footer demonstrativos ---------------------------------
     PONTO DE INTEGRAÇÃO: substituir pelos componentes reais do site
     institucional. Links marcados com data-demo não navegam. */
  const pagina = document.body.dataset.pagina || '';
  const HEADER = `
    <a class="hw-skip" href="#conteudo">Ir para o conteúdo</a>
    <header class="hw-header" id="hw-header">
      <div class="hw-container hw-header__inner">
        <div class="hw-brand-lockup">
          <a class="hw-brand" href="index.html" aria-label="Grupo Hotwork — Produtos">
            <img src="assets/images/brand/logo-simbolo.webp" width="1143" height="1147" alt="Hotwork Brasil — Engenharia Térmica">
          </a>
          <span class="hw-brand-context">GRUPO HOTWORK<small>ECOSSISTEMA INDUSTRIAL</small><span class="hw-brand-cert" aria-label="Certificações ISO 9001, ISO 14001 e ISO 45001">ISO 9001:2015 <i aria-hidden="true">|</i> ISO 14001:2015 <i aria-hidden="true">|</i> ISO 45001:2018</span></span>
        </div>
        <div class="hw-header__right">
          <nav class="hw-nav" id="hw-nav" aria-label="Navegação principal">
            <a href="#" data-demo>O grupo</a>
            <a href="#" data-demo>Soluções</a>
            <a href="#" data-demo>Setores</a>
            <a href="#" data-demo>Qualidade</a>
            <a href="index.html" class="is-active"${pagina === 'produtos' ? ' aria-current="page"' : ''}>Produtos</a>
            <a class="hw-nav-contact" href="#" data-demo>Fale conosco <span aria-hidden="true">→</span></a>
          </nav>
          <button type="button" class="hw-cart-btn" data-abrir-carrinho aria-haspopup="dialog" aria-controls="hw-mini-carrinho" aria-label="Abrir meu carrinho">
            ${HW.icones.cotacao}
            <span class="hw-cart-count" data-contador data-vazio="true" aria-hidden="true">0</span>
          </button>
          <button type="button" class="hw-menu" aria-label="Abrir menu" aria-expanded="false" aria-controls="hw-nav"><span></span><span></span></button>
        </div>
      </div>
    </header>`;

  const FOOTER = `
    <footer class="hw-footer">
      <div class="hw-container">
        <div class="hw-footer__grid">
          <div>
            <p class="hw-footer__kicker">GRUPO HOTWORK</p>
            <a class="hw-footer__wordmark" href="index.html" aria-label="Grupo Hotwork — Produtos">
              <img src="assets/images/brand/logo-completo.png" width="1086" height="1448" loading="lazy" alt="Grupo Hotwork Brasil — Engenharia Térmica">
            </a>
            <p>Engenharia. Controle. Performance.<br>Um ecossistema conectado à indústria.</p>
          </div>
          <div class="hw-footer__links">
            <h2>Nosso ecossistema</h2>
            <a href="#" data-demo>Hotwork <span aria-hidden="true">↗</span></a>
            <a href="#" data-demo>Ecofire <span aria-hidden="true">↗</span></a>
            <a href="#" data-demo>Enecon <span aria-hidden="true">↗</span></a>
          </div>
          <div class="hw-footer__links">
            <h2>Institucional</h2>
            <a href="#" data-demo>O grupo</a>
            <a href="#" data-demo>Soluções</a>
            <a href="#" data-demo>Setores</a>
            <a href="#" data-demo>Engenharia</a>
            <a href="#" data-demo>Qualidade</a>
            <a href="index.html">Produtos</a>
            <a href="#" data-demo>Contato</a>
          </div>
          <div class="hw-footer__links hw-footer__contact">
            <h2>Vamos conversar</h2>
            <nav class="hw-footer__social" aria-label="Redes sociais">
              <a href="#" data-demo aria-label="Facebook"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M13.7 20v-7h2.35l.35-2.75H13.7V8.5c0-.8.22-1.34 1.37-1.34h1.47V4.7c-.25-.03-1.12-.1-2.2-.1-2.18 0-3.67 1.33-3.67 3.77v1.88H8.2V13h2.47v7h3.03Z"/></svg></a>
              <a href="#" data-demo aria-label="LinkedIn"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M5.05 8.55H8V20H5.05V8.55Zm1.48-4.7a1.72 1.72 0 1 1 0 3.44 1.72 1.72 0 0 1 0-3.44ZM9.87 8.55h2.83v1.56h.04c.4-.75 1.36-1.94 2.8-1.94 3 0 3.56 1.97 3.56 4.54V20h-2.95v-6.46c0-1.54-.03-3.53-2.15-3.53-2.15 0-2.48 1.68-2.48 3.42V20H8.57V8.55h1.3Z"/></svg></a>
              <a href="#" data-demo aria-label="Instagram"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.55" y="4.55" width="14.9" height="14.9" rx="4.25"/><circle cx="12" cy="12" r="3.35"/><circle cx="16.72" cy="7.33" r="1" fill="currentColor" stroke="none"/></svg></a>
              <a href="#" data-demo aria-label="E-mail"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4.5" y="6.25" width="15" height="11.5" rx="1.5"/><path d="m5.3 7.2 6.7 5.35 6.7-5.35"/></svg></a>
            </nav>
            <a class="hw-footer__mail" href="#" data-demo>comercial@hotworkbrasil.com.br</a>
            <a class="hw-footer__cta" href="#" data-demo>Fale com a equipe <span aria-hidden="true">→</span></a>
            <p>Conheça nossas especialidades.<br>Compartilhe seu desafio.</p>
          </div>
        </div>
        <div class="hw-footer__bottom">
          <span>© 2026 Grupo Hotwork</span>
          <span>ENGENHARIA INDUSTRIAL · BRASIL</span>
          <a href="#conteudo" data-topo>Voltar ao topo <span aria-hidden="true">↑</span></a>
        </div>
      </div>
    </footer>
    <a class="hw-whatsapp" href="#" data-demo aria-label="Fale conosco pelo WhatsApp (link demonstrativo)">
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="10.8" r="7.15" fill="none" stroke-width="1.7"/><path d="m6.8 16-1.5 3.1 3.35-1.08" fill="none" stroke-width="1.7" stroke-linejoin="round"/><path d="M8.7 7.8c.22-.25.48-.29.72-.12l1.35.95c.28.2.33.58.12.86l-.58.76c-.12.16-.12.38.01.53.56.68 1.26 1.37 2.07 1.91.17.12.39.11.54-.02l.66-.57c.27-.23.66-.2.89.07l1 1.22c.18.23.15.56-.08.75l-.48.39c-.5.41-1.2.57-1.81.36-1.17-.41-2.47-1.25-3.66-2.45-1.2-1.19-2.04-2.49-2.45-3.66-.21-.61-.05-1.31.36-1.81l.39-.48Z" fill="currentColor" stroke="none"/></svg>
    </a>`;

  function montarLayout() {
    const h = HW.qs('[data-hw-header]'); if (h) h.outerHTML = HEADER;
    const f = HW.qs('[data-hw-footer]'); if (f) f.outerHTML = FOOTER;

    const header = HW.qs('#hw-header');
    if (!header) return;
    const aoRolar = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
    aoRolar();
    window.addEventListener('scroll', aoRolar, { passive: true });

    // Menu responsivo
    const botao = HW.qs('.hw-menu', header); const nav = HW.qs('#hw-nav', header);
    const alternar = (abrir) => {
      nav.classList.toggle('is-open', abrir); header.classList.toggle('is-open', abrir);
      botao.setAttribute('aria-expanded', String(abrir));
      botao.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
    };
    botao.addEventListener('click', () => alternar(!nav.classList.contains('is-open')));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { alternar(false); botao.focus(); } });
    window.matchMedia('(min-width: 1101px)').addEventListener('change', () => alternar(false));
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) alternar(false); });

    // Links institucionais demonstrativos: não navegam
    document.addEventListener('click', (e) => {
      const demo = e.target.closest('[data-demo]');
      if (demo) { e.preventDefault(); return; }
      const topo = e.target.closest('[data-topo]');
      if (topo) { e.preventDefault(); HW.rolarPara(0); return; }
      // Âncoras internas (#id) usam a mesma rolagem suave e compensam o header fixo
      const ancora = e.target.closest('a[href^="#"]:not(.hw-skip)');
      if (ancora && ancora.getAttribute('href').length > 1 && !e.defaultPrevented) {
        const alvo = document.getElementById(decodeURIComponent(ancora.getAttribute('href').slice(1)));
        if (alvo) { e.preventDefault(); HW.rolarPara(alvo, { offset: ancora.dataset.offset ? Number(ancora.dataset.offset) : 0 }); }
      }
    });
    HW.qsa('[data-demo]').forEach((a) => { if (!a.title) a.title = 'Link demonstrativo — sem navegação neste protótipo'; });
  }

  /* ---- Painéis laterais (mini carrinho e filtros) ---------------------- */
  const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
  HW.focaveis = (el) => HW.qsa(FOCAVEIS, el).filter((n) => n.offsetParent !== null || n === document.activeElement);
  HW.prenderFoco = function (el, e) {
    if (e.key !== 'Tab') return;
    const itens = HW.focaveis(el); if (!itens.length) { e.preventDefault(); return; }
    const primeiro = itens[0]; const ultimo = itens[itens.length - 1];
    if (e.shiftKey && (document.activeElement === primeiro || !el.contains(document.activeElement))) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
  };

  let painelAtivo = null;
  HW.painel = {
    overlay: null,
    abrir(el, opcoes = {}) {
      if (painelAtivo && painelAtivo.el !== el) this.fechar({ devolverFoco: false });
      if (!this.overlay) {
        this.overlay = document.createElement('div');
        this.overlay.className = 'hw-overlay';
        this.overlay.addEventListener('click', () => this.fechar());
        document.body.appendChild(this.overlay);
      }
      painelAtivo = { el, anterior: document.activeElement, aoFechar: opcoes.aoFechar };
      // força o cálculo do estado fechado (painel/overlay recém-criados) para que a transição ocorra já na 1ª abertura
      void el.offsetWidth; void this.overlay.offsetWidth;
      el.removeAttribute('inert'); el.setAttribute('aria-hidden', 'false');
      el.classList.add('is-open'); this.overlay.classList.add('is-open');
      document.body.classList.add('is-locked');
      const alvo = (opcoes.foco && HW.qs(opcoes.foco, el)) || HW.focaveis(el)[0] || el;
      setTimeout(() => alvo.focus({ preventScroll: true }), 60);
    },
    fechar({ devolverFoco = true } = {}) {
      if (!painelAtivo) return;
      const { el, anterior, aoFechar } = painelAtivo; painelAtivo = null;
      el.classList.remove('is-open'); el.setAttribute('aria-hidden', 'true'); el.setAttribute('inert', '');
      if (this.overlay) this.overlay.classList.remove('is-open');
      document.body.classList.remove('is-locked');
      if (devolverFoco && anterior && document.contains(anterior)) anterior.focus({ preventScroll: true });
      if (aoFechar) aoFechar();
    },
    ativo: () => painelAtivo && painelAtivo.el,
  };
  document.addEventListener('keydown', (e) => {
    if (!painelAtivo) return;
    if (e.key === 'Escape') { e.preventDefault(); HW.painel.fechar(); }
    else HW.prenderFoco(painelAtivo.el, e);
  });

  /* ---- Animações de entrada ------------------------------------------- */
  HW.observarRevelacao = function (raiz = document) {
    const alvos = HW.qsa('.hw-reveal:not(.is-visible)', raiz);
    if (!('IntersectionObserver' in window) || HW.reduzMovimento()) { alvos.forEach((a) => a.classList.add('is-visible')); return; }
    const obs = new IntersectionObserver((entradas) => {
      entradas.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-visible'); obs.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    alvos.forEach((a) => obs.observe(a));
  };

  /* ======================================================================
     MOVIMENTO — rolagem, entrada de grade, colapso e troca de valores.
     Durações e curvas vêm dos tokens de tokens.css (--hw-dur-*, --hw-ease-*).
     Tudo é desligado com prefers-reduced-motion, sem perda de função.
     ====================================================================== */
  const raizCSS = () => getComputedStyle(document.documentElement);
  /* Lê um token de duração ("170ms", ".65s" ou número puro em ms) e devolve ms. */
  const tokenMs = (nome, padrao) => {
    const bruto = raizCSS().getPropertyValue(nome).trim(); const v = parseFloat(bruto);
    if (!Number.isFinite(v)) return padrao;
    return /ms$/.test(bruto) ? v : (/s$/.test(bruto) ? v * 1000 : v);
  };
  const curva = (nome, padrao) => raizCSS().getPropertyValue(nome).trim() || padrao;
  HW.tokenMs = tokenMs;
  HW.alturaHeader = () => { const h = HW.qs('#hw-header'); return h ? h.getBoundingClientRect().height : 0; };

  /* Rolagem suave por âncora.
     - Duração proporcional à distância, entre --hw-dur-scroll-min e -max.
     - Curva ease-in-out (aceleração e desaceleração naturais).
     - Compensa o header fixo. Interrompida por roda, toque ou teclas de rolagem.
     - Não altera a rolagem normal do mouse/touchpad: só age quando chamada.
     alvo: número (posição Y) ou elemento. Retorna uma Promise com .duracao. */
  let rolagem = null;
  const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  HW.cancelarRolagem = () => {
    if (!rolagem) return;
    cancelAnimationFrame(rolagem.raf); clearTimeout(rolagem.espera);
    const r = rolagem; rolagem = null; r.resolver(false);
  };
  HW.duracaoRolagem = (distancia) => {
    const min = tokenMs('--hw-dur-scroll-min', 700); const max = tokenMs('--hw-dur-scroll-max', 900);
    return Math.round(Math.min(max, min + Math.abs(distancia) * 0.2));
  };
  HW.destinoRolagem = (alvo, offset = 0) => {
    const bruto = typeof alvo === 'number' ? alvo : alvo.getBoundingClientRect().top + window.scrollY - HW.alturaHeader() - offset;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    return Math.max(0, Math.min(max, Math.round(bruto)));
  };
  /* opcoes.espera: pausa (ms) antes de começar a descer, para o usuário ver a
     seleção acontecer. A Promise expõe .duracao e .espera (ms). */
  HW.rolarPara = function (alvo, { offset = 0, espera = 0 } = {}) {
    HW.cancelarRolagem();
    const previa = HW.destinoRolagem(alvo, offset) - window.scrollY;
    if (Math.abs(previa) < 2 || HW.reduzMovimento()) {
      window.scrollTo(0, HW.destinoRolagem(alvo, offset));
      return Object.assign(Promise.resolve(true), { duracao: 0, espera: 0 });
    }
    const duracao = HW.duracaoRolagem(previa);
    const promessa = new Promise((resolver) => {
      // inércia em andamento (touchpad/roda) no momento do clique não deve cancelar a animação
      rolagem = { resolver, raf: 0, espera: 0, inerciaAnterior: performance.now() - ultimaRoda < INTERVALO_INERCIA };
      const comecar = () => {
        if (!rolagem) return;
        const inicio = window.scrollY; const dist = HW.destinoRolagem(alvo, offset) - inicio; const t0 = performance.now();
        const passo = (agora) => {
          if (!rolagem) return;
          const t = Math.min(1, (agora - t0) / duracao);
          window.scrollTo(0, inicio + dist * suave(t));
          if (t < 1) rolagem.raf = requestAnimationFrame(passo); else { rolagem = null; resolver(true); }
        };
        rolagem.raf = requestAnimationFrame(passo);
      };
      if (espera > 0) rolagem.espera = setTimeout(comecar, espera); else comecar();
    });
    return Object.assign(promessa, { duracao, espera });
  };

  /* Interrupção pelo usuário.
     - Roda/touchpad: só um gesto NOVO cancela. Eventos que continuam um fluxo
       iniciado antes do clique (inércia do touchpad, roda com rolagem suave)
       são ignorados — sem isso, a animação era cancelada logo no início.
     - Toque, clique na barra de rolagem ou teclas de rolagem também cancelam. */
  const INTERVALO_INERCIA = 140; let ultimaRoda = -Infinity;
  window.addEventListener('wheel', () => {
    const agora = performance.now(); const continuo = agora - ultimaRoda < INTERVALO_INERCIA; ultimaRoda = agora;
    if (!rolagem) return;
    if (rolagem.inerciaAnterior && continuo) return;
    rolagem.inerciaAnterior = false;
    HW.cancelarRolagem();
  }, { passive: true });
  window.addEventListener('touchstart', () => HW.cancelarRolagem(), { passive: true });
  window.addEventListener('mousedown', (e) => { if (e.target === document.documentElement) HW.cancelarRolagem(); }, { passive: true });
  const TECLAS_ROLAGEM = new Set(['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' ']);
  window.addEventListener('keydown', (e) => { if (TECLAS_ROLAGEM.has(e.key)) HW.cancelarRolagem(); });

  /* Troca de texto com micro-animação (contadores, subtotais, totais). */
  HW.trocarTexto = function (el, valor, { html = false } = {}) {
    if (!el) return;
    const atual = html ? el.innerHTML : el.textContent;
    if (atual === String(valor)) return;
    if (html) el.innerHTML = valor; else el.textContent = valor;
    if (HW.reduzMovimento()) return;
    el.classList.remove('is-ticking'); void el.offsetWidth; el.classList.add('is-ticking');
  };

  /* Anima a altura de um bloco entre dois estados (evita saltos de layout). */
  HW.animarAltura = function (el, de, para) {
    if (HW.reduzMovimento() || de === para || !el.animate) return;
    el.style.overflow = 'hidden';
    const a = el.animate([{ height: `${de}px` }, { height: `${para}px` }], { duration: tokenMs('--hw-dur-enter', 360), easing: curva('--hw-ease-out', 'ease-out') });
    a.onfinish = a.oncancel = () => { el.style.overflow = ''; };
  };

  /* Remoção animada: sai em fade + deslocamento e depois recolhe a altura. */
  HW.colapsar = function (el) {
    return new Promise((resolver) => {
      if (!el || !el.isConnected) { resolver(); return; }
      if (HW.reduzMovimento() || !el.animate) { el.remove(); resolver(); return; }
      const saida = tokenMs('--hw-dur-exit', 260);
      const h = el.getBoundingClientRect().height; const cs = getComputedStyle(el);
      el.style.overflow = 'hidden'; el.style.pointerEvents = 'none';
      el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-14px)' }], { duration: saida * 0.6, easing: curva('--hw-ease-in', 'ease-in'), fill: 'forwards' })
        .onfinish = () => {
          const fecha = el.animate([
            { height: `${h}px`, paddingTop: cs.paddingTop, paddingBottom: cs.paddingBottom, marginTop: cs.marginTop, marginBottom: cs.marginBottom, borderBottomWidth: cs.borderBottomWidth },
            { height: '0px', paddingTop: '0px', paddingBottom: '0px', marginTop: '0px', marginBottom: '0px', borderBottomWidth: '0px' },
          ], { duration: saida, easing: curva('--hw-ease-in-out', 'ease-in-out'), fill: 'forwards' });
          fecha.onfinish = () => { el.remove(); resolver(); };
        };
    });
  };

  /* Grade de produtos: substitui o conteúdo sem "apagar" o marketplace.
     - Cards que continuam na tela deslizam até a nova posição (FLIP).
     - Cards novos entram em sequência (fade + deslocamento vertical curto).
     - A altura anterior é mantida por alguns instantes para evitar saltos.
     opcoes.atraso: atraso inicial da entrada (ms) — usado durante a rolagem.
     opcoes.flip: false para trocas de layout (grade ↔ lista). */
  HW.renderizarGrade = function (grade, html, { atraso = 0, flip = true } = {}) {
    const reduz = HW.reduzMovimento() || !grade.animate;
    const antes = new Map();
    if (flip && !reduz && !grade.hidden) HW.qsa('[data-produto]', grade).forEach((c) => antes.set(c.dataset.produto, c.getBoundingClientRect()));
    const alturaAntes = grade.hidden ? 0 : grade.offsetHeight;
    grade.innerHTML = html;
    if (reduz) return;

    const passo = tokenMs('--hw-stagger', 38); const entrada = tokenMs('--hw-dur-enter', 360);
    let k = 0;
    HW.qsa('[data-produto]', grade).forEach((card) => {
      const r0 = antes.get(card.dataset.produto);
      if (r0) {
        const r1 = card.getBoundingClientRect(); const dx = r0.left - r1.left; const dy = r0.top - r1.top;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) card.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: entrada * 1.15, easing: curva('--hw-ease-out', 'ease-out') });
        return;
      }
      card.style.setProperty('--d', `${atraso + Math.min(k, 9) * passo}ms`); k += 1;
      card.classList.add('is-entering');
      card.addEventListener('animationend', () => { card.classList.remove('is-entering'); card.style.removeProperty('--d'); }, { once: true });
    });

    // Mantém a altura anterior durante a troca e libera suavemente
    const alturaDepois = grade.offsetHeight;
    clearTimeout(grade._liberar);
    if (alturaDepois < alturaAntes) {
      grade.style.transition = 'none'; grade.style.minHeight = `${alturaAntes}px`;
      grade._liberar = setTimeout(() => {
        grade.style.transition = `min-height ${tokenMs('--hw-dur-drawer', 420)}ms ${curva('--hw-ease-in-out', 'ease-in-out')}`;
        grade.style.minHeight = '0px';
        grade._liberar = setTimeout(() => { grade.style.transition = ''; grade.style.minHeight = ''; }, tokenMs('--hw-dur-drawer', 420) + 40);
      }, atraso + entrada + 260);
    } else { grade.style.minHeight = ''; }
  };

  montarLayout();
  HW.observarRevelacao();
})();
