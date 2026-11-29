require('./relatorios.js');

function conferirFaixa(objeto, campo, minimo, maximo) {
  const valor = objeto.get(campo);
  if (valor === undefined) return;
  if (valor < minimo || valor > maximo) {
    throw campo + ' deve estar entre ' + minimo + ' e ' + maximo + '.';
  }
}

function conferirMinimo(objeto, campo, minimo) {
  const valor = objeto.get(campo);
  if (valor === undefined) return;
  if (valor < minimo) {
    throw campo + ' deve ser maior ou igual a ' + minimo + '.';
  }
}

function conferirOpcao(objeto, campo, opcoes, obrigatorio) {
  const valor = objeto.get(campo);
  if (valor === undefined && !obrigatorio) return;
  if (!opcoes.includes(valor)) {
    throw campo + ' deve ser ' + opcoes.join(', ') + '.';
  }
}

function preencherDiaSemana(objeto) {
  const data = objeto.get('data');
  if (data === undefined) return;
  const dia = new Date(data + 'T12:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || isNaN(dia) || dia.toISOString().slice(0, 10) !== data) {
    throw 'data deve estar no formato AAAA-MM-DD.';
  }
  const domingoZero = dia.getUTCDay();
  objeto.set('diaSemana', domingoZero === 0 ? 7 : domingoZero);
}

async function preencherNumero(objeto, classe, campo) {
  if (!objeto.isNew() || objeto.get(campo) !== undefined) return;
  const ultimo = await new Parse.Query(classe).descending(campo).first({ useMasterKey: true });
  objeto.set(campo, ultimo ? ultimo.get(campo) + 1 : 1);
}

Parse.Cloud.beforeSave('Produto', (request) => {
  const produto = request.object;
  conferirOpcao(produto, 'categoria', ['PIZZA', 'BEBIDA'], false);
  conferirMinimo(produto, 'preco', 0);
});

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

Parse.Cloud.beforeSave('ItemProduto', async (request) => {
  const item = request.object;

  if (!item.get('produto')) {
    throw 'produto é obrigatório.';
  }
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

async function apagarItens(campo, objeto) {
  const itens = await new Parse.Query('ItemProduto').equalTo(campo, objeto).limit(1000).find({ useMasterKey: true });
  await Parse.Object.destroyAll(itens, { useMasterKey: true });
}

Parse.Cloud.afterDelete('Pedido', (request) => apagarItens('pedido', request.object));
Parse.Cloud.afterDelete('Evento', (request) => apagarItens('evento', request.object));
