// Cloud Code do Massa Mia - arquivo unico (relatorios.js + main.js mesclados).
// Use este quando o Back4App publicar apenas UM arquivo por deploy: nao existe require aqui.

// Validações do Massa Mia no Back4App (Cloud Code).

// relatorios.js esta mesclado no fim deste arquivo

// 1. Funções de apoio 

// Recusa se o número existir e estiver fora de [minimo, maximo].
function conferirFaixa(objeto, campo, minimo, maximo) {
  const valor = objeto.get(campo);
  if (valor === undefined) return;
  if (valor < minimo || valor > maximo) {
    throw campo + ' deve estar entre ' + minimo + ' e ' + maximo + '.';
  }
}

// Recusa se o número existir e for menor que o mínimo.
function conferirMinimo(objeto, campo, minimo) {
  const valor = objeto.get(campo);
  if (valor === undefined) return;
  if (valor < minimo) {
    throw campo + ' deve ser maior ou igual a ' + minimo + '.';
  }
}

// Recusa se o texto não for uma das opções. Se obrigatorio, recusa também quando falta.
function conferirOpcao(objeto, campo, opcoes, obrigatorio) {
  const valor = objeto.get(campo);
  if (valor === undefined && !obrigatorio) return;
  if (!opcoes.includes(valor)) {
    throw campo + ' deve ser ' + opcoes.join(', ') + '.';
  }
}

// Se veio a data (texto "AAAA-MM-DD"), confere e calcula o diaSemana a partir dela (1 = Seg ... 7 = Dom).
function preencherDiaSemana(objeto) {
  const data = objeto.get('data');
  if (data === undefined) return;
  const dia = new Date(data + 'T12:00:00Z');
  // A segunda conferência recusa datas que não existem, como 2026-02-30.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || isNaN(dia) || dia.toISOString().slice(0, 10) !== data) {
    throw 'data deve estar no formato AAAA-MM-DD.';
  }
  const domingoZero = dia.getUTCDay();
  objeto.set('diaSemana', domingoZero === 0 ? 7 : domingoZero);
}

// Registro novo sem número ganha o próximo (maior + 1)
async function preencherNumero(objeto, classe, campo) {
  if (!objeto.isNew() || objeto.get(campo) !== undefined) return;
  const ultimo = await new Parse.Query(classe).descending(campo).first({ useMasterKey: true });
  objeto.set(campo, ultimo ? ultimo.get(campo) + 1 : 1);
}

// 2. Produto (cardápio)
Parse.Cloud.beforeSave('Produto', (request) => {
  const produto = request.object;
  conferirOpcao(produto, 'categoria', ['PIZZA', 'BEBIDA'], false);
  conferirMinimo(produto, 'preco', 0);
});

// 3. Pedido (venda do restaurante)
Parse.Cloud.beforeSave('Pedido', async (request) => {
  const pedido = request.object;
  await preencherNumero(pedido, 'Pedido', 'numPedido');
  preencherDiaSemana(pedido);
  conferirOpcao(pedido, 'status', ['SERVIDO', 'CANCELADO'], true);
  conferirOpcao(pedido, 'formaPagamento', ['PIX', 'DINHEIRO', 'CARTAO'], false);
  conferirFaixa(pedido, 'diaSemana', 1, 7);
  conferirFaixa(pedido, 'avaliacao', 0, 5);

  if (pedido.get('status') === 'CANCELADO') {
  
    pedido.set('avaliacao', 0);
    const motivo = (pedido.get('motivoCancelamento') || '').trim();
    pedido.set('motivoCancelamento', motivo === '' ? 'Não informado' : motivo);
  } else {
    pedido.set('motivoCancelamento', '');
  }
});

