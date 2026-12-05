/** Compara sem arredondar: 74,9% não alcança um mínimo de 75%. Sem aulas, ninguém alcança. */
export function atingiuFrequencia(presencas: number, aulas: number, minima: number): boolean {
  return aulas > 0 && presencas * 100 >= minima * aulas;
}

export const percentual = (presencas: number, aulas: number) => (aulas ? Math.floor((presencas * 100) / aulas) : 0);

/** Data de hoje no fuso do servidor, como "AAAA-MM-DD". */
export function hoje(agora = new Date()): string {
  const dois = (n: number) => String(n).padStart(2, '0');
  return `${agora.getFullYear()}-${dois(agora.getMonth() + 1)}-${dois(agora.getDate())}`;
}
