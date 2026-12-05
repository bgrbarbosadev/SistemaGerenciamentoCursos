/** Datas sem horário trafegam como "AAAA-MM-DD" e são gravadas à meia-noite UTC. */
export const paraData = (texto: string) => new Date(`${texto}T00:00:00.000Z`);
export const paraTexto = (data: Date | null) => data?.toISOString().slice(0, 10) ?? null;

export function ehMenor(nascimento: Date, hoje = new Date()): boolean {
  const maioridade = Date.UTC(nascimento.getUTCFullYear() + 18, nascimento.getUTCMonth(), nascimento.getUTCDate());
  return Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate()) < maioridade;
}
