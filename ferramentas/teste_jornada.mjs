// Teste funcional da jornada completa + capturas. Uso: node jornada.mjs <dir-saida>
import { chromium } from 'playwright';
const OUT = process.argv[2]; const B = 'http://127.0.0.1:8765/';
const res = []; const ok = (nome, cond, extra='') => { res.push([cond ? 'OK  ' : 'FALHA', nome, extra]); };
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const p = await ctx.newPage();
const erros = []; p.on('console', m => { if (['error','warning'].includes(m.type())) erros.push(m.text()); }); p.on('pageerror', e => erros.push('pageerror ' + e.message));
p.on('response', r => { if (r.status() >= 400) erros.push(r.status() + ' ' + r.url()); });
const externos = new Set(); p.on('request', r => { if (!r.url().startsWith(B) && !r.url().startsWith('data:')) externos.add(r.url()); });
const n = () => p.locator('.p-card').count();
const contagem = async () => (await p.locator('[data-contagem]').innerText()).replace(/\s+/g,' ');

await p.goto(B + 'index.html', { waitUntil: 'networkidle' });
ok('index carrega 12 cards iniciais', await n() === 12, await contagem());
// carregar todos
while (await p.locator('[data-mais]:not([hidden]) [data-carregar-mais]').count()) await p.click('[data-carregar-mais]');
ok('todos os 30 produtos acessíveis', await n() === 30, await contagem());
// imagens
await p.evaluate(async () => { document.querySelectorAll('img[loading=lazy]').forEach(i => i.loading = 'eager'); await Promise.all([...document.images].map(i => i.complete ? 1 : new Promise(r => { i.onload = i.onerror = r; }))); });
const quebradas = await p.evaluate(() => [...document.images].filter(i => !i.naturalWidth).map(i => i.src));
ok('nenhuma imagem quebrada no catálogo', quebradas.length === 0, quebradas.join(','));
// correspondência foto x produto
const dados = await (await p.request.get(B + 'assets/data/produtos.json')).json();
const pares = await p.evaluate(() => [...document.querySelectorAll('.p-card')].map(c => [c.dataset.produto, c.querySelector('img')?.getAttribute('src')]));
ok('fotografia de cada card corresponde ao produto', pares.every(([id, src]) => dados.produtos.find(x => x.id === id).imagens[0].thumb === src));
let arquivos = 0, faltando = [];
for (const pr of dados.produtos) for (const im of pr.imagens) for (const u of [im.src, im.thumb]) { arquivos++; const r = await p.request.get(B + u); if (!r.ok()) faltando.push(u); }
ok(`todos os ${arquivos} arquivos de imagem respondem 200`, faltando.length === 0, faltando.join(','));
// busca
const busca = async (q) => { await p.fill('#busca', q); await p.waitForTimeout(350); return { n: await n(), ids: await p.evaluate(() => [...document.querySelectorAll('.p-card .hw-tag--code')].map(e => e.textContent.replace('ID ', ''))) }; };
let r;
r = await busca('PID'); ok('busca "PID"', r.ids.includes('001') && !r.ids.includes('006'), r.ids.join(' '));
r = await busca('termopar'); ok('busca "termopar"', ['021','022','023','024'].every(i => r.ids.includes(i)), r.ids.join(' '));
r = await busca('WEG'); ok('busca "WEG"', r.ids.includes('008') && r.ids.includes('010'), r.ids.join(' '));
r = await busca('60A'); ok('busca "60A"', r.ids.includes('006') && r.ids.includes('005'), r.ids.join(' '));
r = await busca('027'); ok('busca código "027"', r.ids.length === 1 && r.ids[0] === '027', r.ids.join(' '));
r = await busca('8544.49.00'); ok('busca NCM "8544.49.00"', r.n === 4, r.ids.join(' '));
r = await busca('RESISTENCIA eletrica'); ok('busca sem acento / maiúsculas', r.ids.includes('014') && r.ids.includes('015'), r.ids.join(' '));
r = await busca('Nichrome'); ok('busca por nome internacional', r.ids.join() === '020', r.ids.join(' '));
r = await busca('zzzxqy'); ok('estado sem resultados', r.n === 0 && await p.locator('[data-sem-resultados] .hw-empty').isVisible(), await contagem());
await p.screenshot({ path: OUT + '/busca-vazia-1440.png' });
await p.click('[data-limpar-busca]'); await p.waitForTimeout(300);
ok('limpar busca restaura catálogo', (await contagem()).includes('30'), await contagem());
// categoria
await p.evaluate(() => { window.__semRecarga = true; document.querySelector('.cat-nav').scrollIntoView(); }); await p.waitForTimeout(900);
const yAntes = await p.evaluate(() => window.scrollY);
await p.click('.cat-card[data-cat="instrumentacao-controle"]'); await p.waitForTimeout(900);
ok('card de categoria filtra (6)', await n() === 6 && (await p.locator('[data-titulo]').innerText()).toUpperCase().includes('INSTRUMENTA'), await contagem());
ok('categoria destacada', await p.getAttribute('.cat-card[data-cat="instrumentacao-controle"]', 'aria-pressed') === 'true');
ok('seleção de categoria não recarrega e desce até o marketplace', await p.evaluate((y) => window.__semRecarga === true && window.scrollY > y + 100, yAntes));
ok('cards do marketplace: preço, 2–3 atributos e botão visível', await p.evaluate(() => [...document.querySelectorAll('.p-card')].every(c => /R\$/.test(c.querySelector('.p-card__price').textContent) && [2,3].includes(c.querySelectorAll('.p-card__specs > div').length) && c.querySelector('.p-card__add').getBoundingClientRect().height >= 44)));
ok('URL reflete o filtro', p.url().includes('cat=instrumentacao-controle'));
// filtros contextuais
const grupos = async () => p.evaluate(() => [...document.querySelectorAll('.f-group summary')].map(s => s.textContent.trim()));
let g = await grupos(); ok('filtro de corrente não aparece em Instrumentação', !g.some(x => x.startsWith('Corrente')), g.join(' | '));
await p.click('.f-cat[data-cat="eletrica"]'); await p.waitForTimeout(300);
g = await grupos(); ok('filtro de corrente aparece em Elétrica', g.some(x => x.startsWith('Corrente')), g.join(' | '));
await p.click('[data-abrir-filtros]'); await p.waitForTimeout(600);
ok('painel de filtros abre com foco interno', await p.evaluate(() => document.querySelector('#filtros').contains(document.activeElement)));
await p.locator('.f-group[data-grupo="tipo"] label', { hasText: 'Contatores' }).click(); await p.waitForTimeout(300);
await p.screenshot({ path: OUT + '/filtros-painel-1440.png' });
await p.click('[data-fechar-filtros]'); await p.waitForTimeout(600);
ok('filtro Tipo = Contatores (2)', await n() === 2, await contagem());
await p.fill('#busca', '65A'); await p.waitForTimeout(350);
ok('busca + filtros combinados (1)', await n() === 1, await contagem());
await p.screenshot({ path: OUT + '/filtros-1440.png' });
await p.locator('.active-filters [data-limpar]').click(); await p.waitForTimeout(300);
ok('limpar filtros', (await contagem()).includes('30'), await contagem());
// ordenação
const nomes = async () => p.evaluate(() => [...document.querySelectorAll('.p-card__name')].map(e => e.textContent.trim()));
await p.selectOption('#ordenar', 'az'); await p.waitForTimeout(200); let nm = await nomes();
ok('ordenação A–Z', nm.join('|') === [...nm].sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true })).join('|'), nm[0]);
await p.selectOption('#ordenar', 'za'); await p.waitForTimeout(200); nm = await nomes();
ok('ordenação Z–A', nm.join('|') === [...nm].sort((a, b) => b.localeCompare(a, 'pt-BR', { numeric: true })).join('|'), nm[0]);
await p.selectOption('#ordenar', 'codigo'); await p.waitForTimeout(200);
const cods = await p.evaluate(() => [...document.querySelectorAll('.p-card .hw-tag--code')].map(e => e.textContent.replace('ID ', '')));
ok('ordenação por código', cods.join() === [...cods].sort().join(), cods.join(' '));
await p.selectOption('#ordenar', 'menor'); await p.waitForTimeout(200);
const precos = async () => p.evaluate(() => [...document.querySelectorAll('.p-card__price')].map(e => parseFloat(e.textContent.replace('R$', '').replace(/\./g, '').replace(',', '.'))));
let pr = await precos(); ok('ordenação por menor preço', pr.join() === [...pr].sort((a, b) => a - b).join(), pr.slice(0, 4).join(' '));
await p.selectOption('#ordenar', 'maior'); await p.waitForTimeout(200); pr = await precos();
ok('ordenação por maior preço', pr.join() === [...pr].sort((a, b) => b - a).join() && pr[0] === 18450, pr.slice(0, 3).join(' '));
await p.selectOption('#ordenar', 'padrao');
await p.click('[data-abrir-filtros]'); await p.waitForTimeout(600);
await p.locator('.f-group[data-grupo="preco"] label', { hasText: 'Acima de R$ 2.000' }).click(); await p.waitForTimeout(300);
await p.click('[data-fechar-filtros]'); await p.waitForTimeout(600);
pr = await precos(); ok('filtro por faixa de preço (acima de R$ 2.000)', pr.length === 3 && pr.every(v => v >= 2000), pr.join(' '));
await p.locator('.active-filters [data-limpar]').click(); await p.waitForTimeout(300);
// visualização em lista
await p.click('[data-vista="lista"]'); await p.waitForTimeout(300); await p.screenshot({ path: OUT + '/lista-1440.png' });
ok('visualização em lista', await p.getAttribute('[data-grade]', 'data-view') === 'lista');
await p.reload({ waitUntil: 'networkidle' });
ok('preferência de visualização persiste', await p.getAttribute('[data-grade]', 'data-view') === 'lista');
await p.click('[data-vista="grade"]');
// adicionar pelo card
await p.locator('.p-card').first().hover(); await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/card-hover-1440.png' });
await p.locator('.p-card [data-adicionar]').first().click(); await p.waitForTimeout(400);
ok('adição pelo card atualiza contador', (await p.locator('[data-contador]').first().innerText()) === '1');
ok('notificação exibida', await p.locator('.hw-toast').isVisible() && (await p.locator('.hw-toast').innerText()).includes('Produto adicionado ao carrinho.'));
ok('indicador "no carrinho" no card e total na barra', (await p.locator('.p-card').first().locator('.p-card__incart').innerText()).includes('1') && (await p.locator('[data-total-carrinho]').innerText()).includes('189,90'), await p.locator('[data-total-carrinho]').innerText());
await p.screenshot({ path: OUT + '/toast-1440.png' });
await p.locator('.hw-toast [data-toast-fechar]').first().click();
// página de produto (com filtros preservados)
await p.fill('#busca', 'disjuntor'); await p.waitForTimeout(350);
await p.locator('.p-card__name a').first().click(); await p.waitForLoadState('networkidle');
ok('navega para a página do produto', p.url().includes('produto.html?id=eletrica-010-') && (await p.locator('h1').innerText()).includes('Disjuntor'));
ok('breadcrumb completo', (await p.locator('.hw-breadcrumb').innerText()).replace(/\s+/g, ' ').toUpperCase().includes('PRODUTOS') && (await p.locator('.hw-breadcrumb li').count()) === 4);
ok('Voltar preserva a pesquisa', (await p.getAttribute('.hw-link--back', 'href')).includes('q=disjuntor'));
// abas
await p.click('#aba-especificacoes'); ok('aba especificações', await p.locator('#painel-especificacoes tr').count() === 5);
await p.keyboard.press('ArrowRight'); ok('abas por teclado (seta)', await p.getAttribute('#aba-aplicacao', 'aria-selected') === 'true');
await p.click('#aba-comercial'); ok('informações comerciais (NCM + aviso)', (await p.locator('#painel-comercial').innerText()).includes('8536.20.00') && (await p.locator('#painel-comercial').innerText()).includes('confirmado comercialmente'));
await p.screenshot({ path: OUT + '/produto-abas-1440.png' });
// opções + quantidade
await p.locator('.pd-option label', { hasText: '150A' }).click();
await p.click('.pd-buy [data-qtd-mais]'); await p.click('.pd-buy [data-qtd-mais]');
ok('seletor de quantidade (3)', await p.inputValue('.pd-buy [data-qtd] input') === '3');
await p.click('.pd-buy [data-add-produto]'); await p.waitForTimeout(300);
ok('contador = 4 após adicionar 3', (await p.locator('[data-contador]').first().innerText()) === '4');
await p.click('.pd-buy [data-add-produto]'); await p.waitForTimeout(200);
await p.locator('.pd-option label', { hasText: '125A' }).click(); await p.click('.pd-buy [data-add-produto]'); await p.waitForTimeout(200);
let ls = await p.evaluate(() => JSON.parse(localStorage.getItem('hotwork.cotacao.v1')));
ok('mesma configuração soma quantidade; configuração diferente cria linha', ls.itens.length === 3 && ls.itens[1].qtd === 6 && ls.itens[2].qtd === 3, JSON.stringify(ls.itens.map(i => [i.opcoes, i.qtd])));
// galeria + lightbox (produto com 3 fotos)
await p.goto(B + 'produto.html?id=suprimentos-gerais-010-papel-grafico-sanfonado-e-fita-de-impressao-6-cores', { waitUntil: 'networkidle' });
const src0 = await p.getAttribute('[data-foto-principal]', 'src');
await p.click('[data-foto="2"]'); await p.waitForTimeout(400);
ok('galeria alterna fotografias', (await p.getAttribute('[data-foto-principal]', 'src')) !== src0 && (await p.locator('[data-foto-contador]').innerText()) === '3 / 3');
await p.click('[data-ampliar]'); await p.waitForTimeout(500);
ok('lightbox abre', await p.locator('.hw-lightbox').isVisible()); await p.screenshot({ path: OUT + '/lightbox-1440.png' });
await p.keyboard.press('ArrowRight'); await p.waitForTimeout(200);
ok('lightbox navega por teclado', (await p.locator('.hw-lightbox__bar p').innerText()).includes('1 / 3'));
await p.keyboard.press('Escape'); await p.waitForTimeout(200);
ok('lightbox fecha com Esc e devolve o foco', await p.locator('.hw-lightbox').count() === 0 && await p.evaluate(() => document.activeElement.hasAttribute('data-ampliar')));
// relacionados
ok('produtos relacionados (reais, mesma categoria)', await p.locator('.pd-related .p-card').count() === 4);
await p.locator('.pd-related .p-card__name a').first().click(); await p.waitForLoadState('networkidle');
ok('navegação entre relacionados', p.url().includes('produto.html?id='));
// produto inexistente
await p.goto(B + 'produto.html?id=nao-existe', { waitUntil: 'networkidle' });
ok('produto inexistente tratado', (await p.locator('h1').innerText()).toUpperCase().includes('NÃO ENCONTRADO'));
// mini carrinho
await p.goto(B + 'index.html', { waitUntil: 'networkidle' });
ok('persistência após recarregar/navegar', (await p.locator('[data-contador]').first().innerText()) === '10');
await p.click('[data-abrir-carrinho]'); await p.waitForTimeout(600);
ok('mini carrinho abre com 3 linhas', await p.locator('#hw-mini-carrinho.is-open .hw-mini-item').count() === 3);
ok('foco movido para o mini carrinho', await p.evaluate(() => document.querySelector('#hw-mini-carrinho').contains(document.activeElement)));
await p.screenshot({ path: OUT + '/mini-carrinho-1440.png' });
for (let i = 0; i < 25; i++) await p.keyboard.press('Tab');
ok('foco preso no mini carrinho', await p.evaluate(() => document.querySelector('#hw-mini-carrinho').contains(document.activeElement)));
await p.locator('#hw-mini-carrinho .hw-mini-item').first().locator('[data-qtd-mais]').click(); await p.waitForTimeout(200);
ok('mini carrinho: incremento', (await p.locator('[data-contador]').first().innerText()) === '11');
await p.locator('#hw-mini-carrinho .hw-mini-item').first().locator('[data-remover]').click(); await p.waitForTimeout(650); // remoção animada (~420 ms)
ok('mini carrinho: remoção', await p.locator('#hw-mini-carrinho .hw-mini-item').count() === 2 && (await p.locator('[data-contador]').first().innerText()) === '9');
await p.keyboard.press('Escape'); await p.waitForTimeout(600);
ok('mini carrinho fecha com Esc', !(await p.locator('#hw-mini-carrinho').getAttribute('class')).includes('is-open') && await p.evaluate(() => document.activeElement.hasAttribute('data-abrir-carrinho')));
// página do carrinho
await p.goto(B + 'carrinho.html', { waitUntil: 'networkidle' });
ok('carrinho lista 2 linhas', await p.locator('.cart-item').count() === 2);
await p.locator('.cart-item').first().locator('[data-qtd-menos]').click(); await p.waitForTimeout(200);
ok('carrinho: decremento atualiza resumo', (await p.locator('[data-resumo-unidades]').innerText()) === '8');
await p.locator('.cart-item').first().locator('[data-qtd] input').fill('12'); await p.locator('.cart-item').first().locator('[data-qtd] input').press('Tab'); await p.waitForTimeout(200);
ok('carrinho: quantidade digitada', (await p.locator('[data-resumo-unidades]').innerText()) === '15');
const esperado = await p.evaluate(async () => { const d = await (await fetch('assets/data/produtos.json?v=20261202b')).json(); const c = JSON.parse(localStorage.getItem('hotwork.cotacao.v1')); return c.itens.reduce((s, i) => s + d.produtos.find(x => x.id === i.id).comercial.preco * i.qtd, 0); });
const fmt = (v) => 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
ok('carrinho: subtotais e total recalculados', (await p.locator('.summary__total [data-total]').innerText()) === fmt(esperado) && (await p.locator('.cart-item').first().locator('[data-sub]').innerText()) === fmt(1289 * 12), fmt(esperado));
await p.locator('.cart-item').first().locator('summary').click(); await p.locator('.cart-item').first().locator('[data-obs]').fill('Tensão de comando 220V. Painel 100 kVA.');
await p.screenshot({ path: OUT + '/carrinho-1440.png', fullPage: true });
await p.reload({ waitUntil: 'networkidle' });
ok('observação técnica persiste', (await p.locator('.cart-item').first().locator('[data-obs]').inputValue()).includes('100 kVA'));
ok('sem descontos, promoções, parcelamento ou estoque inventado', !/desconto|promo|parcel|% off|em estoque/i.test(await p.locator('main').innerText()));
ok('indicação de preços ilustrativos', /ilustrativos/i.test(await p.locator('main').innerText()));
// dados corrompidos
await p.evaluate(() => localStorage.setItem('hotwork.cotacao.v1', '{corrompido'));
await p.reload({ waitUntil: 'networkidle' });
ok('localStorage corrompido tratado (carrinho vazio, sem erro)', await p.locator('.hw-empty').isVisible());
await p.screenshot({ path: OUT + '/carrinho-vazio-1440.png' });
await p.evaluate(() => localStorage.setItem('hotwork.cotacao.v1', JSON.stringify({ v: 1, itens: [{ id: 'fantasma', qtd: 2 }, { id: 'eletrica-027-barra-chata-de-cobre-eletrolitico-barramento', qtd: -5, opcoes: 'x' }] })));
await p.reload({ waitUntil: 'networkidle' });
ok('itens inválidos saneados', await p.locator('.cart-item').count() === 1 && (await p.locator('[data-resumo-unidades]').innerText()) === '1');
// solicitar orçamento deste produto
await p.goto(B + 'produto.html?id=instrumentacao-controle-002-registrador-grafico', { waitUntil: 'networkidle' });
await p.screenshot({ path: OUT + '/produto-1440.png', fullPage: true });
await p.click('[data-orcar-produto]'); await p.waitForLoadState('networkidle');
ok('"Comprar agora" leva ao checkout', p.url().includes('finalizar-cotacao.html') && await p.locator('.summary__list li').count() === 2);
// validação
await p.click('[data-enviar]'); await p.waitForTimeout(300);
ok('validação: 10 obrigatórios apontados', await p.locator('.hw-field.is-invalid').count() === 10 && await p.locator('[data-erros]').isVisible(), String(await p.locator('.hw-field.is-invalid').count()));
ok('foco no resumo de erros', await p.evaluate(() => document.activeElement.hasAttribute('data-erros')));
await p.screenshot({ path: OUT + '/finalizar-erros-1440.png', fullPage: true });
await p.fill('#f-nome', 'Maria'); await p.fill('#f-email', 'maria@'); await p.fill('#f-telefone', '2198765'); await p.fill('#f-cnpj', '11222333000199'); await p.press('#f-cnpj', 'Tab');
ok('máscara de CNPJ', await p.inputValue('#f-cnpj') === '11.222.333/0001-99');
ok('CNPJ inválido recusado', (await p.locator('#e-cnpj').innerText()).includes('inválido'));
ok('e-mail inválido recusado', (await p.locator('#e-email').innerText()).includes('inválido'));
await p.fill('#f-nome', 'Maria Exemplo da Silva'); await p.fill('#f-email', 'maria.exemplo@empresa.com.br'); await p.fill('#f-telefone', '21987654321'); await p.fill('#f-cnpj', '11222333000181');
ok('máscara de telefone', await p.inputValue('#f-telefone') === '(21) 98765-4321');
await p.fill('#f-empresa', 'Empresa Exemplo Ltda'); await p.fill('#f-cargo', 'Manutenção'); await p.fill('#f-cidade', 'Rio de Janeiro'); await p.selectOption('#f-estado', 'RJ');
await p.fill('#f-cep', '20040002'); await p.fill('#f-endereco', 'Rua Exemplo'); await p.fill('#f-numero', '100');
ok('máscara de CEP', await p.inputValue('#f-cep') === '20040-002');
await p.locator('.pay label', { hasText: 'Pix' }).click();
ok('checkout mostra total do pedido', /R\$/.test(await p.locator('.checkout .summary__total b').innerText()) && (await p.locator('[data-enviar]').innerText()).includes('R$'), await p.locator('.checkout .summary__total b').innerText()); await p.fill('#f-observacoes', 'PWHT em tubulação de 12 polegadas.');
ok('CNPJ alfanumérico válido aceito', await p.evaluate(() => HW.cotacao.cnpjValido('12.ABC.345/01DE-35')));
await p.screenshot({ path: OUT + '/finalizar-1440.png', fullPage: true });
await p.click('[data-enviar]'); await p.waitForURL('**/confirmacao.html'); await p.waitForLoadState('networkidle');
const txt = await p.locator('main').innerText();
ok('confirmação demonstrativa exibida', /simulada/i.test(txt) && /nenhuma informação foi enviada/i.test(txt) && /nenhum pagamento foi processado/i.test(txt) && /DEMO-/.test(txt) && /R\$/.test(txt));
ok('carrinho esvaziado após finalizar', (await p.locator('[data-contador]').first().innerText()) === '0');
const armazenado = await p.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify({ ...sessionStorage }));
ok('nenhum dado pessoal em localStorage/sessionStorage', !/Maria|empresa\.com|98765|11222333|Exemplo Ltda|Rio de Janeiro|20040|Rua Exemplo/.test(armazenado));
await p.screenshot({ path: OUT + '/confirmacao-1440.png', fullPage: true });
ok('nenhuma requisição externa (sem hotlinks, sem envio)', externos.size === 0, [...externos].join(','));
// teclado: skip link e cards
await p.goto(B + 'index.html', { waitUntil: 'networkidle' });
await p.keyboard.press('Tab');
ok('skip link é o primeiro foco', await p.evaluate(() => document.activeElement.classList.contains('hw-skip')));
ok('links demonstrativos não navegam', await (async () => { const u = p.url(); await p.locator('.hw-nav a[data-demo]').first().click(); return p.url() === u; })());
ok('sem erros no console durante a jornada', erros.length === 0, erros.join(' || '));
await b.close();
const falhas = res.filter(r => r[0] === 'FALHA');
for (const r of res) console.log(r[0], r[1], r[2] ? '— ' + String(r[2]).slice(0, 160) : '');
console.log(`\n${res.length - falhas.length}/${res.length} verificações aprovadas`);
