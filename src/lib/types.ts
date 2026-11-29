export type StatusVenda = 'SERVIDO' | 'CANCELADO';
export type StatusEvento = 'AGENDADO' | 'REALIZADO' | 'CANCELADO';
export type FormaPagamento = 'PIX' | 'DINHEIRO' | 'CARTAO';
export type CategoriaProduto = 'PIZZA' | 'BEBIDA';
export type Papel = 'proprietario' | 'funcionario';

export interface Produto {
  objectId: string;
  nome: string;
  categoria: CategoriaProduto;
  tamanho: string;
  preco: number;
  descricao: string;
}
<<<<<<< HEAD

=======
>>>>>>> 11b1e5676be0f9b7f7cb1d70160388306dc9410e
export interface Item {
  produtoId: string;
  descricao: string;
  quantidade: number;
  preco: number;
}

export interface ItemEntrada {
  produtoId: string;
  quantidade: number;
}

export interface Venda {
  objectId: string;
  numPedido: number;
  data: string;
  cliente: string;
  formaPagamento: FormaPagamento;
  status: StatusVenda;
  avaliacao: number;
  motivoCancelamento: string;
  diaSemana: number;
  itens: Item[];
  total: number;
}

export interface ItemVendaEdicao extends Item {
  objectId: string;
  updatedAt: string;
}

export interface VendaEdicao extends Omit<Venda, 'itens'> {
  itens: ItemVendaEdicao[];
}

export interface Evento {
  objectId: string;
  numEvento: number;
  data: string;
  tipo: string;
  responsavel: string;
  capacidade: number;
  precoIngresso: number;
  ingressosVendidos: number;
  publicoReal: number;
  avaliacao: number;
  status: StatusEvento;
<<<<<<< HEAD
  diaSemana: number;
=======
  diaSemana: number;  
>>>>>>> 11b1e5676be0f9b7f7cb1d70160388306dc9410e
  buffet: number;
  itens: Item[];
  ingresso: number;
  ingressos: number;
  total: number;
}

export interface DadosVenda {
  data: string;
  cliente: string;
  formaPagamento: FormaPagamento;
  status: StatusVenda;
  avaliacao: number;
  motivoCancelamento: string;
  itens: ItemEntrada[];
}

export interface DadosNovoEvento {
  data: string;
  tipo: string;
  responsavel: string;
  capacidade: number;
  precoIngresso: number;
  itens: ItemEntrada[];
}

export interface DadosEdicaoEvento {
  data?: string;
  tipo?: string;
  responsavel?: string;
  capacidade?: number;
  precoIngresso?: number;
  ingressosVendidos?: number;
  publicoReal?: number;
  avaliacao?: number;
  status?: StatusEvento;
  itens?: ItemEntrada[];
}

export interface Usuario {
  objectId: string;
  username: string;
  email: string;
  nome: string;
  papel: Papel;
  sessionToken: string;
}

export interface MaisConsumido {
  produtos: string[];
  quantidade: number;
}

export interface Relatorios {
  ticketMedio: { salao: number; eventos: number; combinado: number };
  maisConsumidoPorDia: {
    dia: number;
    nomeDia: string;
    salao: MaisConsumido | null;
    eventos: MaisConsumido | null;
    combinado: MaisConsumido | null;
  }[];
  topSabores: { sabor: string; quantidade: number }[];
  buffet: {
    eventosRealizados: number;
    comBuffet: number;
    percentual: number;
    receitaMedia: number;
    itensMedios: number;
  };
  salaoEmDiasDeEvento: { vendas: number; faturamento: number };
  satisfacao: { salao: number; eventos: number; combinado: number };
  maiorBuffet: {
    numEvento: number;
    nome?: string;
    tipo: string;
    diaSemana: number;
    nomeDia: string;
    valorBuffet: number;
  } | null;
  receitaPorDia: {
    dia: number;
    nomeDia: string;
    total: number;
    salao: number;
    percSalao: number;
    eventos: number;
    percEventos: number;
    eventosRealizados: number;
  }[];
  faturamento: {
    receitaSalao: number;
    vendasServidas: number;
    receitaEventos: number;
    faturamento: number;
  };
}