// 4. Evento 
Parse.Cloud.beforeSave('Evento', async (request) => {
  const evento = request.object;
  await preencherNumero(evento, 'Evento', 'numEvento');
  preencherDiaSemana(evento);


  if (evento.isNew()) {
    evento.set('status', 'AGENDADO');
  }

  conferirOpcao(evento, 'status', ['AGENDADO', 'REALIZADO', 'CANCELADO'], true);
  conferirFaixa(evento, 'diaSemana', 1, 7);
  conferirFaixa(evento, 'avaliacao', 0, 5);
  conferirMinimo(evento, 'precoIngresso', 0);
  conferirMinimo(evento, 'capacidade', 0);
  conferirMinimo(evento, 'publicoReal', 0);
  conferirMinimo(evento, 'ingressosVendidos', 0);

  if (evento.get('status') === 'REALIZADO') {
  
    const capacidade = evento.get('capacidade');
    if (capacidade !== undefined) {
      if (evento.get('publicoReal') > capacidade) evento.set('publicoReal', capacidade);
      if (evento.get('ingressosVendidos') > capacidade) evento.set('ingressosVendidos', capacidade);
    }
  } else {
 
    evento.set('publicoReal', 0);
    evento.set('ingressosVendidos', 0);
    evento.set('avaliacao', 0);
  }
});

// 5. ItemProduto (pizza ou bebida dentro de um pedido ou do buffet de um evento)
Parse.Cloud.beforeSave('ItemProduto', async (request) => {
  const item = request.object;

  if (!item.get('produto')) {
    throw 'produto é obrigatório.';
  }
  // Sem preço, o item usa o preço do cardápio 
  if (item.get('precoUnitario') === undefined) {
    const produto = await item.get('produto').fetch({ useMasterKey: true });
    item.set('precoUnitario', produto.get('preco'));
  }
  conferirMinimo(item, 'quantidade', 1);
  conferirMinimo(item, 'precoUnitario', 0);


  const temPedido = !!item.get('pedido');
  const temEvento = !!item.get('evento');
  if (temPedido === temEvento) {
    throw 'o item deve estar ligado a um pedido ou a um evento (só um dos dois).';
  }
});

// 6. Apagar um pedido ou evento apaga também os itens dele.
// afterDelete roda no servidor DEPOIS de apagar
async function apagarItens(campo, objeto) {
  const itens = await new Parse.Query('ItemProduto').equalTo(campo, objeto).limit(1000).find({ useMasterKey: true });
  await Parse.Object.destroyAll(itens, { useMasterKey: true });
}

Parse.Cloud.afterDelete('Pedido', (request) => apagarItens('pedido', request.object));
Parse.Cloud.afterDelete('Evento', (request) => apagarItens('evento', request.object));

// Relatórios do Massa Mia como Cloud Functions.

