/* ==========================================================================
   cotacao.js — finalizar-cotacao.html (checkout simulado) e confirmacao.html
   --------------------------------------------------------------------------
   PROTÓTIPO: nada é enviado a servidores, NENHUM pagamento é processado e
   NENHUM dado pessoal é persistido. Os campos existem apenas em memória; a
   tela de confirmação recebe, via sessionStorage, somente o resumo NÃO
   pessoal do pedido (itens, total e forma de pagamento escolhida).
   Não há campos de cartão: a forma de pagamento é apenas uma seleção.
   PONTO DE INTEGRAÇÃO: função enviarPedido() — substituir a simulação pelo
   POST ao serviço de pedidos / gateway de pagamento / ERP. O cálculo de
   frete entra em calcularFrete().
   (Os nomes de arquivo "cotacao" foram mantidos da primeira versão.)
   ========================================================================== */
(function () {
  'use strict';
  const HW = window.HW;
  const CHAVE_CONFIRMACAO = 'hotwork.cotacao.confirmacao';
  const UFS = ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'];
  const PAGAMENTOS = { boleto: ['Boleto faturado', 'Para pessoa jurídica'], pix: ['Pix', 'Pagamento à vista'], cartao: ['Cartão de crédito', 'Dados solicitados no gateway'] };

  /* ---- Máscaras -------------------------------------------------------- */
  const mascaraTelefone = (v) => {
    const d = v.replace(/\D/g, '').slice(0, 11);
    if (d.length <= 2) return d.length ? `(${d}` : '';
    if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
    if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  };
  const mascaraCEP = (v) => { const d = v.replace(/\D/g, '').slice(0, 8); return d.length > 5 ? `${d.slice(0, 5)}-${d.slice(5)}` : d; };
  /* CNPJ numérico ou alfanumérico (formato vigente desde julho/2026):
     12 posições alfanuméricas + 2 dígitos verificadores numéricos. */
  const limparCNPJ = (v) => v.toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, 14);
  const mascaraCNPJ = (v) => {
    const c = limparCNPJ(v); let s = c.slice(0, 2);
    if (c.length > 2) s += '.' + c.slice(2, 5);
    if (c.length > 5) s += '.' + c.slice(5, 8);
    if (c.length > 8) s += '/' + c.slice(8, 12);
    if (c.length > 12) s += '-' + c.slice(12, 14);
    return s;
  };
  function cnpjValido(v) {
    const c = limparCNPJ(v);
    if (c.length !== 14 || !/^[0-9A-Z]{12}\d{2}$/.test(c) || /^(.)\1{13}$/.test(c)) return false;
    const val = (ch) => ch.charCodeAt(0) - 48;
    const dv = (base) => {
      let peso = 2; let soma = 0;
      for (let i = base.length - 1; i >= 0; i--) { soma += val(base[i]) * peso; peso = peso === 9 ? 2 : peso + 1; }
      const r = soma % 11; return r < 2 ? 0 : 11 - r;
    };
    const d1 = dv(c.slice(0, 12)); const d2 = dv(c.slice(0, 12) + d1);
    return c.slice(12) === `${d1}${d2}`;
  }

  /* ---- Regras de validação -------------------------------------------- */
  const REGRAS = {
    nome: (v) => (!v ? 'Informe seu nome completo.' : v.split(/\s+/).filter((x) => x.length > 1).length < 2 ? 'Informe nome e sobrenome.' : ''),
    email: (v) => (!v ? 'Informe um e-mail corporativo.' : /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'E-mail inválido. Exemplo: nome@empresa.com.br'),
    telefone: (v) => { const d = v.replace(/\D/g, ''); return !d ? 'Informe um telefone com DDD.' : (d.length < 10 || Number(d.slice(0, 2)) < 11) ? 'Telefone incompleto. Use DDD + número.' : ''; },
    empresa: (v) => (v.length < 2 ? 'Informe o nome da empresa.' : ''),
    cnpj: (v) => (!v ? '' : limparCNPJ(v).length < 14 ? 'CNPJ incompleto. São 14 caracteres.' : cnpjValido(v) ? '' : 'CNPJ inválido. Confira os caracteres informados.'),
    cargo: () => '',
    cep: (v) => (v.replace(/\D/g, '').length === 8 ? '' : 'Informe o CEP com 8 dígitos.'),
    endereco: (v) => (v.length < 3 ? 'Informe o endereço de entrega.' : ''),
    numero: (v) => (!v ? 'Informe o número.' : ''),
    complemento: () => '',
    cidade: (v) => (v.length < 2 ? 'Informe a cidade.' : ''),
    estado: (v) => (UFS.includes(v) ? '' : 'Selecione o estado.'),
    pagamento: (v) => (PAGAMENTOS[v] ? '' : 'Selecione a forma de pagamento.'),
    observacoes: () => '',
  };

  /* PONTO DE INTEGRAÇÃO: cálculo de frete (transportadora / tabela). */
  const calcularFrete = () => null; // null = "A calcular"

  const resumoItens = (itens, catalogo) => `<ul class="summary__list">${itens.map((it) => {
    const p = catalogo.obter(it.id); if (!p) return '';
    const cfg = HW.carrinho.textoConfig(it.opcoes); const v = HW.precoDe(p);
    return `<li>${HW.midiaProduto(p, 'summary__thumb', 52)}
      <div><strong>${HW.esc(p.nome)}</strong><small>${it.qtd} × ${HW.moeda(v)}${cfg ? ' · ' + HW.esc(cfg) : ''}</small>${it.obs ? `<small>Obs.: ${HW.esc(it.obs)}</small>` : ''}</div>
      <em>${HW.moeda(v == null ? null : Math.round(v * it.qtd * 100) / 100)}</em></li>`;
  }).join('')}</ul>`;
  const totalDe = (itens, catalogo) => Math.round(itens.reduce((s, it) => s + (HW.precoDe(catalogo.obter(it.id)) || 0) * it.qtd, 0) * 100) / 100;

  /* ======================================================================
     CHECKOUT
     ====================================================================== */
  function paginaFinalizar(raiz, catalogo) {
    const itens = HW.carrinho.itens();
    if (!itens.length) {
      raiz.innerHTML = `<div class="hw-empty hw-empty--center"><div class="hw-empty__icon">${HW.icones.cotacao}</div>
        <h3>Não há produtos no carrinho.</h3><p>Adicione ao menos um produto do catálogo para finalizar a compra.</p>
        <a class="hw-btn hw-btn--primary" href="index.html#catalogo">Ver produtos ${HW.icones.seta}</a></div>`;
      return;
    }
    const campo = (nome, rotulo, { tipo = 'text', obrig = true, cheio = false, extra = '' } = {}) => `
      <div class="hw-field${cheio ? ' is-full' : ''}" data-campo="${nome}">
        <label for="f-${nome}">${rotulo}${obrig ? '<span class="hw-field__req" aria-hidden="true">*</span>' : '<span class="hw-field__opt">(opcional)</span>'}</label>
        <input class="hw-input" type="${tipo}" id="f-${nome}" name="${nome}"${obrig ? ' required aria-required="true"' : ''} ${extra}>
        <p class="hw-field__error" id="e-${nome}" hidden></p>
      </div>`;
    const total = HW.carrinho.total(); const frete = calcularFrete();

    raiz.innerHTML = `
      <div class="checkout__layout">
        <form novalidate data-form-cotacao aria-labelledby="form-titulo">
          <h2 class="hw-sr-only" id="form-titulo">Dados para a compra</h2>
          <div class="form-errors" data-erros role="alert" tabindex="-1" hidden></div>

          <section class="form-section" aria-labelledby="sec-contato">
            <div class="form-section__head"><b>01</b><h2 id="sec-contato">Identificação</h2></div>
            <div class="form-grid">
              ${campo('nome', 'Nome completo', { cheio: true, extra: 'autocomplete="name" maxlength="120"' })}
              ${campo('email', 'E-mail corporativo', { tipo: 'email', extra: 'autocomplete="email" inputmode="email" maxlength="160" placeholder="nome@empresa.com.br"' })}
              ${campo('telefone', 'Telefone', { tipo: 'tel', extra: 'autocomplete="tel-national" inputmode="tel" maxlength="15" placeholder="(00) 00000-0000"' })}
              ${campo('empresa', 'Empresa', { extra: 'autocomplete="organization" maxlength="160"' })}
              ${campo('cnpj', 'CNPJ', { obrig: false, extra: 'inputmode="text" autocapitalize="characters" maxlength="18" placeholder="00.000.000/0000-00"' })}
              ${campo('cargo', 'Cargo ou setor', { obrig: false, cheio: true, extra: 'autocomplete="organization-title" maxlength="120"' })}
            </div>
          </section>

          <section class="form-section" aria-labelledby="sec-entrega">
            <div class="form-section__head"><b>02</b><h2 id="sec-entrega">Entrega</h2></div>
            <div class="form-grid">
              ${campo('cep', 'CEP', { extra: 'autocomplete="postal-code" inputmode="numeric" maxlength="9" placeholder="00000-000"' })}
              ${campo('numero', 'Número', { extra: 'autocomplete="address-line2" maxlength="12"' })}
              ${campo('endereco', 'Endereço', { cheio: true, extra: 'autocomplete="address-line1" maxlength="160"' })}
              ${campo('complemento', 'Complemento', { obrig: false, cheio: true, extra: 'maxlength="120"' })}
              ${campo('cidade', 'Cidade', { extra: 'autocomplete="address-level2" maxlength="120"' })}
              <div class="hw-field" data-campo="estado">
                <label for="f-estado">Estado<span class="hw-field__req" aria-hidden="true">*</span></label>
                <select class="hw-select" id="f-estado" name="estado" required aria-required="true" autocomplete="address-level1">
                  <option value="">Selecione</option>${UFS.map((u) => `<option value="${u}">${u}</option>`).join('')}
                </select>
                <p class="hw-field__error" id="e-estado" hidden></p>
              </div>
            </div>
          </section>

          <section class="form-section" aria-labelledby="sec-pagamento">
            <div class="form-section__head"><b>03</b><h2 id="sec-pagamento">Pagamento</h2></div>
            <div class="hw-field" data-campo="pagamento">
              <fieldset>
                <legend class="hw-sr-only">Forma de pagamento (obrigatório)</legend>
                <div class="pay">${Object.keys(PAGAMENTOS).map((k) => `<label><input type="radio" name="pagamento" value="${k}" id="f-pagamento-${k}"><span>${PAGAMENTOS[k][0]}<small>${PAGAMENTOS[k][1]}</small></span></label>`).join('')}</div>
              </fieldset>
              <p class="hw-field__error" id="e-pagamento" hidden></p>
              <p class="hw-field__hint">Simulação: nenhum pagamento é processado e nenhum dado de cartão é solicitado.</p>
            </div>
            <div class="hw-field" data-campo="observacoes" style="margin-top:22px">
              <label for="f-observacoes">Observações do pedido<span class="hw-field__opt">(opcional)</span></label>
              <textarea class="hw-textarea" id="f-observacoes" name="observacoes" maxlength="1500" rows="4" placeholder="Aplicação, condições de operação ou instruções de entrega."></textarea>
            </div>
          </section>

          <div class="form-submit">
            <a class="hw-link hw-link--back" href="carrinho.html">Voltar para o carrinho ${HW.icones.setaVoltar}</a>
            <button type="submit" class="hw-btn hw-btn--primary" data-enviar>Finalizar compra · ${HW.moeda(total)} ${HW.icones.seta}</button>
          </div>
          <p class="form-demo"><b>Protótipo demonstrativo.</b> Os dados preenchidos não são enviados nem armazenados, e os preços são ilustrativos.</p>
        </form>

        <aside class="summary" aria-labelledby="resumo-titulo">
          <h2 class="summary__kicker" id="resumo-titulo">Resumo do pedido</h2>
          ${resumoItens(itens, catalogo)}
          <dl class="summary__lines" style="margin-top:0;border-top:0">
            <div><dt>Subtotal · ${HW.plural(HW.carrinho.unidades(), 'item', 'itens')}</dt><dd>${HW.moeda(total)}</dd></div>
            <div><dt>Frete</dt><dd class="is-muted">${frete == null ? 'A calcular' : HW.moeda(frete)}</dd></div>
          </dl>
          <p class="summary__total"><span>Total</span><b>${HW.moeda(total + (frete || 0))}</b></p>
          <a class="hw-link" href="carrinho.html">Editar carrinho ${HW.icones.setaDiagonal}</a>
          <p class="hw-price-note">Preços ilustrativos para fins de prototipagem.</p>
        </aside>
      </div>`;

    const form = HW.qs('[data-form-cotacao]', raiz); const caixaErros = HW.qs('[data-erros]', raiz);
    const valor = (nome) => { const c = form.elements[nome]; return ((c && c.value) || '').trim(); };
    const primeiro = (nome) => (nome === 'pagamento' ? HW.qs('[name="pagamento"]', form) : form.elements[nome]);
    const tocados = new Set();

    function validarCampo(nome) {
      const msg = REGRAS[nome](valor(nome));
      const bloco = HW.qs(`[data-campo="${nome}"]`, form); const erro = HW.qs(`#e-${nome}`, form);
      if (!erro) return msg;
      bloco.classList.toggle('is-invalid', !!msg);
      erro.hidden = !msg; erro.textContent = msg;
      const alvos = nome === 'pagamento' ? HW.qsa('[name="pagamento"]', form) : [form.elements[nome]];
      alvos.forEach((input) => { if (msg) { input.setAttribute('aria-invalid', 'true'); input.setAttribute('aria-describedby', `e-${nome}`); } else input.removeAttribute('aria-invalid'); });
      return msg;
    }

    form.elements.telefone.addEventListener('input', (e) => { e.target.value = mascaraTelefone(e.target.value); });
    form.elements.cnpj.addEventListener('input', (e) => { e.target.value = mascaraCNPJ(e.target.value); });
    form.elements.cep.addEventListener('input', (e) => { e.target.value = mascaraCEP(e.target.value); });
    form.addEventListener('focusout', (e) => { const n = e.target.name; if (REGRAS[n] && n !== 'pagamento') { tocados.add(n); validarCampo(n); } });
    form.addEventListener('input', (e) => { const n = e.target.name; if (REGRAS[n] && tocados.has(n)) validarCampo(n); });
    form.addEventListener('change', (e) => { const n = e.target.name; if (REGRAS[n]) { tocados.add(n); validarCampo(n); } });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const erros = Object.keys(REGRAS).map((n) => { tocados.add(n); return [n, validarCampo(n)]; }).filter(([, m]) => m);
      if (erros.length) {
        caixaErros.hidden = false;
        caixaErros.innerHTML = `<strong>Revise ${HW.plural(erros.length, 'campo', 'campos')} para continuar:</strong><ul>${erros.map(([n, m]) => `<li><a href="#f-${n}" data-ir="${n}">${HW.esc(m)}</a></li>`).join('')}</ul>`;
        caixaErros.focus();
        HW.rolarPara(caixaErros, { offset: 32 });
        return;
      }
      caixaErros.hidden = true;
      enviarPedido(form, catalogo);
    });
    caixaErros.addEventListener('click', (e) => {
      const a = e.target.closest('a'); if (!a) return;
      e.preventDefault(); const alvo = primeiro(a.dataset.ir); if (alvo) alvo.focus();
    });
  }

  /* Simulação. Em produção: montar o payload (formulário + HW.carrinho.itens())
     e enviar ao backend de pedidos / gateway de pagamento. */
  function enviarPedido(form, catalogo) {
    const botao = HW.qs('[data-enviar]', form);
    botao.disabled = true; botao.setAttribute('aria-busy', 'true'); botao.firstChild.textContent = 'Processando pedido… ';
    const itens = HW.carrinho.itens().map(({ id, opcoes, qtd, obs }) => ({ id, opcoes, qtd, obs }));
    const resumo = {
      protocolo: 'DEMO-' + Math.random().toString(36).slice(2, 8).toUpperCase(),
      data: new Date().toISOString(),
      pagamento: form.elements.pagamento.value,
      total: totalDe(itens, catalogo),
      itens,
    };
    setTimeout(() => {
      HW.armazenar.gravar(CHAVE_CONFIRMACAO, resumo, sessionStorage); // somente o pedido — sem dados pessoais
      HW.carrinho.limpar();
      form.reset();
      location.href = 'confirmacao.html';
    }, HW.reduzMovimento() ? 0 : 900);
  }

  /* ======================================================================
     CONFIRMAÇÃO
     ====================================================================== */
  function paginaConfirmacao(raiz, catalogo) {
    const r = HW.armazenar.ler(CHAVE_CONFIRMACAO, sessionStorage);
    const itens = r && Array.isArray(r.itens) ? r.itens.filter((it) => it && catalogo.obter(it.id)) : [];
    if (!r || !itens.length) {
      raiz.innerHTML = `<div class="hw-empty hw-empty--center"><div class="hw-empty__icon">${HW.icones.documento}</div>
        <h3>Nenhum pedido recente nesta sessão.</h3><p>Esta tela é exibida após a finalização de uma compra no protótipo.</p>
        <a class="hw-btn hw-btn--primary" href="index.html#catalogo">Ver produtos ${HW.icones.seta}</a></div>`;
      return;
    }
    const unidades = itens.reduce((s, it) => s + (Number(it.qtd) || 0), 0);
    const total = totalDe(itens, catalogo);
    const data = new Date(r.data);
    const dataTexto = isNaN(data) ? '—' : data.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
    raiz.innerHTML = `
      <div class="confirm__layout">
        <div>
          <p class="hw-eyebrow">Pedido simulado</p>
          <h1 class="hw-display" tabindex="-1" data-titulo-confirmacao>Compra<span>concluída.</span></h1>
          <p class="hw-note hw-note--demo"><strong>Tela demonstrativa.</strong> A compra foi apenas simulada: nenhuma informação foi enviada, nenhum pagamento foi processado e nenhum dado pessoal foi armazenado. Os preços são ilustrativos.</p>
          <dl class="confirm__facts">
            <div><dt>Pedido demonstrativo</dt><dd>${HW.esc(r.protocolo || 'DEMO')}</dd></div>
            <div><dt>Data da simulação</dt><dd>${HW.esc(dataTexto)}</dd></div>
            <div><dt>Pagamento</dt><dd>${HW.esc((PAGAMENTOS[r.pagamento] || ['—'])[0])}</dd></div>
            <div><dt>Total</dt><dd>${HW.moeda(total)}</dd></div>
          </dl>
          <h2 class="hw-sr-only">Fluxo previsto para a implementação</h2>
          <ol class="confirm__next">
            <li><b>01</b><strong>Confirmação</strong>O pedido será registrado e confirmado por e-mail.</li>
            <li><b>02</b><strong>Faturamento</strong>Pagamento e nota fiscal serão processados.</li>
            <li><b>03</b><strong>Expedição</strong>Os itens serão separados e enviados.</li>
          </ol>
          <div class="confirm__btns">
            <a class="hw-btn hw-btn--primary" href="index.html#catalogo">Voltar para produtos ${HW.icones.seta}</a>
          </div>
        </div>
        <aside class="summary" aria-labelledby="conf-resumo">
          <h2 class="summary__kicker" id="conf-resumo">Itens do pedido</h2>
          ${resumoItens(itens, catalogo)}
          <p class="summary__total" style="margin-bottom:0"><span>Total · ${HW.plural(unidades, 'item', 'itens')}</span><b>${HW.moeda(total)}</b></p>
        </aside>
      </div>`;
    HW.qs('[data-titulo-confirmacao]', raiz).focus({ preventScroll: true });
  }

  HW.carregarCatalogo().then((c) => {
    HW.carrinho.conciliar(c);
    // o total depende do catálogo já carregado em carrinho.js (mesma promessa)
    setTimeout(() => {
      const fin = HW.qs('[data-pagina-finalizar]'); if (fin) paginaFinalizar(fin, c);
      const conf = HW.qs('[data-pagina-confirmacao]'); if (conf) paginaConfirmacao(conf, c);
    }, 0);
  }).catch((erro) => { console.error('[checkout]', erro); HW.erroCatalogo(HW.qs('[data-pagina-finalizar],[data-pagina-confirmacao]')); });

  HW.cotacao = { cnpjValido, mascaraCNPJ, mascaraTelefone, mascaraCEP };
})();
