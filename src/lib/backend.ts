<<<<<<< HEAD
=======
// Funções de dados do app (vendas, eventos, cardápio, relatórios).

>>>>>>> 11b1e5676be0f9b7f7cb1d70160388306dc9410e
import { dataValida, STATUS_EVENTO, TIPOS_EVENTO } from './format';
import { ParseError, pedir, ponteiro } from './parse';
import type {
  DadosEdicaoEvento,
  DadosNovoEvento,
  DadosVenda,
  Evento,
  Item,
  ItemEntrada,
  ItemVendaEdicao,
  Produto,
  Relatorios,
  Venda,
  VendaEdicao,
} from './types';

<<<<<<< HEAD
=======

>>>>>>> 11b1e5676be0f9b7f7cb1d70160388306dc9410e
type Doc = Record<string, any> & { objectId: string };

async function listar(classe: string, parametros = ''): Promise<Doc[]> {
  const json = await pedir<{ results: Doc[] }>('/classes/' + classe + '?limit=1000' + parametros);
  return json.results;
}

function descricao(produto: Doc): string {
  return (produto.categoria === 'PIZZA' ? 'Pizza ' : 'Bebida ') + produto.nome + ' (' + produto.tamanho + ')';
}

async function itensPor(campo: 'pedido' | 'evento'): Promise<Record<string, Item[]>> {
  const where = encodeURIComponent(JSON.stringify({ [campo]: { $exists: true } }));
  const itens = await listar('ItemProduto', '&include=produto&where=' + where);
  const mapa: Record<string, Item[]> = {};
  for (const item of itens) {
    if (!item.produto) continue;
    const dono: string = item[campo].objectId;
    (mapa[dono] ||= []).push({
      produtoId: item.produto.objectId,
      descricao: descricao(item.produto),
      quantidade: item.quantidade,
      preco: item.precoUnitario,
    });
  }
  return mapa;
}

function somaItens(itens: Item[]): number {
  return itens.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
}

export async function listarVendas(): Promise<Venda[]> {
  const [pedidos, itens] = await Promise.all([listar('Pedido', '&order=-numPedido'), itensPor('pedido')]);
  return pedidos.map((p) => {
    const lista = itens[p.objectId] || [];
    return { ...p, itens: lista, total: somaItens(lista) } as unknown as Venda;
  });
}
async function itensDaVenda(id: string): Promise<ItemVendaEdicao[]> {
  const pedido = ponteiro('Pedido', id);
  const filtro = encodeURIComponent(JSON.stringify({ pedido }));
  const contagem = await pedir<{ count?: number }>('/classes/ItemProduto?where=' + filtro + '&limit=0&count=1');
  if (!Number.isSafeInteger(contagem.count) || contagem.count! < 0) {
    throw new Error('Não foi possível confirmar a quantidade de itens da venda.');
  }

  const itens: ItemVendaEdicao[] = [];
  let ultimoId = '';
  while (true) {
    const where = encodeURIComponent(JSON.stringify({ pedido, ...(ultimoId ? { objectId: { $gt: ultimoId } } : {}) }));
    const pagina = await listar('ItemProduto', '&include=produto&order=objectId&where=' + where);
    if (pagina.length === 0) break;
    for (const item of pagina) {
      const produto = item.produto;
      if (typeof item.objectId !== 'string' || item.objectId <= ultimoId ||
          typeof item.updatedAt !== 'string' || !produto || produto.__type === 'Pointer' ||
          typeof produto.objectId !== 'string' || typeof produto.nome !== 'string' ||
          typeof produto.tamanho !== 'string' || !['PIZZA', 'BEBIDA'].includes(produto.categoria) ||
          !Number.isSafeInteger(item.quantidade) || item.quantidade < 1 ||
          typeof item.precoUnitario !== 'number' || !Number.isFinite(item.precoUnitario)) {
        throw new Error('Não foi possível carregar todos os dados dos itens e produtos desta venda.');
      }
      ultimoId = item.objectId;
      itens.push({ objectId: item.objectId, updatedAt: item.updatedAt, produtoId: produto.objectId,
        descricao: descricao(produto), quantidade: item.quantidade, preco: item.precoUnitario });
    }
  }
  if (itens.length !== contagem.count) {
    throw new Error('Os itens da venda mudaram durante a consulta. Tente novamente.');
  }
  return itens;
}

