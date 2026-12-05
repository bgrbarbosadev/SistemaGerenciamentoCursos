export const ESTILOS = {
  principal: 'border-blue-900 text-blue-900 hover:bg-blue-50',
  perigo: 'border-red-700 text-red-700 hover:bg-red-50',
  neutro: 'border-slate-400 text-slate-700 hover:bg-slate-100',
};
export const BOTAO = 'whitespace-nowrap rounded-md border px-2 py-1 font-medium max-sm:flex max-sm:items-center max-sm:justify-center max-sm:px-1 max-sm:py-2';
export const CELULA = 'hidden px-2 py-1.5 sm:table-cell';
/** No celular, cada linha vira um cartão e as ações ficam embaixo, todas com a mesma largura. */
export const ACOES = 'grid grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))] gap-2 sm:flex sm:gap-1';
export const LINHA = 'max-sm:block';
export const CELULA_NOME = 'px-2 py-1.5 leading-tight max-sm:block max-sm:px-3 max-sm:pt-3';
export const CELULA_ACOES = 'px-2 py-1.5 text-[13px] max-sm:block max-sm:px-3 max-sm:pb-3';