const NOMES_DIA = ['', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sab', 'Dom'];


function arred2(valor) {
  return Math.round(valor * 100) / 100;
}


function valorItens(itens) {
  let soma = 0;
  for (const item of itens) soma += item.preco * item.quantidade;
  return soma;
}

// Lê as três classes e monta listas simples
async function carregarDados() {
  const opcoes = { useMasterKey: true };
  const listaPedidos = await new Parse.Query('Pedido').ascending('numPedido').limit(1000).find(opcoes);
  const listaEventos = await new Parse.Query('Evento').ascending('numEvento').limit(1000).find(opcoes);
  const listaItens = await new Parse.Query('ItemProduto').include('produto').limit(1000).find(opcoes);

  const pedidos = {}; 
  for (const p of listaPedidos) {
    pedidos[p.id] = { status: p.get('status'), diaSemana: p.get('diaSemana'), avaliacao: p.get('avaliacao') || 0, itens: [] };
  }
  const eventos = {};
  for (const e of listaEventos) {
    eventos[e.id] = {
      numEvento: e.get('numEvento'), nome: e.get('nome'), tipo: e.get('tipo'),
      status: e.get('status'), diaSemana: e.get('diaSemana'), avaliacao: e.get('avaliacao') || 0,
      precoIngresso: e.get('precoIngresso') || 0, ingressosVendidos: e.get('ingressosVendidos') || 0,
      buffet: [],
    };
  }

  // Cada item vai para a lista do seu pedido ou do buffet do seu evento.
  for (const i of listaItens) {
    const produto = i.get('produto');
    const categoria = produto.get('categoria');
    const item = {
      // "Pizza Calabresa (G)"
      descricao: (categoria === 'PIZZA' ? 'Pizza ' : 'Bebida ') + produto.get('nome') + ' (' + produto.get('tamanho') + ')',
      sabor: categoria === 'PIZZA' ? produto.get('nome') : null,
      quantidade: i.get('quantidade'),
      preco: i.get('precoUnitario'), // no Java, o preço vem do produto do item
    };
    const pedido = i.get('pedido');
    const evento = i.get('evento');
    if (pedido && pedidos[pedido.id]) pedidos[pedido.id].itens.push(item);
    if (evento && eventos[evento.id]) eventos[evento.id].buffet.push(item);
  }

  return { pedidos: Object.values(pedidos), eventos: Object.values(eventos) };
}

// Soma quantidades por chave
function somar(mapa, chave, quantidade) {
  mapa[chave] = (mapa[chave] || 0) + quantidade;
}

function maiores(mapa) {
  const chaves = Object.keys(mapa);
  if (chaves.length === 0) return null;
  const maior = Math.max(...Object.values(mapa));
  return { produtos: chaves.filter((k) => mapa[k] === maior), quantidade: maior };
}

// Média das avaliações
function mediaAvaliacoes(avaliacoes) {
  const validas = avaliacoes.filter((a) => a > 0);
  if (validas.length === 0) return 0;
  const media = validas.reduce((s, a) => s + a, 0) / validas.length;
  return arred2(Math.min(Math.max(media, 1), 5));
}

// Pergunta 1: ticket médio do salão, dos buffets de eventos realizados e combinado.
Parse.Cloud.define('pergunta1', async () => {
  const { pedidos, eventos } = await carregarDados();
  const salao = pedidos.filter((p) => p.status === 'SERVIDO').map((p) => valorItens(p.itens));
  // Igual ao Java: só evento REALIZADO e com buffet > 0
  const buffets = eventos.filter((e) => e.status === 'REALIZADO').map((e) => valorItens(e.buffet)).filter((v) => v > 0);
  const media = (lista) => (lista.length === 0 ? 0 : arred2(lista.reduce((s, v) => s + v, 0) / lista.length));
  return { salao: media(salao), eventos: media(buffets), combinado: media(salao.concat(buffets)) };
});

// Pergunta 2: produto mais consumido no salão, nos eventos e no combinado, em cada dia.
Parse.Cloud.define('pergunta2', async () => {
  const { pedidos, eventos } = await carregarDados();
  const dias = [];
  for (let dia = 1; dia <= 7; dia++) {
    const consumoSalao = {};
    const consumoEventos = {};
    for (const p of pedidos) {
      if (p.status === 'SERVIDO' && p.diaSemana === dia) {
        for (const item of p.itens) somar(consumoSalao, item.descricao, item.quantidade);
      }
    }
    for (const e of eventos) {
      if (e.diaSemana === dia && e.status !== 'CANCELADO') {
        for (const item of e.buffet) somar(consumoEventos, item.descricao, item.quantidade);
      }
    }
    const consumoCombinado = { ...consumoSalao };
    for (const chave in consumoEventos) somar(consumoCombinado, chave, consumoEventos[chave]);

    dias.push({
      dia, nomeDia: NOMES_DIA[dia],
      salao: maiores(consumoSalao), eventos: maiores(consumoEventos), combinado: maiores(consumoCombinado),
    });
  }
  return dias;
});

// Pergunta 3: os três sabores de pizza mais servidos somando salão e eventos.
Parse.Cloud.define('pergunta3', async () => {
  const { pedidos, eventos } = await carregarDados();
  const contagem = {};
  for (const p of pedidos) {
    if (p.status !== 'SERVIDO') continue;
    for (const item of p.itens) if (item.sabor) somar(contagem, item.sabor, item.quantidade);
  }
  for (const e of eventos) {
    if (e.status === 'CANCELADO') continue; // Igual ao Java: AGENDADO entra
    for (const item of e.buffet) if (item.sabor) somar(contagem, item.sabor, item.quantidade);
  }
  return Object.entries(contagem)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([sabor, quantidade]) => ({ sabor, quantidade }));
});

// Pergunta 4: entre os eventos realizados, quantos contrataram buffet e a receita média.
Parse.Cloud.define('pergunta4', async () => {
  const { eventos } = await carregarDados();
  const realizados = eventos.filter((e) => e.status === 'REALIZADO');
  const comBuffet = realizados.filter((e) => valorItens(e.buffet) > 0);
  const somaBuffet = comBuffet.reduce((s, e) => s + valorItens(e.buffet), 0);
  const totalItens = comBuffet.reduce((s, e) => s + e.buffet.reduce((t, i) => t + i.quantidade, 0), 0);
  return {
    eventosRealizados: realizados.length,
    comBuffet: comBuffet.length,
    percentual: realizados.length === 0 ? 0 : arred2((comBuffet.length / realizados.length) * 100),
    receitaMedia: comBuffet.length === 0 ? 0 : arred2(somaBuffet / comBuffet.length),
    itensMedios: comBuffet.length === 0 ? 0 : arred2(totalItens / comBuffet.length),
  };
});