export async function buscarVendaParaEdicao(id: string): Promise<VendaEdicao | null> {
  let pedido: Doc;
  try {
    pedido = await pedir<Doc>('/classes/Pedido/' + encodeURIComponent(id));
  } catch (erro) {
    if (erro instanceof ParseError && erro.codigo === 101) return null;
    throw erro;
  }
  const itens = await itensDaVenda(id);
  return { ...pedido, itens, total: somaItens(itens) } as unknown as VendaEdicao;
}

export async function listarEventos(): Promise<Evento[]> {
  const [eventos, itens] = await Promise.all([listar('Evento', '&order=-numEvento'), itensPor('evento')]);
  return eventos.map((e) => {
    const lista = itens[e.objectId] || [];
    const buffet = somaItens(lista);
    const ingresso: number = e.precoIngresso || 0;
    const ingressos = ingresso * (e.ingressosVendidos || 0);
    return { ...e, itens: lista, buffet, ingresso, ingressos, total: ingressos + buffet } as unknown as Evento;
  });
}

export async function listarProdutos(): Promise<Produto[]> {
  const produtos = await listar('Produto', '&order=categoria,nome');
  return produtos.map((p) => ({ ...p, descricao: descricao(p) }) as unknown as Produto);
}

<<<<<<< HEAD
=======

>>>>>>> 11b1e5676be0f9b7f7cb1d70160388306dc9410e
export async function chamarPergunta<T = any>(numero: number): Promise<T> {
  const json = await pedir<{ result: T }>('/functions/pergunta' + numero, 'POST', {});
  return json.result;
}

export async function carregarRelatorios(): Promise<Relatorios> {
  const r = await Promise.all([1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => chamarPergunta(n)));
  return {
    ticketMedio: r[0],
    maisConsumidoPorDia: r[1],
    topSabores: r[2],
    buffet: r[3],
    salaoEmDiasDeEvento: r[4],
    satisfacao: r[5],
    maiorBuffet: r[6],
    receitaPorDia: r[7],
    faturamento: r[8],
  };
}

function validarItens(itens: ItemEntrada[]): string | null {
  for (const item of itens) {
    if (!Number.isSafeInteger(item.quantidade) || item.quantidade < 1 || item.quantidade > 999) {
      return 'Confira as quantidades dos itens (de 1 a 999).';
    }
  }
  return null;
}

