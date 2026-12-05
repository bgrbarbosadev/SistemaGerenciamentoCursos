/** O redirecionamento do vercel.json informa em "__rota" o caminho pedido, qualquer que seja o endereço repassado. */
export function rotaOriginal(url: string) {
  const endereco = new URL(url, 'http://funcao');
  const rota = endereco.searchParams.get('__rota');
  if (rota === null) return url;
  endereco.searchParams.delete('__rota');
  return `/api/${rota}${endereco.search}`;
}