// Pergunta 5: faturamento do salão nos dias da semana em que houve evento.
Parse.Cloud.define('pergunta5', async () => {
  const { pedidos, eventos } = await carregarDados();
  // Igual ao Java: evento de qualquer status marca o dia
  const diasComEvento = new Set(eventos.map((e) => e.diaSemana));
  const vendas = pedidos.filter((p) => p.status === 'SERVIDO' && diasComEvento.has(p.diaSemana));
  return {
    vendas: vendas.length,
    faturamento: arred2(vendas.reduce((s, p) => s + valorItens(p.itens), 0)),
  };
});

// Pergunta 6: satisfação média do salão, dos eventos e combinada.
Parse.Cloud.define('pergunta6', async () => {
  const { pedidos, eventos } = await carregarDados();
  const notasSalao = pedidos.filter((p) => p.status === 'SERVIDO').map((p) => p.avaliacao);
  const notasEventos = eventos.filter((e) => e.status === 'REALIZADO').map((e) => e.avaliacao);
  return {
    salao: mediaAvaliacoes(notasSalao),
    eventos: mediaAvaliacoes(notasEventos),
    combinado: mediaAvaliacoes(notasSalao.concat(notasEventos)),
  };
});

// Pergunta 7: evento com a maior receita de buffet.
Parse.Cloud.define('pergunta7', async () => {
  const { eventos } = await carregarDados();
  let destaque = null;
  let maiorValor = -1;
  for (const e of eventos) {
    const valor = valorItens(e.buffet);
    if (valor > maiorValor) {
      maiorValor = valor;
      destaque = e;
    }
  }
  if (destaque === null || maiorValor <= 0) return null;
  return {
    numEvento: destaque.numEvento, nome: destaque.nome, tipo: destaque.tipo,
    diaSemana: destaque.diaSemana, nomeDia: NOMES_DIA[destaque.diaSemana],
    valorBuffet: arred2(maiorValor),
  };
});

// Pergunta 8: receita combinada por dia e a divisão entre salão e eventos.
Parse.Cloud.define('pergunta8', async () => {
  const { pedidos, eventos } = await carregarDados();
  const dias = [];
  for (let dia = 1; dia <= 7; dia++) {
    const receitaSalao = pedidos
      .filter((p) => p.status === 'SERVIDO' && p.diaSemana === dia)
      .reduce((s, p) => s + valorItens(p.itens), 0);
    const realizados = eventos.filter((e) => e.diaSemana === dia && e.status === 'REALIZADO');
    const receitaEventos = realizados.reduce((s, e) => s + e.precoIngresso * e.ingressosVendidos + valorItens(e.buffet), 0);
    const total = receitaSalao + receitaEventos;

    dias.push({
      dia, nomeDia: NOMES_DIA[dia],
      total: arred2(total),
      salao: arred2(receitaSalao),
      percSalao: total === 0 ? 0 : arred2((receitaSalao / total) * 100),
      eventos: arred2(receitaEventos),
      percEventos: total === 0 ? 0 : arred2((receitaEventos / total) * 100),
      eventosRealizados: realizados.length,
    });
  }
  return dias;
});

// Pergunta 9: faturamento total somando salão e eventos.
Parse.Cloud.define('pergunta9', async () => {
  const { pedidos, eventos } = await carregarDados();
  const servidos = pedidos.filter((p) => p.status === 'SERVIDO');
  const receitaSalao = servidos.reduce((s, p) => s + valorItens(p.itens), 0);
  // Igual ao Java: soma ingressos + buffet de TODOS os eventos, até cancelados
  const receitaEventos = eventos.reduce((s, e) => s + e.precoIngresso * e.ingressosVendidos + valorItens(e.buffet), 0);
  return {
    receitaSalao: arred2(receitaSalao),
    vendasServidas: servidos.length,
    receitaEventos: arred2(receitaEventos),
    faturamento: arred2(receitaSalao + receitaEventos),
  };
});
