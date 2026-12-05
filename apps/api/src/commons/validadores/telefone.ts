/** Grava os telefones sempre no mesmo formato; o que não for um número com DDD fica como veio. */
export function formatarTelefone(telefone: string): string {
  const d = telefone.replace(/\D/g, '');
  if (d.length !== 10 && d.length !== 11) return telefone;
  return `(${d.slice(0, 2)}) ${d.slice(2, -4)}-${d.slice(-4)}`;
}
