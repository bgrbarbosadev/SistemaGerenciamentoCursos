import { ACOES, BOTAO, CELULA } from './estilos';

interface Props {
  /** Mostra "Nenhum registro." nesta linha. */
  semRegistros: boolean;
  oculta: boolean;
  colunas: string[];
  acoes: string[];
}

/** Linha de preenchimento: mesma estrutura de uma com dados, invisível, para ter a mesma altura em qualquer tela. */
export function LinhaVazia({ semRegistros, oculta, colunas, acoes }: Props) {
  return (
    <tr data-vazia aria-hidden={oculta || undefined} className="odd:bg-white even:bg-slate-100">
      <td className="relative px-2 py-1.5 leading-tight">
        {semRegistros && <span className="absolute inset-0 flex items-center px-2 text-slate-500">Nenhum registro.</span>}
        <span className="invisible block font-medium">-</span>
        <span className="invisible block text-xs">-</span>
        <span className="invisible block sm:hidden">-</span>
      </td>
      {colunas.map((titulo) => <td key={titulo} className={CELULA} />)}
      {acoes.length > 0 && (
        <td className="px-2 py-1.5 text-[13px]">
          <div className={`invisible ${ACOES}`}>
            {acoes.map((rotulo) => <span key={rotulo} className={BOTAO}>{rotulo}</span>)}
          </div>
        </td>
      )}
    </tr>
  );
}
