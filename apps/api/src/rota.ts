/** O redirecionamento do vercel.json informa em "__rota" o caminho pedido, qualquer que seja o endereço repassado. */
export function rotaOriginal(url: string) {
  const endereco = new URL(url, 'http://funcao');
  const rota = endereco.searchParams.get('__rota');
  if (rota === null) return url;
  endereco.searchParams.delete('__rota');
  return `/api/${rota}${endereco.search}`;
}

/**
 * Devolve ao pedido o endereço original. A Vercel também entrega os parâmetros já lidos em `query`,
 * ainda com o "__rota": sem a propriedade, o Express volta a lê-los do endereço corrigido.
 */
export function restaurarPedido(pedido: { url?: string }) {
  pedido.url = rotaOriginal(pedido.url ?? '/');
  Reflect.deleteProperty(pedido, 'query');
}
