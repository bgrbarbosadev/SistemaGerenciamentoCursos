import { useEffect, useState } from 'react';

export const TAMANHOS = [10, 50, 100];
const CHAVE = 'registrosPorPagina';

/** Divide uma lista em páginas. A quantidade escolhida é lembrada no aparelho. */
export function usePaginacao<T>(itens: T[], filtro = '') {
  const [porPagina, setPorPagina] = useState(() => {
    const salvo = Number(localStorage.getItem(CHAVE));
    return TAMANHOS.includes(salvo) ? salvo : TAMANHOS[0];
  });
  const [escolhida, setEscolhida] = useState(1);

  // Uma nova busca volta para o começo.
  useEffect(() => setEscolhida(1), [filtro]);

  const paginas = Math.max(1, Math.ceil(itens.length / porPagina));
  // Depois de uma exclusão, a página escolhida pode ter deixado de existir.
  const pagina = Math.min(escolhida, paginas);
  const inicio = (pagina - 1) * porPagina;

  const visiveis = itens.slice(inicio, inicio + porPagina);
  // Linhas em branco que completam a grade: com várias páginas, até o tamanho da página; senão, até o menor tamanho.
  // Assim a altura não muda e os botões da paginação não saem do lugar (nem deixam um "Excluir" sob o cursor).
  const faltam = Math.max(0, (paginas > 1 ? porPagina : TAMANHOS[0]) - visiveis.length);

  return {
    visiveis,
    faltam,
    barra: {
      total: itens.length,
      inicio,
      pagina,
      paginas,
      porPagina,
      irPara: setEscolhida,
      mudarTamanho: (novo: number) => {
        localStorage.setItem(CHAVE, String(novo));
        setPorPagina(novo);
        setEscolhida(1);
      },
    },
  };
}
