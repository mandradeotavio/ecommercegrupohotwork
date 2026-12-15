/* ==========================================================================
   carrinho.js — estado do carrinho (localStorage), contador do header,
   mini carrinho lateral, notificação e página carrinho.html
   --------------------------------------------------------------------------
   Persistência: apenas dados NÃO pessoais.
     localStorage["hotwork.cotacao.v1"] =
       { v: 1, itens: [{ id, opcoes: { [nome]: valor }, qtd, obs }] }
   PONTO DE INTEGRAÇÃO: trocar ler()/gravar() por chamadas à API de carrinho
   ou cotação quando houver backend; a interface pública (HW.carrinho.*)
   pode ser mantida.
   ========================================================================== */
(function () {
  'use strict';
  const HW = window.HW;
  const CHAVE = 'hotwork.cotacao.v1';
  const QTD_MAX = 9999;

  /* ---- Estado --------------------------------------------------------- */
  const limparQtd = (n) => Math.min(QTD_MAX, Math.max(1, Math.floor(Number(n)) || 1));
  const chaveLinha = (id, opcoes) => id + '::' + JSON.stringify(Object.keys(opcoes || {}).sort().map((k) => [k, opcoes[k]]));

  function sanear(bruto) {
    if (!bruto || typeof bruto !== 'object' || bruto.v !== 1 || !Array.isArray(bruto.itens)) return { v: 1, itens: [] };
    const visto = new Map();
    bruto.itens.forEach((it) => {
      if (!it || typeof it.id !== 'string' || !it.id) return;
      const opcoes = {};
      if (it.opcoes && typeof it.opcoes === 'object' && !Array.isArray(it.opcoes)) {
        Object.keys(it.opcoes).forEach((k) => { if (typeof it.opcoes[k] === 'string' && it.opcoes[k]) opcoes[String(k)] = it.opcoes[k]; });
      }
      const item = { id: it.id, opcoes, qtd: limparQtd(it.qtd), obs: typeof it.obs === 'string' ? it.obs.slice(0, 600) : '' };
      const k = chaveLinha(item.id, item.opcoes);
      if (visto.has(k)) visto.get(k).qtd = limparQtd(visto.get(k).qtd + item.qtd); else visto.set(k, item);
    });
    return { v: 1, itens: Array.from(visto.values()) };
  }

  let catalogo = null; // preenchido após a carga de produtos.json
  let estado = sanear(HW.armazenar.ler(CHAVE));
  const ouvintes = new Set();
  function gravar(origem) {
    HW.armazenar.gravar(CHAVE, estado);
    ouvintes.forEach((fn) => fn(origem || 'local'));
  }

  HW.carrinho = {
    itens: () => estado.itens.map((it) => ({ ...it, chave: chaveLinha(it.id, it.opcoes) })),
    linhas: () => estado.itens.length,
    unidades: () => estado.itens.reduce((s, it) => s + it.qtd, 0),
    aoMudar(fn) { ouvintes.add(fn); return () => ouvintes.delete(fn); },
    adicionar(id, opcoes = {}, qtd = 1) {
      const k = chaveLinha(id, opcoes);
      const existente = estado.itens.find((it) => chaveLinha(it.id, it.opcoes) === k);
      if (existente) existente.qtd = limparQtd(existente.qtd + limparQtd(qtd));
      else estado.itens.push({ id, opcoes: { ...opcoes }, qtd: limparQtd(qtd), obs: '' });
      gravar('adicionar');
      return k;
    },
    definirQtd(chave, qtd) {
      const it = estado.itens.find((x) => chaveLinha(x.id, x.opcoes) === chave);
      if (it) { it.qtd = limparQtd(qtd); gravar('quantidade'); }
    },
    definirObs(chave, obs) {
      const it = estado.itens.find((x) => chaveLinha(x.id, x.opcoes) === chave);
      if (it) { it.obs = String(obs || '').slice(0, 600); HW.armazenar.gravar(CHAVE, estado); }
    },
    remover(chave) {
      estado.itens = estado.itens.filter((x) => chaveLinha(x.id, x.opcoes) !== chave);
      gravar('remover');
    },
    limpar() { estado = { v: 1, itens: [] }; gravar('limpar'); },
    /* Remove itens cujo produto não existe mais no catálogo */
    conciliar(catalogo) {
      const antes = estado.itens.length;
      estado.itens = estado.itens.filter((it) => catalogo.obter(it.id));
      if (estado.itens.length !== antes) gravar('conciliar');
    },
    /* Valores: preço unitário vem do catálogo (produto.comercial.preco).
       As opções de configuração não alteram o preço neste protótipo. */
    subtotal(it) { const p = catalogo && catalogo.obter(it.id); const v = HW.precoDe(p); return v == null ? 0 : Math.round(v * it.qtd * 100) / 100; },
    total() { return Math.round(estado.itens.reduce((s, it) => s + this.subtotal(it), 0) * 100) / 100; },
    qtdDoProduto(id) { return estado.itens.filter((it) => it.id === id).reduce((s, it) => s + it.qtd, 0); },
    textoConfig(opcoes) { return Object.keys(opcoes || {}).map((k) => `${k}: ${opcoes[k]}`).join(' · '); },
  };

  // Sincroniza abas diferentes do navegador
  window.addEventListener('storage', (e) => {
    if (e.key !== CHAVE) return;
    estado = sanear(HW.armazenar.ler(CHAVE));
    ouvintes.forEach((fn) => fn('externo'));
  });

  /* ---- Contador do header --------------------------------------------- */
  function atualizarContador(origem) {
    const n = HW.carrinho.unidades();
    HW.qsa('[data-contador]').forEach((el) => {
      el.textContent = n > 999 ? '999+' : String(n);
      el.dataset.vazio = String(n === 0);
      if ((origem === 'adicionar' || origem === 'quantidade') && !HW.reduzMovimento()) { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
    });
    // o botão do carrinho no header recebe um breve anel de confirmação
    if (origem === 'adicionar' && !HW.reduzMovimento()) HW.qsa('.hw-cart-btn, .mk-cart').forEach((b) => { b.classList.remove('is-pulsing'); void b.offsetWidth; b.classList.add('is-pulsing'); });
    HW.qsa('[data-total-carrinho]').forEach((el) => HW.trocarTexto(el, HW.moeda(catalogo ? HW.carrinho.total() : 0)));
    HW.marcarNoCarrinho();
    HW.qsa('[data-abrir-carrinho]').forEach((b) => b.setAttribute('aria-label', n ? `Abrir meu carrinho — ${HW.plural(n, 'item', 'itens')}` : 'Abrir meu carrinho — vazio'));
  }

  /* Indicador de produto já adicionado, nos cards */
  HW.marcarNoCarrinho = function (raiz = document, { inicial = false } = {}) {
    HW.qsa('[data-no-carrinho]', raiz).forEach((el) => {
      const n = HW.carrinho.qtdDoProduto(el.dataset.noCarrinho);
      if (!inicial && el.hidden && n > 0) { el.classList.remove('is-new'); void el.offsetWidth; el.classList.add('is-new'); }
      el.hidden = n === 0; el.textContent = n ? `No carrinho · ${n}` : '';
      const card = el.closest('.p-card'); if (card) card.classList.toggle('is-in-cart', n > 0);
    });
  };

  /* ---- Controle de quantidade (marcação compartilhada) ----------------- */
  HW.qtdHTML = (valor, rotulo, classe = '') => `
    <div class="hw-qty ${classe}" data-qtd role="group" aria-label="${HW.esc(rotulo)}">
      <button type="button" data-qtd-menos aria-label="Diminuir quantidade"${valor <= 1 ? ' disabled' : ''}>−</button>
      <input type="number" inputmode="numeric" min="1" max="${QTD_MAX}" step="1" value="${valor}" aria-label="Quantidade">
      <button type="button" data-qtd-mais aria-label="Aumentar quantidade">+</button>
    </div>`;
  HW.ligarQtd = function (raiz, aoMudar) {
    raiz.addEventListener('click', (e) => {
      const botao = e.target.closest('[data-qtd-menos],[data-qtd-mais]'); if (!botao) return;
      const caixa = botao.closest('[data-qtd]'); const input = HW.qs('input', caixa);
      const novo = limparQtd(Number(input.value) + (botao.hasAttribute('data-qtd-mais') ? 1 : -1));
      input.value = novo; HW.qs('[data-qtd-menos]', caixa).disabled = novo <= 1;
      aoMudar(caixa, novo);
    });
    raiz.addEventListener('change', (e) => {
      const input = e.target.closest('[data-qtd] input'); if (!input) return;
      const novo = limparQtd(input.value); input.value = novo;
      HW.qs('[data-qtd-menos]', input.closest('[data-qtd]')).disabled = novo <= 1;
      aoMudar(input.closest('[data-qtd]'), novo);
    });
  };

  /* ---- Notificação ----------------------------------------------------- */
  let regiao = null;
  HW.notificar = function ({ titulo, texto, produto }) {
    if (!regiao) {
      regiao = document.createElement('div');
      regiao.className = 'hw-toast-region'; regiao.setAttribute('role', 'status'); regiao.setAttribute('aria-live', 'polite');
      document.body.appendChild(regiao);
    }
    HW.qsa('.hw-toast', regiao).forEach((t) => t.remove());
    const img = produto && HW.imagemProduto(produto);
    const el = document.createElement('div');
    el.className = 'hw-toast';
    el.innerHTML = `
      <div class="hw-toast__media"${img ? ` style="--fundo:${HW.esc(img.fundo)}"` : ''}>${img ? `<img src="${HW.esc(img.thumb)}" alt="" width="56" height="56">` : ''}</div>
      <div>
        <p class="hw-toast__title">${HW.esc(titulo)}</p>
        ${texto ? `<p class="hw-toast__text">${HW.esc(texto)}</p>` : ''}
        <div class="hw-toast__actions">
          <button type="button" data-toast-fechar>Continuar navegando</button>
          <a href="carrinho.html">Ver carrinho</a>
        </div>
      </div>
      <button type="button" class="hw-toast__close" data-toast-fechar aria-label="Fechar notificação">×</button>`;
    regiao.appendChild(el);
    let timer;
    const sair = () => { clearTimeout(timer); el.classList.add('is-leaving'); setTimeout(() => el.remove(), 320); };
    const armar = () => { clearTimeout(timer); timer = setTimeout(sair, 6000); };
    el.addEventListener('click', (e) => { if (e.target.closest('[data-toast-fechar]')) sair(); });
    el.addEventListener('mouseenter', () => clearTimeout(timer)); el.addEventListener('mouseleave', armar);
    el.addEventListener('focusin', () => clearTimeout(timer)); el.addEventListener('focusout', armar);
    armar();
  };

  /* Adição com feedback — usada pelos cards e pela página de produto */
  HW.adicionarComFeedback = function (produto, opcoes = {}, qtd = 1) {
    HW.carrinho.adicionar(produto.id, opcoes, qtd);
    const cfg = HW.carrinho.textoConfig(opcoes);
    HW.notificar({ titulo: 'Produto adicionado ao carrinho.', texto: `${qtd > 1 ? qtd + ' × ' : ''}${produto.nome}${cfg ? ' — ' + cfg : ''}`, produto });
  };

  /* ---- Mini carrinho lateral ------------------------------------------- */
  let drawer = null;
  function criarDrawer() {
    drawer = document.createElement('aside');
    drawer.className = 'hw-drawer'; drawer.id = 'hw-mini-carrinho';
    drawer.setAttribute('role', 'dialog'); drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-labelledby', 'hw-mini-titulo'); drawer.setAttribute('aria-hidden', 'true'); drawer.setAttribute('inert', '');
    drawer.innerHTML = `
      <div class="hw-drawer__head">
        <div>
          <p class="hw-label" data-mini-contagem>Carrinho</p>
          <h2 class="hw-drawer__title" id="hw-mini-titulo">Meu carrinho</h2>
        </div>
        <button type="button" class="hw-icon-btn" data-fechar-painel aria-label="Fechar meu carrinho">${HW.icones.fechar}</button>
      </div>
      <div class="hw-drawer__body" data-mini-corpo></div>
      <div class="hw-drawer__foot" data-mini-rodape></div>`;
    document.body.appendChild(drawer);
    drawer.addEventListener('click', (e) => {
      if (e.target.closest('[data-fechar-painel]')) { HW.painel.fechar(); return; }
      const rem = e.target.closest('[data-remover]');
      if (rem) { const alvo = HW.qs('[data-fechar-painel]', drawer); if (alvo) alvo.focus(); HW.carrinho.remover(rem.dataset.remover); }
    });
    HW.ligarQtd(drawer, (caixa, novo) => HW.carrinho.definirQtd(caixa.closest('[data-linha]').dataset.linha, novo));
  }

  function desenharDrawer(origem) {
    if (!drawer || !catalogo) return;
    const itens = HW.carrinho.itens(); const corpo = HW.qs('[data-mini-corpo]', drawer); const rodape = HW.qs('[data-mini-rodape]', drawer);
    // Remoção: totais atualizados na hora; o item sai com animação e a lista não é redesenhada
    if (origem === 'remover') {
      const chaves = new Set(itens.map((it) => it.chave));
      const saindo = HW.qsa('[data-linha]', corpo).filter((li) => !chaves.has(li.dataset.linha));
      if (saindo.length) {
        Promise.all(saindo.map((li) => HW.colapsar(li))).then(() => { if (!HW.carrinho.linhas()) desenharDrawer(); });
        if (itens.length) { atualizarRodape(); return; }
        return;
      }
    }
    if (!itens.length) {
      corpo.innerHTML = `<div class="hw-empty is-entering"><div class="hw-empty__icon">${HW.icones.cotacao}</div>
        <h3>Seu carrinho está vazio.</h3><p>Adicione produtos do catálogo para iniciar a compra.</p>
        <a class="hw-link" href="index.html#catalogo" data-fechar-painel>Ver produtos ${HW.icones.seta}</a></div>`;
      rodape.hidden = true; return;
    }
    rodape.hidden = false;
    // Atualização de quantidade não redesenha a lista (preserva o foco no controle)
    if (origem === 'quantidade' && HW.qsa('[data-linha]', corpo).length === itens.length) {
      itens.forEach((it) => {
        const li = HW.qsa('[data-linha]', corpo).find((n) => n.dataset.linha === it.chave); if (!li) return;
        const input = HW.qs('input', li); if (document.activeElement !== input) input.value = it.qtd;
        HW.qs('[data-qtd-menos]', li).disabled = it.qtd <= 1;
        HW.trocarTexto(HW.qs('[data-sub]', li), HW.moeda(HW.carrinho.subtotal(it)));
      });
    } else {
      corpo.innerHTML = '<ul>' + itens.map((it, i) => {
        const p = catalogo.obter(it.id); if (!p) return '';
        const cfg = HW.carrinho.textoConfig(it.opcoes);
        return `<li class="hw-mini-item" style="--i:${Math.min(i, 8)}" data-linha="${HW.esc(it.chave)}">
          ${HW.midiaProduto(p, 'hw-mini-item__media', 76)}
          <div>
            <span class="hw-tag hw-tag--code">ID ${HW.esc(p.codigo)} · ${HW.moeda(HW.precoDe(p))} un.</span>
            <a class="hw-mini-item__name" href="${HW.urlProduto(p)}">${HW.esc(p.nome)}</a>
            ${cfg ? `<p class="hw-mini-item__config">${HW.esc(cfg)}</p>` : ''}
            <div class="hw-mini-item__row">
              ${HW.qtdHTML(it.qtd, 'Quantidade de ' + p.nome, 'hw-qty--sm')}
              <strong class="hw-mini-item__sub" data-sub>${HW.moeda(HW.carrinho.subtotal(it))}</strong>
            </div>
            <button type="button" class="hw-remove" data-remover="${HW.esc(it.chave)}" aria-label="Remover ${HW.esc(p.nome)} do carrinho">${HW.icones.lixeira} Remover</button>
          </div>
        </li>`;
      }).join('') + '</ul>';
    }
    atualizarRodape();
  }

  /* Rodapé do mini carrinho: montado uma vez; depois só os valores mudam */
  function atualizarRodape() {
    const rodape = HW.qs('[data-mini-rodape]', drawer); const un = HW.carrinho.unidades(); const itens = HW.carrinho.linhas();
    HW.trocarTexto(HW.qs('[data-mini-contagem]', drawer), itens ? `${HW.plural(itens, 'produto', 'produtos')} · ${HW.plural(un, 'item', 'itens')}` : 'Carrinho');
    if (!HW.qs('[data-mini-total]', rodape)) {
      rodape.innerHTML = `
      <div class="hw-drawer__total"><span>Total <small data-mini-un></small></span><strong data-mini-total></strong></div>
      <p class="hw-price-note">Preços ilustrativos — protótipo.</p>
      <a class="hw-btn hw-btn--primary hw-btn--block" href="finalizar-cotacao.html">Finalizar compra ${HW.icones.seta}</a>
      <a class="hw-btn hw-btn--outline hw-btn--block" href="carrinho.html">Ver carrinho ${HW.icones.setaDiagonal}</a>`;
    }
    HW.qs('[data-mini-un]', rodape).textContent = HW.plural(un, 'item', 'itens');
    HW.trocarTexto(HW.qs('[data-mini-total]', rodape), HW.moeda(HW.carrinho.total()));
  }

  HW.abrirCarrinho = function () {
    if (!drawer) criarDrawer();
    desenharDrawer();
    HW.painel.abrir(drawer, { foco: '[data-fechar-painel]' });
  };

  /* ---- Página carrinho.html -------------------------------------------- */
  function paginaCarrinho(raiz) {
    const desenhar = (origem) => {
      const itens = HW.carrinho.itens(); const un = HW.carrinho.unidades();
      if (!itens.length) {
        raiz.innerHTML = `<div class="hw-empty hw-empty--center"><div class="hw-empty__icon">${HW.icones.cotacao}</div>
          <h3>Seu carrinho está vazio.</h3>
          <p>Selecione produtos no catálogo para iniciar a compra. Os itens ficam salvos neste navegador.</p>
          <a class="hw-btn hw-btn--primary" href="index.html#catalogo">Ver produtos ${HW.icones.seta}</a></div>`;
        return;
      }
      if (origem === 'remover' && HW.qs('.cart__layout', raiz)) {
        const chaves = new Set(itens.map((it) => it.chave));
        HW.qsa('[data-linha]', raiz).filter((li) => !chaves.has(li.dataset.linha)).forEach((li) => {
          HW.colapsar(li).then(() => { if (!HW.carrinho.linhas()) desenhar(); });
        });
        if (!itens.length) return;
      }
      if (!itens.length) {
        raiz.innerHTML = `<div class="hw-empty hw-empty--center is-entering"><div class="hw-empty__icon">${HW.icones.cotacao}</div>
          <h3>Seu carrinho está vazio.</h3>
          <p>Selecione produtos no catálogo para iniciar a compra. Os itens ficam salvos neste navegador.</p>
          <a class="hw-btn hw-btn--primary" href="index.html#catalogo">Ver produtos ${HW.icones.seta}</a></div>`;
        return;
      }
      if ((origem === 'quantidade' || origem === 'remover') && HW.qs('.cart__layout', raiz)) {
        itens.forEach((it) => {
          const li = HW.qsa('[data-linha]', raiz).find((n) => n.dataset.linha === it.chave); if (!li) return;
          const input = HW.qs('[data-qtd] input', li); if (document.activeElement !== input) input.value = it.qtd;
          HW.qs('[data-qtd-menos]', li).disabled = it.qtd <= 1;
          HW.trocarTexto(HW.qs('[data-sub]', li), HW.moeda(HW.carrinho.subtotal(it)));
        });
        HW.trocarTexto(HW.qs('[data-resumo-linhas]', raiz), itens.length);
        HW.trocarTexto(HW.qs('[data-resumo-unidades]', raiz), un);
        HW.qsa('[data-total]', raiz).forEach((n) => HW.trocarTexto(n, HW.moeda(HW.carrinho.total())));
        return;
      }
      raiz.innerHTML = `
        <div class="cart__layout">
          <section aria-label="Produtos no carrinho">
            <ul class="cart-list">${itens.map((it) => {
              const p = catalogo.obter(it.id); if (!p) return '';
              const cfg = [...Object.keys(it.opcoes).map((k) => `${HW.esc(k)}: <b>${HW.esc(it.opcoes[k])}</b>`),
                ...p.opcoes.filter((o) => !it.opcoes[o.nome]).map((o) => `${HW.esc(o.nome)}: a definir`)].join(' · ');
              const idObs = 'obs-' + btoa(unescape(encodeURIComponent(it.chave))).replace(/[^a-z0-9]/gi, '').slice(-16);
              return `<li class="cart-item" data-linha="${HW.esc(it.chave)}">
                <a class="cart-item__media" href="${HW.urlProduto(p)}" style="--fundo:${HW.esc((HW.imagemProduto(p) || {}).fundo || '#f5f7f6')}" tabindex="-1" aria-hidden="true">
                  ${HW.imagemProduto(p) ? `<img src="${HW.esc(HW.imagemProduto(p).thumb)}" alt="" width="120" height="120" loading="lazy">` : ''}
                </a>
                <div>
                  <span class="hw-tag hw-tag--code">ID ${HW.esc(p.codigo)} · ${HW.esc(p.categoria.nome)}</span>
                  <a class="cart-item__name" href="${HW.urlProduto(p)}">${HW.esc(p.nome)}</a>
                  ${cfg ? `<p class="cart-item__config">${cfg}</p>` : ''}
                  <p class="cart-item__unit">${HW.moeda(HW.precoDe(p))} <span>preço unitário</span></p>
                  <details class="cart-item__obs"${it.obs ? ' open' : ''}>
                    <summary>Observações técnicas</summary>
                    <label class="hw-sr-only" for="${idObs}">Observações técnicas para ${HW.esc(p.nome)}</label>
                    <textarea class="hw-textarea" id="${idObs}" data-obs maxlength="600" placeholder="Ex.: comprimento, tensão de trabalho ou norma aplicável.">${HW.esc(it.obs)}</textarea>
                  </details>
                </div>
                <div class="cart-item__controls">
                  <strong class="cart-item__sub" data-sub aria-label="Subtotal">${HW.moeda(HW.carrinho.subtotal(it))}</strong>
                  ${HW.qtdHTML(it.qtd, 'Quantidade de ' + p.nome)}
                  <button type="button" class="hw-remove" data-remover="${HW.esc(it.chave)}" aria-label="Remover ${HW.esc(p.nome)} do carrinho">${HW.icones.lixeira} Remover</button>
                </div>
              </li>`;
            }).join('')}</ul>
            <div class="cart__actions">
              <a class="hw-link hw-link--back" href="index.html#catalogo">Continuar comprando ${HW.icones.setaVoltar}</a>
              <button type="button" class="hw-remove" data-limpar>${HW.icones.lixeira} Esvaziar carrinho</button>
            </div>
          </section>
          <aside class="summary" aria-labelledby="cart-resumo-titulo">
            <h2 class="summary__kicker" id="cart-resumo-titulo">Resumo do pedido</h2>
            <dl class="summary__lines">
              <div><dt>Subtotal · <span data-resumo-unidades>${un}</span> ${un === 1 ? 'item' : 'itens'} em <span data-resumo-linhas>${itens.length}</span> ${itens.length === 1 ? 'produto' : 'produtos'}</dt><dd data-total>${HW.moeda(HW.carrinho.total())}</dd></div>
              <div><dt>Frete</dt><dd class="is-muted">Calculado no checkout</dd></div>
            </dl>
            <p class="summary__total"><span>Total</span><b data-total>${HW.moeda(HW.carrinho.total())}</b></p>
            <a class="hw-btn hw-btn--primary hw-btn--block" href="finalizar-cotacao.html">Finalizar compra ${HW.icones.seta}</a>
            <p class="hw-price-note">Preços ilustrativos para fins de prototipagem.</p>
          </aside>
        </div>`;
    };
    raiz.addEventListener('click', (e) => {
      const rem = e.target.closest('[data-remover]');
      if (rem) {
        // foco vai para o próximo item (ou para "Continuar comprando") antes de o atual sair
        const li = rem.closest('.cart-item'); const vizinho = li && (li.nextElementSibling || li.previousElementSibling);
        const destino = (vizinho && HW.qs('.cart-item__name', vizinho)) || HW.qs('.cart__actions .hw-link', raiz);
        if (destino) destino.focus({ preventScroll: true });
        HW.carrinho.remover(rem.dataset.remover);
        return;
      }
      if (e.target.closest('[data-limpar]')) HW.carrinho.limpar();
    });
    raiz.addEventListener('input', (e) => {
      const obs = e.target.closest('[data-obs]'); if (obs) HW.carrinho.definirObs(obs.closest('[data-linha]').dataset.linha, obs.value);
    });
    HW.ligarQtd(raiz, (caixa, novo) => HW.carrinho.definirQtd(caixa.closest('[data-linha]').dataset.linha, novo));
    HW.carrinho.aoMudar(desenhar);
    desenhar();
  }

  /* ---- Inicialização --------------------------------------------------- */
  atualizarContador();
  HW.carrinho.aoMudar(atualizarContador);
  HW.carrinho.aoMudar((origem) => desenharDrawer(origem));

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-abrir-carrinho]')) { e.preventDefault(); HW.abrirCarrinho(); return; }
    // Adição rápida a partir dos cards (catálogo e relacionados)
    const add = e.target.closest('[data-adicionar]');
    if (add && catalogo) {
      const p = catalogo.obter(add.dataset.adicionar); if (!p) return;
      // feedback imediato no botão, antes da notificação
      const rotulo = HW.qs('span', add);
      if (rotulo && !add.dataset.rotulo) add.dataset.rotulo = rotulo.textContent;
      if (!add.classList.contains('is-added')) { const svg = HW.qs('svg', add); if (svg) svg.outerHTML = HW.icones.check; }
      add.classList.remove('is-added'); void add.offsetWidth; add.classList.add('is-added');
      if (rotulo) rotulo.textContent = 'Adicionado';
      clearTimeout(add._restaurar);
      add._restaurar = setTimeout(() => {
        add.classList.remove('is-added'); if (rotulo) rotulo.textContent = add.dataset.rotulo;
        const s = HW.qs('svg', add); if (s) s.outerHTML = HW.icones.cotacao;
      }, 1700);
      HW.adicionarComFeedback(p, {}, 1);
    }
  });

  HW.carregarCatalogo().then((c) => {
    catalogo = c;
    HW.carrinho.conciliar(c);
    atualizarContador();
    const pag = HW.qs('[data-pagina-carrinho]'); if (pag) paginaCarrinho(pag);
    desenharDrawer();
  }).catch(() => { HW.erroCatalogo(HW.qs('[data-pagina-carrinho]')); });
})();
