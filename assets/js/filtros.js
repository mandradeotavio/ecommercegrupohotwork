/* ==========================================================================
   filtros.js — lógica pura de busca, filtros facetados e ordenação.
   Não toca no DOM: recebe a lista de produtos + estado e devolve resultados.
   Todas as opções de filtro são derivadas dos dados de produtos.json.
   ========================================================================== */
(function () {
  'use strict';
  const HW = window.HW;

  /* Remove acentos, caixa e pontuação: "Níquel-Cromo" -> "niquel cromo" */
  const normalizar = (t) => String(t ?? '')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .toLowerCase().replace(/µ/g, 'u').replace(/[^a-z0-9]+/g, ' ').trim();

  /* Grupos de filtro. "tecnico: true" = característica técnica contextual
     (só aparece quando os produtos em exibição possuem o dado). */
  const numero = (v) => parseFloat(String(v).replace(/[^\d.,]/g, '').replace(',', '.')) || 0;
  /* Faixas de preço (valores demonstrativos em comercial.preco) */
  const FAIXAS = [[0, 100, 'Até R$ 100'], [100, 500, 'R$ 100 a R$ 500'], [500, 2000, 'R$ 500 a R$ 2.000'], [2000, Infinity, 'Acima de R$ 2.000']];
  const preco = (p) => (p.comercial && typeof p.comercial.preco === 'number' ? p.comercial.preco : null);
  const faixaDe = (p) => { const v = preco(p); if (v == null) return []; const f = FAIXAS.find(([a, b]) => v >= a && v < b); return f ? [f[2]] : []; };
  const ordemFaixa = (a, b) => FAIXAS.findIndex((f) => f[2] === a) - FAIXAS.findIndex((f) => f[2] === b);
  const GRUPOS = [
    { chave: 'preco', titulo: 'Faixa de preço', valores: faixaDe, ordenar: ordemFaixa },
    { chave: 'tipo', titulo: 'Tipo de produto', valores: (p) => [p.tipo], aberto: true },
    { chave: 'apl', titulo: 'Aplicação industrial', valores: (p) => p.facetas.aplicacao },
    { chave: 'marca', titulo: 'Fabricante de referência', valores: (p) => p.marcasReferencia },
    { chave: 'modelo', titulo: 'Modelo de referência', valores: (p) => p.modelosReferencia },
    { chave: 'corrente', titulo: 'Corrente informada', valores: (p) => p.facetas.corrente, tecnico: true, ordenar: (a, b) => numero(a) - numero(b) },
    { chave: 'temp', titulo: 'Temperatura máxima informada', valores: (p) => p.facetas.temperatura, tecnico: true, ordenar: (a, b) => numero(a) - numero(b) },
    { chave: 'material', titulo: 'Material', valores: (p) => p.facetas.material, tecnico: true },
    { chave: 'sinal', titulo: 'Sinal / calibração', valores: (p) => p.facetas.sinal, tecnico: true },
  ];

  const estadoVazio = () => ({ cat: '', q: '', ord: 'padrao', preco: [], tipo: [], apl: [], marca: [], modelo: [], corrente: [], temp: [], material: [], sinal: [] });

  /* Índice de busca: nome, código, categoria, descrição, modelos, nome
     internacional, aplicação, especificações, NCM, marcas e tipo. */
  const indice = new WeakMap();
  function indexar(p) {
    if (indice.has(p)) return indice.get(p);
    const partes = [
      p.nome, p.tituloOriginal, p.codigo, 'id ' + p.codigo, p.categoria.nome, p.tipo, p.descricao, p.resumo,
      p.nomeInternacional, p.aplicacao, p.ncm,
      ...p.modelosReferencia, ...p.marcasReferencia,
      ...p.especificacoes.map((s) => `${s.rotulo} ${s.valor}`),
      ...p.opcoes.map((o) => `${o.nome} ${o.valores.join(' ')}`),
      ...Object.values(p.facetas).flat(),
    ];
    const texto = normalizar(partes.join(' | '));
    const entrada = { texto, compacto: texto.replace(/\s+/g, ''), ncm: String(p.ncm).replace(/\D/g, ''), codigo: p.codigo };
    indice.set(p, entrada);
    return entrada;
  }

  /* Todos os termos precisam ocorrer (E lógico). Termos com dígitos também são
     procurados na versão sem espaços, de modo que "60A" encontre "60 A" e
     "85444900" encontre o NCM "8544.49.00". */
  function correspondeBusca(p, q) {
    const termos = normalizar(q).split(' ').filter(Boolean);
    if (!termos.length) return true;
    const ix = indexar(p);
    return termos.every((t) => {
      if (/^\d+$/.test(t)) {
        // Termo numérico: código do produto, NCM ou número presente no texto
        return ix.codigo === t.padStart(3, '0') || ix.codigo.includes(t) || ix.ncm.includes(t) || new RegExp(`(^|[^0-9])${t}`).test(ix.texto);
      }
      if (/\d/.test(t)) return ix.texto.includes(t) || ix.compacto.includes(t); // "60a", "4x35mm2", "dwp250l"
      // Termo alfabético: início de palavra (evita que "pid" encontre "rápido")
      return (' ' + ix.texto).includes(' ' + t);
    });
  }

  const passaGrupo = (p, grupo, selecionados) => !selecionados.length || grupo.valores(p).some((v) => selecionados.includes(v));

  function aplicar(produtos, estado, ignorar) {
    return produtos.filter((p) => {
      if (ignorar !== 'cat' && estado.cat && p.categoria.slug !== estado.cat) return false;
      if (!correspondeBusca(p, estado.q)) return false;
      return GRUPOS.every((g) => g.chave === ignorar || passaGrupo(p, g, estado[g.chave] || []));
    });
  }

  /* Contagem facetada: as opções de um grupo consideram todos os demais
     filtros ativos, exceto o próprio grupo. */
  function facetas(produtos, estado) {
    return GRUPOS.map((g) => {
      const base = aplicar(produtos, estado, g.chave);
      const contagem = new Map();
      base.forEach((p) => g.valores(p).forEach((v) => contagem.set(v, (contagem.get(v) || 0) + 1)));
      (estado[g.chave] || []).forEach((v) => { if (!contagem.has(v)) contagem.set(v, 0); });
      const opcoes = Array.from(contagem, ([valor, total]) => ({ valor, total, ativo: (estado[g.chave] || []).includes(valor) }))
        .sort((a, b) => (g.ordenar ? g.ordenar(a.valor, b.valor) : a.valor.localeCompare(b.valor, 'pt-BR')));
      return { ...g, opcoes };
    }).filter((g) => g.opcoes.length > 0);
  }

  function contagemCategorias(produtos, estado) {
    const base = aplicar(produtos, estado, 'cat');
    const mapa = { '': base.length };
    base.forEach((p) => { mapa[p.categoria.slug] = (mapa[p.categoria.slug] || 0) + 1; });
    return mapa;
  }

  const ORDENACOES = {
    padrao: { rotulo: 'Ordem padrão', fn: (a, b) => a.ordem - b.ordem },
    menor: { rotulo: 'Menor preço', fn: (a, b) => (preco(a) ?? Infinity) - (preco(b) ?? Infinity) || a.ordem - b.ordem },
    maior: { rotulo: 'Maior preço', fn: (a, b) => (preco(b) ?? -Infinity) - (preco(a) ?? -Infinity) || a.ordem - b.ordem },
    az: { rotulo: 'Nome de A a Z', fn: (a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { numeric: true }) },
    za: { rotulo: 'Nome de Z a A', fn: (a, b) => b.nome.localeCompare(a.nome, 'pt-BR', { numeric: true }) },
    codigo: { rotulo: 'Código do produto', fn: (a, b) => a.codigo.localeCompare(b.codigo, 'pt-BR', { numeric: true }) || a.ordem - b.ordem },
  };
  const ordenar = (lista, ord) => lista.slice().sort((ORDENACOES[ord] || ORDENACOES.padrao).fn);

  /* Estado <-> URL (permite compartilhar e restaurar a navegação) */
  function paraURL(estado) {
    const u = new URLSearchParams();
    if (estado.cat) u.set('cat', estado.cat);
    if (estado.q.trim()) u.set('q', estado.q.trim());
    if (estado.ord && estado.ord !== 'padrao') u.set('ord', estado.ord);
    GRUPOS.forEach((g) => { if ((estado[g.chave] || []).length) u.set(g.chave, estado[g.chave].join('|')); });
    return u.toString();
  }
  function daURL(busca, categoriasValidas) {
    const u = new URLSearchParams(busca); const e = estadoVazio();
    const cat = u.get('cat') || ''; e.cat = categoriasValidas.includes(cat) ? cat : '';
    e.q = (u.get('q') || '').slice(0, 120);
    e.ord = ORDENACOES[u.get('ord')] ? u.get('ord') : 'padrao';
    GRUPOS.forEach((g) => { const v = u.get(g.chave); if (v) e[g.chave] = v.split('|').filter(Boolean).slice(0, 30); });
    return e;
  }
  const totalAtivos = (estado) => GRUPOS.reduce((s, g) => s + (estado[g.chave] || []).length, 0) + (estado.cat ? 1 : 0) + (estado.q.trim() ? 1 : 0);

  HW.filtros = { GRUPOS, ORDENACOES, normalizar, estadoVazio, aplicar, facetas, contagemCategorias, ordenar, paraURL, daURL, totalAtivos, correspondeBusca };
})();
