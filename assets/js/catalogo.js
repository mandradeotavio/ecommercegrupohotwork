/* ==========================================================================
   catalogo.js — página Produtos (index.html): categorias, busca, filtros,
   ordenação, grade de produtos e "carregar mais".
   A lógica de filtragem está em filtros.js; aqui fica apenas a interface.
   ========================================================================== */
(function () {
  'use strict';
  const HW = window.HW; const F = HW.filtros;
  const raiz = HW.qs('#catalogo'); if (!raiz) return;

  const POR_PAGINA = 12;
  const CHAVE_PREFS = 'hotwork.catalogo.prefs.v1';   // preferências de visualização (não pessoais)
  const CHAVE_RETORNO = 'hotwork.catalogo.retorno';  // sessionStorage: filtros/busca para o botão "Voltar"

  const el = {
    categorias: HW.qs('[data-categorias]'), todos: HW.qs('[data-todos]'), abasCat: HW.qs('[data-abas-cat]'), titulo: HW.qs('[data-titulo]', raiz), contagem: HW.qs('[data-contagem]', raiz),
    busca: HW.qs('#busca'), limparBusca: HW.qs('.search__clear'), ordenar: HW.qs('#ordenar'),
    ativos: HW.qs('[data-ativos]', raiz), painel: HW.qs('#filtros'), filtros: HW.qs('[data-filtros]', raiz),
    grade: HW.qs('[data-grade]', raiz), vazio: HW.qs('[data-sem-resultados]', raiz), mais: HW.qs('[data-mais]', raiz),
    toggleFiltros: HW.qs('[data-abrir-filtros]', raiz), verResultados: HW.qs('[data-fechar-filtros]', raiz),
  };

  let catalogo = null; let estado = F.estadoVazio(); let visiveis = POR_PAGINA;
  const prefs = Object.assign({ vista: 'grade', ord: 'padrao' }, HW.armazenar.ler(CHAVE_PREFS) || {});
  if (!['grade', 'lista'].includes(prefs.vista)) prefs.vista = 'grade';
  const abertos = new Set(['preco', 'tipo']);
  const nomeCategoria = (slug) => (catalogo.categorias.find((c) => c.slug === slug) || {}).nome || '';

  /* ---- Cards de categoria --------------------------------------------- */
  function desenharCategorias() {
    el.categorias.innerHTML = catalogo.categorias.map((c, i) => `
      <button type="button" class="cat-card${i === 0 ? ' cat-card--lg' : ''} hw-reveal" style="--reveal-delay:${i * 80}ms;--fundo:${HW.esc(c.imagemFundo)}" data-cat="${HW.esc(c.slug)}" aria-pressed="${estado.cat === c.slug}">
        <img src="${HW.esc(i === 0 ? c.imagem.replace('-600.webp', '.webp') : c.imagem)}" alt="" width="600" height="600" loading="lazy" decoding="async">
        <span class="cat-card__n">0${i + 1}</span>
        <span class="cat-card__title">${HW.esc(c.nome)}</span>
        <span class="cat-card__count">${HW.plural(c.total, 'produto', 'produtos')} <i aria-hidden="true">→</i></span>
      </button>`).join('');
    el.todos.innerHTML = `<button type="button" data-cat="" aria-pressed="${!estado.cat}">${HW.icones.grade}<span>Todos os Produtos</span><small>${catalogo.produtos.length}</small></button>`;
    HW.observarRevelacao(el.categorias);
  }

  /* ---- Abas de categoria + filtros expansíveis --------------------------- */
  function desenharFiltros() {
    const foco = document.activeElement && el.filtros.contains(document.activeElement) ? document.activeElement.dataset.foco : null;
    const cont = F.contagemCategorias(catalogo.produtos, estado);
    const cats = [{ slug: '', nome: 'Todos' }, ...catalogo.categorias];
    el.abasCat.innerHTML = cats.map((c) => `<button type="button" class="f-cat" data-cat="${HW.esc(c.slug)}" aria-pressed="${estado.cat === c.slug}">${HW.esc(c.nome)}<span>${cont[c.slug] || 0}</span></button>`).join('');
    // Somente grupos com opções no contexto atual (categoria + busca)
    el.filtros.innerHTML = F.facetas(catalogo.produtos, estado).map((g) => {
      const ativos = g.opcoes.filter((o) => o.ativo).length;
      if (ativos) abertos.add(g.chave);
      return `<details class="f-group" data-grupo="${g.chave}"${abertos.has(g.chave) ? ' open' : ''}>
        <summary><span>${HW.esc(g.titulo)}${ativos ? `<small>${ativos}</small>` : ''}</span></summary>
        <div class="f-group__body">
          ${g.opcoes.map((o) => `<label class="hw-check${o.total === 0 ? ' is-empty' : ''}">
            <input type="checkbox" data-filtro="${g.chave}" data-foco="${g.chave}:${HW.esc(o.valor)}" value="${HW.esc(o.valor)}"${o.ativo ? ' checked' : ''}>
            <span class="hw-check__box" aria-hidden="true"></span><span class="hw-check__text">${HW.esc(o.valor)}</span><span class="hw-check__count">${o.total}</span>
          </label>`).join('')}
        </div></details>`;
    }).join('');
    if (foco) { const alvo = HW.qsa('[data-foco]', el.filtros).find((n) => n.dataset.foco === foco); if (alvo) alvo.focus({ preventScroll: true }); }
  }

  function desenharAtivos() {
    const chips = [];
    // Categoria (abas + título) e busca (campo com botão de limpar) já estão visíveis: não viram etiqueta.
    // Isso também evita que a linha de etiquetas surja a cada tecla digitada e desloque a grade.
    F.GRUPOS.forEach((g) => (estado[g.chave] || []).forEach((v) => chips.push({ tipo: g.chave, valor: v, rotulo: g.titulo, texto: v })));
    const alturaAntes = el.ativos.offsetHeight;
    const anteriores = new Set(HW.qsa('[data-chip]', el.ativos).map((n) => n.dataset.chip));
    el.ativos.innerHTML = chips.map((c) => `<span class="hw-chip${anteriores.has(c.tipo + ':' + c.valor) ? '' : ' is-new'}" data-chip="${HW.esc(c.tipo + ':' + c.valor)}"><small>${HW.esc(c.rotulo)}</small>${HW.esc(c.texto)}
      <button type="button" data-remover-filtro="${HW.esc(c.tipo)}" data-valor="${HW.esc(c.valor)}" aria-label="Remover filtro ${HW.esc(c.rotulo)}: ${HW.esc(c.texto)}">×</button></span>`).join('')
      + (chips.length ? '<button type="button" class="clear-all" data-limpar>Limpar filtros</button>' : '');
    HW.animarAltura(el.ativos, alturaAntes, el.ativos.offsetHeight);
    const n = F.GRUPOS.reduce((s, g) => s + (estado[g.chave] || []).length, 0);
    const b = HW.qs('b', el.toggleFiltros); b.textContent = n; b.hidden = n === 0;
    HW.qsa('[data-limpar]', el.painel).forEach((x) => { x.hidden = n === 0; });
  }

  /* ---- Resultados -------------------------------------------------------- */
  function desenharResultados({ atraso = 0, flip = true } = {}) {
    const lista = F.ordenar(F.aplicar(catalogo.produtos, estado), estado.ord);
    const total = lista.length; const mostrados = lista.slice(0, visiveis);
    el.titulo.textContent = estado.cat ? nomeCategoria(estado.cat) : 'Todos os produtos';
    HW.trocarTexto(el.contagem, total === 0 ? 'Nenhum produto encontrado'
      : (mostrados.length < total ? `Exibindo <b>${mostrados.length}</b> de <b>${total}</b> produtos` : `<b>${total}</b> ${total === 1 ? 'produto encontrado' : 'produtos encontrados'}`), { html: true });
    const trocaDeVista = el.grade.dataset.view !== prefs.vista;
    el.grade.dataset.view = prefs.vista;
    if (total === 0) { el.grade.innerHTML = ''; el.grade.hidden = true; }
    else {
      const vinhaVazia = el.grade.hidden; el.grade.hidden = false;
      HW.renderizarGrade(el.grade, mostrados.map((p, i) => HW.cardProduto(p, i)).join(''), { atraso, flip: flip && !trocaDeVista && !vinhaVazia });
    }
    HW.marcarNoCarrinho(el.grade, { inicial: true });

    el.vazio.hidden = total !== 0;
    if (total === 0) {
      const q = estado.q.trim();
      el.vazio.innerHTML = `<div class="hw-empty hw-empty--center is-entering"><div class="hw-empty__icon">${HW.icones.busca}</div>
        <h3>${q ? `Nenhum produto encontrado para “${HW.esc(q)}”.` : 'Nenhum produto corresponde aos filtros selecionados.'}</h3>
        <p>Revise o termo pesquisado, tente o código ou o modelo do produto, ou remova alguns filtros.</p>
        <div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:center">
          ${q ? `<button type="button" class="hw-btn hw-btn--outline hw-btn--sm" data-limpar-busca>Limpar busca</button>` : ''}
          <button type="button" class="hw-btn hw-btn--primary hw-btn--sm" data-limpar>Limpar filtros</button>
        </div></div>`;
    }
    el.mais.hidden = mostrados.length >= total;
    if (!el.mais.hidden) {
      HW.qs('[data-progresso]', el.mais).style.width = `${(mostrados.length / total) * 100}%`;
      HW.qs('[data-mais-texto]', el.mais).textContent = `${mostrados.length} de ${total} produtos`;
    }
    el.verResultados.firstChild.textContent = total === 0 ? 'Nenhum produto ' : `Ver ${HW.plural(total, 'produto', 'produtos')} `;
    HW.qsa('[data-cat]', el.categorias.parentNode).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === estado.cat)));
  }

  function sincronizar() {
    const qs = F.paraURL(estado);
    history.replaceState(null, '', qs ? `?${qs}${location.hash}` : location.pathname + location.hash);
    HW.armazenar.gravar(CHAVE_RETORNO, { qs, visiveis }, sessionStorage);
    HW.armazenar.gravar(CHAVE_PREFS, prefs);
  }

  function atualizar({ manterPagina = false, atraso = 0, flip = true } = {}) {
    if (!manterPagina) visiveis = POR_PAGINA;
    el.limparBusca.hidden = !estado.q;
    if (el.busca.value !== estado.q) el.busca.value = estado.q;
    el.ordenar.value = estado.ord;
    HW.qsa('.view-toggle button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.vista === prefs.vista)));
    desenharFiltros(); desenharAtivos(); desenharResultados({ atraso, flip }); sincronizar();
  }

  /* Destino da âncora do marketplace: início da seção, já descontado o header
     fixo, entrando um pouco no respiro superior para que título, busca e
     filtros fiquem visíveis logo abaixo do header. */
  const OFFSET_MARKETPLACE = -40;
  const irParaCatalogo = () => HW.rolarPara(raiz, { offset: OFFSET_MARKETPLACE });

  /* Categoria como filtro + âncora, na mesma página (sem recarregar nem mudar de URL):
     1. destaca a categoria  2. atualiza produtos, filtros e contagem
     3. desliza até o marketplace  4. os cards entram quando a página assenta.
     rolar: 'sempre' (mosaico) | 'se-necessario' (abas da barra) | false */
  function definirCategoria(slug, { rolar = false } = {}) {
    HW.qsa('[data-cat]', el.categorias.parentNode).forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.cat === slug)));
    estado.cat = slug;
    // Remove seleções que deixam de existir no novo contexto
    F.GRUPOS.forEach((g) => {
      const base = F.aplicar(catalogo.produtos, { ...estado, [g.chave]: [] }, g.chave);
      const existentes = new Set(base.flatMap((p) => g.valores(p)));
      estado[g.chave] = (estado[g.chave] || []).filter((v) => existentes.has(v));
    });
    let atraso = 0;
    const topoGrade = el.grade.getBoundingClientRect().top;
    const precisa = rolar === 'sempre' || (rolar === 'se-necessario' && topoGrade < HW.alturaHeader() + 140);
    if (precisa) {
      // pausa curta: a categoria se destaca, depois a página desce até o marketplace
      const r = HW.rolarPara(raiz, { offset: OFFSET_MARKETPLACE, espera: rolar === 'sempre' ? 140 : 0 });
      // os cards entram na segunda metade da rolagem, quando a grade chega à tela
      atraso = Math.round(r.espera + r.duracao * 0.55);
    }
    atualizar({ atraso, flip: !precisa });
  }
  function limparTudo() { const ord = estado.ord; estado = F.estadoVazio(); estado.ord = ord; atualizar(); }

  /* ---- Eventos ------------------------------------------------------------ */
  function ligarEventos() {
    // Mosaico (3 categorias + "Todos os Produtos"): filtra e conduz até o marketplace
    el.categorias.parentNode.addEventListener('click', (e) => { const c = e.target.closest('[data-cat]'); if (c) definirCategoria(c.dataset.cat, { rolar: 'sempre' }); });

    const buscar = HW.debounce(() => atualizar(), 140);
    el.busca.addEventListener('input', () => { estado.q = el.busca.value; el.limparBusca.hidden = !estado.q; buscar(); });
    el.busca.addEventListener('keydown', (e) => { if (e.key === 'Escape' && estado.q) { e.stopPropagation(); estado.q = ''; atualizar(); } });
    el.limparBusca.addEventListener('click', () => { estado.q = ''; atualizar(); el.busca.focus(); });
    el.ordenar.addEventListener('change', () => { estado.ord = el.ordenar.value; prefs.ord = estado.ord; atualizar({ manterPagina: true }); });

    raiz.addEventListener('click', (e) => {
      const vista = e.target.closest('[data-vista]');
      if (vista) { prefs.vista = vista.dataset.vista; atualizar({ manterPagina: true, flip: false }); return; }
      const cat = e.target.closest('.f-cat');
      if (cat) { definirCategoria(cat.dataset.cat, { rolar: 'se-necessario' }); return; }
      const rem = e.target.closest('[data-remover-filtro]');
      if (rem) {
        const t = rem.dataset.removerFiltro;
        if (t === 'cat') estado.cat = ''; else if (t === 'q') estado.q = ''; else estado[t] = estado[t].filter((v) => v !== rem.dataset.valor);
        atualizar(); return;
      }
      if (e.target.closest('[data-limpar-busca]')) { estado.q = ''; atualizar(); el.busca.focus(); return; }
      if (e.target.closest('[data-limpar]')) { limparTudo(); return; }
      if (e.target.closest('[data-carregar-mais]')) {
        const anterior = visiveis; visiveis += POR_PAGINA; atualizar({ manterPagina: true });
        const novo = HW.qsa('.p-card', el.grade)[anterior]; if (novo) HW.qs('a', novo).focus({ preventScroll: true });
        return;
      }
      if (e.target.closest('[data-abrir-filtros]')) { HW.painel.abrir(el.painel, { foco: '.filters__close' }); return; }
      if (e.target.closest('[data-fechar-filtros]') || e.target.closest('.filters__close')) { HW.painel.fechar(); }
    });
    el.filtros.addEventListener('change', (e) => {
      const c = e.target.closest('[data-filtro]'); if (!c) return;
      const k = c.dataset.filtro; const set = new Set(estado[k]);
      if (c.checked) set.add(c.value); else set.delete(c.value);
      estado[k] = Array.from(set); atualizar();
    });
    el.filtros.addEventListener('toggle', (e) => {
      const d = e.target.closest('.f-group'); if (!d) return;
      if (d.open) abertos.add(d.dataset.grupo); else abertos.delete(d.dataset.grupo);
    }, true);

  }

  /* ---- Inicialização ------------------------------------------------------ */
  HW.carregarCatalogo().then((c) => {
    catalogo = c;
    const slugs = c.categorias.map((x) => x.slug);
    estado = F.daURL(location.search, slugs);
    if (!new URLSearchParams(location.search).has('ord') && F.ORDENACOES[prefs.ord]) estado.ord = prefs.ord;
    const retorno = HW.armazenar.ler(CHAVE_RETORNO, sessionStorage);
    if (retorno && retorno.qs === F.paraURL(estado) && Number(retorno.visiveis) > POR_PAGINA) visiveis = Math.min(Number(retorno.visiveis), c.produtos.length);

    HW.qsa('[data-total-produtos]').forEach((n) => { n.textContent = c.produtos.length; });
    HW.qsa('[data-total-categorias]').forEach((n) => { n.textContent = c.categorias.length; });
    el.ordenar.innerHTML = Object.keys(F.ORDENACOES).map((k) => `<option value="${k}">${F.ORDENACOES[k].rotulo}</option>`).join('');
    desenharCategorias(); ligarEventos();
    atualizar({ manterPagina: true });
    // Retorno a partir de outra página (#catalogo): posiciona sem animação, antes da entrada dos cards
    if (location.hash === '#catalogo') window.scrollTo(0, HW.destinoRolagem(raiz, OFFSET_MARKETPLACE));
  }).catch((erro) => { console.error('[catálogo]', erro); HW.erroCatalogo(el.grade); });
})();
