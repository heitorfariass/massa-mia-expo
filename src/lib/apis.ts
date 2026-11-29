import { dataValida } from './format';

type Feriado = { date: string; name: string };

const cache = new Map<string, Feriado[]>();

export async function buscarFeriado(data: string): Promise<string | null> {
  if (!dataValida(data)) return null;
  try {
    const ano = data.slice(0, 4);
    let feriados = cache.get(ano);
    if (!feriados) {
      const resposta = await fetch('https://brasilapi.com.br/api/feriados/v1/' + ano);
      if (!resposta.ok) return null;
      feriados = (await resposta.json()) as Feriado[];
      cache.set(ano, feriados);
    }
    return feriados.find((f) => f.date === data)?.name ?? null;
  } catch {
    return null;
  }
}
