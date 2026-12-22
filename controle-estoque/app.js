const CHAVE = 'estoque';
let db = { categorias: [], produtos: [], movimentos: [] };
try { db = JSON.parse(localStorage.getItem(CHAVE)) || db; } catch {}

const $ = (s) => document.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const saldo = (id) => db.movimentos
  .filter((m) => m.produto === id)
  .reduce((s, m) => s + (m.tipo === 'Entrada' ? m.qtd : -m.qtd), 0);
const opcoes = (lista) => '<option value="">Selecione</option>' +
  lista.map((i) => `<option value="${i.id}">${esc(i.nome)}</option>`).join('');
const nome = (lista, id) => esc(lista.find((i) => i.id === id)?.nome ?? '');

const reais = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const situacao = (p) => {
  const s = saldo(p.id);
  return s <= 0 ? 'Sem estoque' : s <= p.minimo ? 'Repor' : 'OK';
};
const valor = (p) => saldo(p.id) * (p.custo || 0);
const botoes = (tipo, id) =>
  `<button type="button" data-acao="editar" data-tipo="${tipo}" data-id="${id}">Editar</button>` +
  `<button type="button" data-acao="excluir" data-tipo="${tipo}" data-id="${id}">Excluir</button>`;
const formularios = { categorias: '#fCat', produtos: '#fProd', movimentos: '#fMov' };
const editando = {};

// dados salvos pela versão anterior não têm id nas movimentações
db.movimentos.forEach((m, i) => { m.id ??= 'm' + i; });

function tabelas() {
  const busca = $('#busca').value.toLowerCase();
  const cat = $('#filtroCat').value;
  const sit = $('#filtroSit').value;
  $('#prods').innerHTML = db.produtos
    .filter((p) => p.nome.toLowerCase().includes(busca) && (!cat || p.categoria === cat) && (!sit || situacao(p) === sit))
    .map((p) => `<tr><td>${esc(p.nome)}<td>${nome(db.categorias, p.categoria)}<td>${saldo(p.id)}<td>${p.minimo}` +
      `<td class="${situacao(p) === 'OK' ? '' : 'alerta'}">${situacao(p)}<td>${reais(p.custo || 0)}<td>${reais(valor(p))}<td>${botoes('produtos', p.id)}`)
    .join('');
  $('#total').textContent = reais(db.produtos.reduce((t, p) => t + valor(p), 0));
}

function render() {
  $('#cats').innerHTML = db.categorias.map((c) => `<li>${esc(c.nome)} ${botoes('categorias', c.id)}</li>`).join('');
  const filtro = $('#filtroCat').value;
  $('#filtroCat').innerHTML = opcoes(db.categorias).replace('Selecione', 'Todas as categorias');
  $('#filtroCat').value = db.categorias.some((c) => c.id === filtro) ? filtro : '';
  $('#fProd').categoria.innerHTML = opcoes(db.categorias);
  $('#fMov').produto.innerHTML = opcoes(db.produtos);
  $('#movs').innerHTML = db.movimentos.slice().reverse().map((m) =>
    `<tr><td>${m.data}<td>${nome(db.produtos, m.produto)}<td>${m.tipo}<td>${m.qtd}<td>${botoes('movimentos', m.id)}`).join('');
  tabelas();
}

function salvarTudo() {
  try { localStorage.setItem(CHAVE, JSON.stringify(db)); }
  catch { alert('Não foi possível salvar neste navegador.'); }
}

// aplica a mudança e desfaz se algum saldo ficar negativo
function alterar(mudanca) {
  const antes = JSON.stringify(db);
  mudanca();
  if (db.produtos.some((p) => saldo(p.id) < 0)) {
    db = JSON.parse(antes);
    alert('Operação não permitida: o saldo ficaria negativo.');
    return false;
  }
  salvarTudo();
  return true;
}

function limpar(tipo) {
  delete editando[tipo];
  const form = $(formularios[tipo]);
  form.reset();
  const botao = form.querySelector('button');
  botao.textContent = botao.dataset.texto || botao.textContent;
  form.querySelector('.cancelar')?.remove();
}

function editar(tipo, id) {
  limpar(tipo);
  const item = db[tipo].find((i) => i.id === id);
  const form = $(formularios[tipo]);
  for (const campo of form.elements) if (campo.name) campo.value = item[campo.name] ?? '';
  editando[tipo] = id;
  const botao = form.querySelector('button');
  botao.dataset.texto = botao.textContent;
  botao.textContent = 'Salvar alterações';
  botao.insertAdjacentHTML('afterend', '<button type="button" class="cancelar">Cancelar</button>');
  form.querySelector('.cancelar').onclick = () => limpar(tipo);
  form.scrollIntoView({ block: 'center' });
}

function excluir(tipo, id) {
  if (tipo === 'categorias' && db.produtos.some((p) => p.categoria === id)) {
    return alert('Há produtos nesta categoria. Mude a categoria deles ou exclua-os antes.');
  }
  const aviso = tipo === 'produtos' ? 'Excluir o produto e todas as movimentações dele?' : 'Confirmar exclusão?';
  if (!confirm(aviso)) return;
  const ok = alterar(() => {
    db[tipo] = db[tipo].filter((i) => i.id !== id);
    if (tipo === 'produtos') db.movimentos = db.movimentos.filter((m) => m.produto !== id);
  });
  if (!ok) return;
  Object.keys(formularios).forEach(limpar);
  render();
}

const novoId = () => Date.now().toString(36);

for (const [tipo, seletor] of Object.entries(formularios)) {
  $(seletor).addEventListener('submit', (e) => {
    e.preventDefault();
    const dados = Object.fromEntries(new FormData(e.target));
    for (const campo of ['minimo', 'custo', 'qtd']) if (campo in dados) dados[campo] = Number(dados[campo]);
    const id = editando[tipo];
    const ok = alterar(() => {
      if (id) Object.assign(db[tipo].find((i) => i.id === id), dados);
      else db[tipo].push({
        id: novoId(), ...dados,
        ...(tipo === 'movimentos' && { data: new Date().toLocaleDateString('pt-BR') }),
      });
    });
    if (!ok) return;
    Object.keys(formularios).forEach(limpar);
    render();
  });
}

document.addEventListener('click', (e) => {
  const { acao, tipo, id } = e.target.dataset;
  if (acao === 'editar') editar(tipo, id);
  if (acao === 'excluir') excluir(tipo, id);
});
['#busca', '#filtroCat', '#filtroSit'].forEach((s) => $(s).addEventListener('input', tabelas));
render();
