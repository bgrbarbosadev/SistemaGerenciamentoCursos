import { dataBr } from '../../utils/datas';

/** Datas em "AAAA-MM-DD"; vazias quando não filtram. */
export interface Periodo {
  de: string;
  ate: string;
}

export function descreverPeriodo({ de, ate }: Periodo) {
  if (de && ate) return `${dataBr(de)} a ${dataBr(ate)}`;
  return de ? `a partir de ${dataBr(de)}` : `até ${dataBr(ate)}`;
}
