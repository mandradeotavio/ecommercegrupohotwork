/* ==========================================================================
   produto.js — página individual (produto.html?id=<identificador único>)
   Galeria + lightbox, opções, quantidade, abas técnicas e relacionados.
   Todo o conteúdo vem de assets/data/produtos.json.
   ========================================================================== */
(function () {
  'use strict';
  const HW = window.HW;
  const raiz = HW.qs('[data-pagina-produto]'); if (!raiz) return;
  const CHAVE_RETORNO = 'hotwork.catalogo.retorno';

  const id = new URLSearchParams(location.search).get('id') || '';
  const retorno = HW.armazenar.ler(CHAVE_RETORNO, sessionStorage);
  const urlVoltar = 'index.html' + (retorno && retorno.qs ? `?${retorno.qs}` : '') + '#catalogo';

  function naoEncontrado() {
    document.title = 'Produto não encontrado | Grupo Hotwork';
    raiz.innerHTML = `<section class="hw-page-head"><div class="hw-container">
      <nav class="hw-breadcrumb" aria-label="Trilha de navegação"><ol><li><a href="#" data-demo>Home</a></li><li><a href="index.html">Produtos</a></li><li><span aria-current="page">Não encontrado</span></li></ol></nav>
      <h1 class="hw-display hw-h2">Produto não encontrado.</h1></div></section>
      <div class="hw-container" style="padding-block:56px 96px"><div class="hw-empty hw-empty--center"><div class="hw-empty__icon">${HW.icones.busca}</div>
      <h3>Não localizamos este produto no catálogo.</h3><p>O endereço pode estar incompleto ou o item pode ter sido removido. Consulte o catálogo completo.</p>
      <a class="hw-btn hw-btn--primary" href="index.html#catalogo">Ver produtos ${HW.icones.seta}</a></div></div>`;
  }

  /* ---- Relacionados: mesma categoria, priorizando relação técnica -------
     (mesmo tipo de produto, mesma aplicação ou facetas técnicas em comum). */
  function relacionados(p, todos) {
    const comuns = (a, b) => a.filter((x) => b.includes(x)).length;
    return todos.filter((o) => o.id !== p.id).map((o) => {
      let pontos = 0;
      if (o.categoria.slug === p.categoria.slug) pontos += 3;
      if (o.tipo === p.tipo) pontos += 4;
      pontos += 2 * comuns(o.facetas.aplicacao, p.facetas.aplicacao);
      pontos += comuns(o.facetas.material, p.facetas.material) + comuns(o.facetas.sinal, p.facetas.sinal) + comuns(o.facetas.corrente, p.facetas.corrente);
      pontos += comuns(o.marcasReferencia, p.marcasReferencia);
      return { o, pontos };
    }).filter((x) => x.pontos >= 3).sort((a, b) => b.pontos - a.pontos || a.o.ordem - b.o.ordem).slice(0, 4).map((x) => x.o);
  }

  function desenhar(p, catalogo) {
    document.title = `${p.nome} — ID ${p.codigo} | Produtos | Grupo Hotwork`;
    const desc = HW.qs('meta[name="description"]'); if (desc) desc.content = p.resumo;
    const fotos = p.imagens; const varias = fotos.length > 1;
    const urlCategoria = `index.html?cat=${encodeURIComponent(p.categoria.slug)}#catalogo`;
    const rel = relacionados(p, catalogo.produtos);
    const paragrafos = p.descricao.split(/\n+/).map((t) => `<p class="pd-tech__text">${HW.esc(t)}</p>`).join('');

    const essenciais = (p.destaques.length ? p.destaques : p.especificacoes).slice(0, 3);
    raiz.innerHTML = `
    <div class="pd">
      <!-- Fotografia em meia tela -->
      <div class="pd-stage" style="--fundo:${HW.esc(fotos[0] ? fotos[0].fundo : '#f5f7f6')}" data-palco>
        ${fotos.length ? `<button type="button" class="pd-gallery__main" data-ampliar aria-label="Ampliar fotografia">
          <img src="${HW.esc(fotos[0].src)}" alt="${HW.esc(fotos[0].alt)}" width="${fotos[0].largura}" height="${fotos[0].altura}" fetchpriority="high" data-foto-principal>
          <span class="pd-gallery__zoom" aria-hidden="true">${HW.icones.zoom} Ampliar</span>
        </button>` : `<div class="pd-gallery__main" style="cursor:default"><span class="hw-tag" style="color:#52646b">Imagem indisponível</span></div>`}
        ${varias ? `<p class="pd-gallery__count" data-foto-contador aria-hidden="true">1 / ${fotos.length}</p>
        <div class="pd-gallery__thumbs" role="group" aria-label="Fotografias do produto">${fotos.map((f, i) => `
          <button type="button" data-foto="${i}" aria-pressed="${i === 0}" aria-label="Exibir fotografia ${i + 1} de ${fotos.length}" style="--fundo:${HW.esc(f.fundo)}"><img src="${HW.esc(f.thumb)}" alt="" width="60" height="60"></button>`).join('')}</div>` : ''}
      </div>

      <!-- Essencial -->
      <div class="pd-info">
        <div class="pd-info__top">
          <nav class="hw-breadcrumb" aria-label="Trilha de navegação"><ol>
            <li><a href="#" data-demo>Home</a></li>
            <li><a href="index.html">Produtos</a></li>
            <li><a href="${urlCategoria}">${HW.esc(p.categoria.nome)}</a></li>
            <li><span aria-current="page" class="hw-sr-only">${HW.esc(p.nome)}</span></li>
          </ol></nav>
          <a class="hw-link hw-link--back" href="${HW.esc(urlVoltar)}">Voltar para produtos ${HW.icones.setaVoltar}</a>
        </div>

        <p class="pd-info__meta"><b>ID ${HW.esc(p.codigo)}</b><span>${HW.esc(p.tipo)}</span></p>
        <h1>${HW.esc(p.nome)}</h1>
        <p class="pd-info__resumo">${HW.esc(p.resumo)}</p>

        <ul class="pd-essential" aria-label="Principais especificações">${essenciais.map((s) => `<li><span>${HW.esc(s.rotulo || 'Especificação')}</span><b>${HW.esc(s.valor)}</b></li>`).join('')}</ul>
        <a class="pd-more" href="#ficha" data-ir-aba="especificacoes">Ficha técnica completa <span aria-hidden="true">↓</span></a>

        ${p.opcoes.length ? `<form class="pd-options" data-opcoes aria-label="Opções informadas no catálogo">
          ${p.opcoes.map((o, i) => `<fieldset class="pd-option">
            <legend>${HW.esc(o.nome)}<span data-escolha="${i}">a definir</span></legend>
            <div class="pd-option__list">
              <label><input type="radio" name="op-${i}" value="" checked><span>A definir</span></label>
              ${o.valores.map((v) => `<label><input type="radio" name="op-${i}" value="${HW.esc(v)}"><span>${HW.esc(v)}</span></label>`).join('')}
            </div></fieldset>`).join('')}
        </form>` : ''}

        <div class="pd-buy" id="comprar">
          <div class="pd-buy__price">${HW.precoHTML(HW.precoDe(p), 'hw-price pd-price')}<span class="hw-price-note">Preço unitário · ilustrativo</span></div>
          <div class="pd-buy__row">
            ${HW.qtdHTML(1, 'Quantidade')}
            <button type="button" class="hw-btn hw-btn--primary hw-btn--block" data-add-produto>Adicionar ao carrinho ${HW.icones.cotacao}</button>
          </div>
          <div class="pd-buy__sub">
            <button type="button" class="hw-btn hw-btn--outline hw-btn--block" data-orcar-produto>Comprar agora ${HW.icones.seta}</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Ficha técnica: informação completa, em divulgação progressiva -->
    <section class="pd-tech" id="ficha" aria-labelledby="tecnico-titulo">
      <div class="hw-container pd-tech__grid">
        <div>
          <h2 class="hw-display" id="tecnico-titulo">Ficha<span>técnica.</span></h2>
          <dl class="pd-tech__facts">
            <div><dt>Código</dt><dd>ID ${HW.esc(p.codigo)}</dd></div>
            <div><dt>Categoria</dt><dd><a href="${urlCategoria}">${HW.esc(p.categoria.nome)}</a></dd></div>
            ${p.marcasReferencia.length ? `<div><dt>Fabricante de referência</dt><dd>${HW.esc(p.marcasReferencia.join(' · '))}</dd></div>` : ''}
            <div><dt>Sugestão de NCM</dt><dd>${HW.esc(p.ncm)}</dd></div>
          </dl>
        </div>
        <div class="hw-tabs" data-abas>
          <div class="hw-tabs__list" role="tablist" aria-label="Informações técnicas do produto">
            ${[['descricao', 'Descrição técnica'], ['especificacoes', 'Atributos e especificações'], ['aplicacao', 'Aplicação'], ['comercial', 'Informações comerciais']].map(([k, t], i) => `
              <button type="button" class="hw-tabs__tab" role="tab" id="aba-${k}" aria-controls="painel-${k}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t}</button>`).join('')}
          </div>
          <div class="hw-tabs__panel" role="tabpanel" id="painel-descricao" aria-labelledby="aba-descricao" tabindex="0">${paragrafos}</div>
          <div class="hw-tabs__panel" role="tabpanel" id="painel-especificacoes" aria-labelledby="aba-especificacoes" tabindex="0" hidden>
            <table class="hw-spec-table">
              <caption class="hw-sr-only">Atributos e especificações de ${HW.esc(p.nome)}</caption>
              <tbody>${p.especificacoes.map((s) => `<tr><th scope="row">${HW.esc(s.rotulo || '—')}</th><td>${HW.esc(s.valor)}</td></tr>`).join('')}</tbody>
            </table>
            ${p.modelosReferencia.length ? `<h3 class="pd-sub">Modelos de referência</h3>
              <ul class="pd-refs">${p.modelosReferencia.map((m) => `<li>${HW.esc(m)}</li>`).join('')}</ul>
              <p class="pd-small">Referências citadas no catálogo técnico. Não representam estoque nem variações comerciais confirmadas.</p>` : ''}
            ${p.notas.length ? `<h3 class="pd-sub">Observações de conferência</h3><ul class="pd-notes">${p.notas.map((n) => `<li>${HW.esc(n)}</li>`).join('')}</ul>` : ''}
          </div>
          <div class="hw-tabs__panel" role="tabpanel" id="painel-aplicacao" aria-labelledby="aba-aplicacao" tabindex="0" hidden>
            <p class="pd-tech__text">${HW.esc(p.aplicacao)}</p>
          </div>
          <div class="hw-tabs__panel" role="tabpanel" id="painel-comercial" aria-labelledby="aba-comercial" tabindex="0" hidden>
            <table class="hw-spec-table">
              <caption class="hw-sr-only">Informações comerciais de ${HW.esc(p.nome)}</caption>
              <tbody>
                <tr><th scope="row">Nome internacional</th><td lang="en">${HW.esc(p.nomeInternacional)}</td></tr>
                <tr><th scope="row">Código do produto</th><td>ID ${HW.esc(p.codigo)}</td></tr>
                <tr><th scope="row">Sugestão de NCM</th><td>${HW.esc(p.ncm)}</td></tr>
                <tr><th scope="row">Preço unitário</th><td>${HW.moeda(HW.precoDe(p))} <span class="hw-muted">(valor ilustrativo do protótipo)</span></td></tr>
              </tbody>
            </table>
            <p class="pd-small">O NCM é uma sugestão do catálogo técnico e deverá ser confirmado comercialmente antes da emissão de documentos fiscais.</p>
          </div>
        </div>
      </div>
    </section>

    ${rel.length ? `<section class="pd-related" aria-labelledby="relacionados-titulo">
      <div class="hw-container">
        <div class="pd-related__head">
          <h2 class="hw-display" id="relacionados-titulo">Relacionados</h2>
          <a class="hw-link" href="${urlCategoria}">Ver ${HW.esc(p.categoria.nome)} ${HW.icones.setaDiagonal}</a>
        </div>
        <div class="p-grid">${rel.map((o, i) => HW.cardProduto(o, i)).join('')}</div>
      </div>
    </section>` : ''}

    <div class="pd-sticky" data-cta-fixo aria-hidden="true">
      <p class="pd-sticky__name">${HW.esc(p.nome)}</p>
      <button type="button" class="hw-btn hw-btn--primary" data-add-produto tabindex="-1">${HW.moeda(HW.precoDe(p))} · Adicionar</button>
    </div>`;

    ligar(p);
  }

  function ligar(p) {
    const fotos = p.imagens; let atual = 0;
    const principal = HW.qs('[data-foto-principal]', raiz); const quadro = HW.qs('[data-palco]', raiz);

    /* ---- Galeria ---- */
    function trocar(i) {
      if (i === atual || !fotos[i]) return;
      atual = i;
      HW.qsa('[data-foto]', raiz).forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.foto) === i)));
      const cont = HW.qs('[data-foto-contador]', raiz); if (cont) cont.textContent = `${i + 1} / ${fotos.length}`;
      const aplicar = () => { principal.src = fotos[i].src; principal.alt = fotos[i].alt; quadro.style.setProperty('--fundo', fotos[i].fundo); principal.classList.remove('is-swapping'); };
      if (HW.reduzMovimento()) aplicar(); else { principal.classList.add('is-swapping'); setTimeout(aplicar, 180); }
    }
    raiz.addEventListener('click', (e) => {
      const t = e.target.closest('[data-foto]'); if (t) trocar(Number(t.dataset.foto));
      if (e.target.closest('[data-ampliar]')) abrirLightbox();
    });

    /* ---- Lightbox ---- */
    let caixa = null; let anterior = null;
    function abrirLightbox() {
      anterior = document.activeElement;
      caixa = document.createElement('div');
      caixa.className = 'hw-lightbox'; caixa.setAttribute('role', 'dialog'); caixa.setAttribute('aria-modal', 'true'); caixa.setAttribute('aria-label', `Fotografias de ${p.nome}`);
      const desenharCaixa = () => {
        const f = fotos[atual];
        caixa.innerHTML = `
          <div class="hw-lightbox__bar"><p>${HW.esc(p.nome)}${fotos.length > 1 ? ` — ${atual + 1} / ${fotos.length}` : ''}</p>
            <button type="button" class="hw-icon-btn" data-lb-fechar aria-label="Fechar ampliação (Esc)">${HW.icones.fechar}</button></div>
          <div class="hw-lightbox__stage">
            ${fotos.length > 1 ? `<button type="button" class="hw-icon-btn hw-lightbox__nav hw-lightbox__nav--prev" data-lb="-1" aria-label="Fotografia anterior">${HW.icones.setaVoltar}</button>` : ''}
            <img src="${HW.esc(f.src)}" alt="${HW.esc(f.alt)}" width="${f.largura}" height="${f.altura}">
            ${fotos.length > 1 ? `<button type="button" class="hw-icon-btn hw-lightbox__nav hw-lightbox__nav--next" data-lb="1" aria-label="Próxima fotografia">${HW.icones.seta}</button>` : ''}
          </div>
          <div class="hw-lightbox__thumbs">${fotos.length > 1 ? fotos.map((x, i) => `<button type="button" data-lb-ir="${i}" aria-current="${i === atual}" aria-label="Fotografia ${i + 1}"><img src="${HW.esc(x.thumb)}" alt="" width="56" height="56"></button>`).join('') : ''}</div>`;
      };
      const ir = (i, focar) => { trocar((i + fotos.length) % fotos.length); desenharCaixa(); const alvo = HW.qs(focar, caixa) || HW.qs('[data-lb-fechar]', caixa); alvo.focus(); };
      desenharCaixa();
      caixa.addEventListener('click', (e) => {
        if (e.target.closest('[data-lb-fechar]') || e.target.classList.contains('hw-lightbox__stage')) return fecharLightbox();
        const nav = e.target.closest('[data-lb]'); if (nav) return ir(atual + Number(nav.dataset.lb), `[data-lb="${nav.dataset.lb}"]`);
        const d = e.target.closest('[data-lb-ir]'); if (d) return ir(Number(d.dataset.lbIr), `[data-lb-ir="${d.dataset.lbIr}"]`);
      });
      caixa.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecharLightbox(); }
        else if (e.key === 'ArrowRight' && fotos.length > 1) ir(atual + 1, '[data-lb="1"]');
        else if (e.key === 'ArrowLeft' && fotos.length > 1) ir(atual - 1, '[data-lb="-1"]');
        else HW.prenderFoco(caixa, e);
      });
      document.body.appendChild(caixa); document.body.classList.add('is-locked');
      HW.qs('[data-lb-fechar]', caixa).focus();
    }
    function fecharLightbox() {
      if (!caixa) return;
      caixa.remove(); caixa = null; document.body.classList.remove('is-locked');
      if (anterior && document.contains(anterior)) anterior.focus();
    }

    /* ---- Opções e quantidade ---- */
    let qtd = 1;
    HW.ligarQtd(HW.qs('.pd-buy', raiz), (_caixa, novo) => { qtd = novo; });
    const formOpcoes = HW.qs('[data-opcoes]', raiz);
    const lerOpcoes = () => {
      const sel = {};
      if (formOpcoes) p.opcoes.forEach((o, i) => { const v = (new FormData(formOpcoes)).get(`op-${i}`); if (v) sel[o.nome] = v; });
      return sel;
    };
    if (formOpcoes) {
      formOpcoes.addEventListener('submit', (e) => e.preventDefault());
      formOpcoes.addEventListener('change', () => {
        const sel = lerOpcoes();
        p.opcoes.forEach((o, i) => { HW.qs(`[data-escolha="${i}"]`, formOpcoes).textContent = sel[o.nome] || 'a definir'; });
      });
    }
    raiz.addEventListener('click', (e) => {
      const add = e.target.closest('[data-add-produto]');
      if (add) {
        // feedback imediato; robusto a cliques repetidos
        const texto = add.firstChild;
        if (!add.dataset.rotulo) add.dataset.rotulo = texto.textContent;
        texto.textContent = 'Adicionado ';
        add.classList.remove('is-added'); void add.offsetWidth; add.classList.add('is-added');
        clearTimeout(add._restaurar);
        add._restaurar = setTimeout(() => { texto.textContent = add.dataset.rotulo; add.classList.remove('is-added'); }, 1700);
        HW.adicionarComFeedback(p, lerOpcoes(), qtd);
        return;
      }
      if (e.target.closest('[data-orcar-produto]')) {
        HW.carrinho.adicionar(p.id, lerOpcoes(), qtd);
        location.href = 'finalizar-cotacao.html';
      }
    });

    /* ---- Abas (padrão ARIA: setas, Home e End) ---- */
    const abas = HW.qsa('[role="tab"]', raiz);
    function ativar(aba, focar) {
      abas.forEach((a) => {
        const sel = a === aba; a.setAttribute('aria-selected', String(sel)); a.tabIndex = sel ? 0 : -1;
        HW.qs('#' + a.getAttribute('aria-controls')).hidden = !sel;
      });
      if (focar) aba.focus();
      aba.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    abas.forEach((a, i) => {
      a.addEventListener('click', () => ativar(a));
      a.addEventListener('keydown', (e) => {
        const mapa = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 };
        if (!(e.key in mapa)) return;
        e.preventDefault(); ativar(abas[(mapa[e.key] + abas.length) % abas.length], true);
      });
    });
    HW.qsa('[data-ir-aba]', raiz).forEach((l) => l.addEventListener('click', (e) => {
      e.preventDefault(); const aba = HW.qs('#aba-' + l.dataset.irAba); ativar(aba);
            HW.rolarPara(HW.qs('[data-abas]', raiz), { offset: 16 }); aba.focus({ preventScroll: true });
    }));

    /* ---- CTA fixo no celular: aparece quando o bloco de compra sai da tela ---- */
    const fixo = HW.qs('[data-cta-fixo]', raiz); const compra = HW.qs('.pd-buy', raiz);
    if (fixo && 'IntersectionObserver' in window) {
      document.body.classList.add('has-sticky-cta');
      new IntersectionObserver(([en]) => {
        const mostrar = !en.isIntersecting && en.boundingClientRect.top < 0;
        fixo.classList.toggle('is-visible', mostrar);
        fixo.setAttribute('aria-hidden', String(!mostrar));
        HW.qs('button', fixo).tabIndex = mostrar ? 0 : -1;
      }, { threshold: 0 }).observe(compra);
    }
  }

  HW.carregarCatalogo().then((c) => {
    const p = c.obter(id);
    if (!p) naoEncontrado(); else desenhar(p, c);
    HW.observarRevelacao(raiz);
  }).catch((erro) => { console.error('[produto]', erro); HW.erroCatalogo(raiz); });
})();