<<<<<<< HEAD
export function validarVenda(dados: DadosVenda): string | null {
=======
export function validarVenda(dados: DadosVenda, permitirAvaliacaoZero = false): string | null {
>>>>>>> 11b1e5676be0f9b7f7cb1d70160388306dc9410e
  if (!dados.cliente.trim()) return 'Informe o nome do cliente.';
  if (!dataValida(dados.data)) return 'Data inválida.';
  if (dados.status === 'SERVIDO') {
    if (dados.itens.length === 0) return 'Adicione pelo menos um item à venda.';
    if (!Number.isInteger(dados.avaliacao) || dados.avaliacao < (permitirAvaliacaoZero ? 0 : 1) || dados.avaliacao > 5) {
      return permitirAvaliacaoZero ? 'A avaliação deve ser de 0 a 5.' : 'A avaliação deve ser de 1 a 5.';
    }
  }
  if (dados.status === 'CANCELADO' && !dados.motivoCancelamento.trim()) {
    return 'Informe o motivo do cancelamento.';
  }
  return validarItens(dados.itens);
}

export function validarEvento(dados: DadosNovoEvento): string | null {
  if (
    !dados.responsavel.trim() ||
    !(TIPOS_EVENTO as readonly string[]).includes(dados.tipo) ||
    !dataValida(dados.data) ||
    !Number.isSafeInteger(dados.capacidade) ||
    dados.capacidade < 1 ||
    dados.capacidade > 10000 ||
    !Number.isFinite(dados.precoIngresso) ||
    dados.precoIngresso < 0
  ) {
    return 'Preencha todos os campos com valores válidos.';
  }
  return validarItens(dados.itens);
}

export async function criarVenda(dados: DadosVenda): Promise<{ objectId: string; numPedido: number | null }> {
  const { data, cliente, formaPagamento, status, avaliacao, motivoCancelamento, itens } = dados;
  const pedido = await pedir<Doc>('/classes/Pedido', 'POST', {
    data,
    cliente,
    formaPagamento,
    status,
    avaliacao: status === 'SERVIDO' ? avaliacao : 0,
    motivoCancelamento: status === 'CANCELADO' ? motivoCancelamento : '',
  });

  try {
    await Promise.all(
      itens.map((item) =>
        pedir('/classes/ItemProduto', 'POST', {
          produto: ponteiro('Produto', item.produtoId),
          quantidade: item.quantidade,
          pedido: ponteiro('Pedido', pedido.objectId),
        }),
      ),
    );
  } catch (erro) {
    await pedir('/classes/Pedido/' + pedido.objectId, 'DELETE').catch(() => {});
    throw erro;
  }
  return { objectId: pedido.objectId, numPedido: pedido.numPedido ?? null };
}

export async function criarEvento(dados: DadosNovoEvento): Promise<{ objectId: string; numEvento: number | null }> {
  const erroValidacao = validarEvento(dados);
  if (erroValidacao) throw new Error(erroValidacao);

  const { data, tipo, responsavel, capacidade, precoIngresso, itens } = dados;
  const evento = await pedir<Doc>('/classes/Evento', 'POST', {
    data,
    tipo,
    responsavel: responsavel.trim(),
    capacidade,
    precoIngresso,
    status: 'AGENDADO',
  });

  try {
    await Promise.all(
      itens.map((item) =>
        pedir('/classes/ItemProduto', 'POST', {
          produto: ponteiro('Produto', item.produtoId),
          evento: ponteiro('Evento', evento.objectId),
          quantidade: item.quantidade,
        }),
      ),
    );
  } catch (erro) {
    await pedir('/classes/Evento/' + evento.objectId, 'DELETE').catch(() => {});
    throw erro;
  }

  let numEvento: number | null = evento.numEvento ?? null;
  if (numEvento === null) {
    try {
      const detalhe = await pedir<Doc>('/classes/Evento/' + evento.objectId + '?keys=numEvento');
      numEvento = detalhe.numEvento ?? null;
    } catch {
      numEvento = null;
    }
  }
  return { objectId: evento.objectId, numEvento };
}

export async function removerVenda(id: string): Promise<void> {
<<<<<<< HEAD
  await pedir('/classes/Pedido/' + id, 'DELETE');
=======
  await pedir('/classes/Pedido/' + id, 'DELETE'); 
>>>>>>> 11b1e5676be0f9b7f7cb1d70160388306dc9410e
}

export async function removerEvento(id: string): Promise<void> {
  await pedir('/classes/Evento/' + id, 'DELETE');
}

function conferirStatusEvento(status: string) {
  if (!(STATUS_EVENTO as readonly string[]).includes(status)) throw new Error('Status de evento inválido.');
}

export async function atualizarStatusEvento(id: string, status: string): Promise<void> {
  conferirStatusEvento(status);
  await pedir('/classes/Evento/' + id, 'PUT', { status });
}

async function itensDoDono(campo: 'pedido' | 'evento', classeDono: string, id: string): Promise<Doc[]> {
  const where = encodeURIComponent(JSON.stringify({ [campo]: ponteiro(classeDono, id) }));
  return listar('ItemProduto', '&where=' + where);
}

async function sincronizarItens(
  campo: 'pedido' | 'evento',
  classeDono: string,
  id: string,
  itens: ItemEntrada[],
): Promise<void> {
  const desejado = new Map<string, number>();
  for (const item of itens) {
    desejado.set(item.produtoId, (desejado.get(item.produtoId) || 0) + Number(item.quantidade));
  }

  const atuais = await itensDoDono(campo, classeDono, id);
  const operacoes: Promise<unknown>[] = [];

  for (const atual of atuais) {
    const produtoId: string = atual.produto.objectId;
    if (!desejado.has(produtoId)) {
      operacoes.push(pedir('/classes/ItemProduto/' + atual.objectId, 'DELETE'));
      continue;
    }
    const quantidade = desejado.get(produtoId)!;
    desejado.delete(produtoId);
    if (quantidade !== atual.quantidade) {
      operacoes.push(pedir('/classes/ItemProduto/' + atual.objectId, 'PUT', { quantidade }));
    }
  }

  for (const [produtoId, quantidade] of desejado) {
    operacoes.push(
      pedir('/classes/ItemProduto', 'POST', {
        produto: ponteiro('Produto', produtoId),
        quantidade,
        [campo]: ponteiro(classeDono, id),
      }),
    );
  }

  await Promise.all(operacoes);
}

<<<<<<< HEAD
export async function atualizarVenda(id: string, dados: DadosVenda): Promise<void> {
=======
export async function atualizarVenda(id: string, dados: DadosVenda, originais: ItemVendaEdicao[]): Promise<void> {
>>>>>>> 11b1e5676be0f9b7f7cb1d70160388306dc9410e
  const { data, cliente, formaPagamento, status, avaliacao, motivoCancelamento, itens } = dados;
  const atuais = await itensDaVenda(id);
  if (atuais.length !== originais.length || atuais.some((item, indice) => {
    const original = originais[indice];
    return !original || item.objectId !== original.objectId || item.updatedAt !== original.updatedAt ||
      item.produtoId !== original.produtoId || item.quantidade !== original.quantidade || item.preco !== original.preco;
  })) throw new Error('Os itens desta venda foram alterados. Reabra a edição para carregar os dados atuais.');
  if (new Set(originais.map((item) => item.produtoId)).size !== originais.length ||
      new Set(itens.map((item) => item.produtoId)).size !== itens.length) {
    throw new Error('Esta venda possui linhas repetidas do mesmo produto e não pode ser editada com segurança.');
  }
  await pedir('/classes/Pedido/' + id, 'PUT', {
    data,
    cliente,
    formaPagamento,
    status,
    avaliacao: status === 'SERVIDO' ? avaliacao : 0,
    motivoCancelamento: status === 'CANCELADO' ? motivoCancelamento : '',
  });
  const desejados = new Map(itens.map((item) => [item.produtoId, item.quantidade]));
  const operacoes: Promise<unknown>[] = [];
  for (const item of originais) {
    const quantidade = desejados.get(item.produtoId);
    desejados.delete(item.produtoId);
    if (quantidade === undefined) operacoes.push(pedir('/classes/ItemProduto/' + encodeURIComponent(item.objectId), 'DELETE'));
    else if (quantidade !== item.quantidade) operacoes.push(pedir('/classes/ItemProduto/' + encodeURIComponent(item.objectId), 'PUT', { quantidade }));
  }
  for (const [produtoId, quantidade] of desejados) {
    operacoes.push(pedir('/classes/ItemProduto', 'POST', { produto: ponteiro('Produto', produtoId), quantidade, pedido: ponteiro('Pedido', id) }));
  }
  await Promise.all(operacoes);
}

export async function atualizarEvento(id: string, { itens, ...campos }: DadosEdicaoEvento): Promise<void> {
  if (campos.status) conferirStatusEvento(campos.status);
  if (Object.keys(campos).length > 0) {
    await pedir('/classes/Evento/' + id, 'PUT', campos);
  }
  if (itens) await sincronizarItens('evento', 'Evento', id, itens);
}
