import { ACOES, BOTAO, CELULA, CELULA_ACOES, CELULA_NOME, LINHA } from './estilos';

interface Props {
  /** Mostra "Nenhum registro." nesta linha. */
  semRegistros: boolean;
  oculta: boolean;
  colunas: string[];
  acoes: string[];
}

/** Linha de preenchimento: mesma estrutura de uma com dados, invisível, para manter a altura da tabela. Com cartões (celular), não aparece. */
export function LinhaVazia({ semRegistros, oculta, colunas, acoes }: Props) {
  return (
    <tr data-vazia aria-hidden={oculta || undefined} className={`${semRegistros ? LINHA : 'max-sm:hidden'} odd:bg-white even:bg-slate-100`}>
      <td className={`relative ${CELULA_NOME}`}>
        {semRegistros && <span className="absolute inset-0 flex items-center px-2 text-slate-500">Nenhum registro.</span>}
        <span className="invisible block font-medium">-</span>
        <span className="invisible block text-xs">-</span>
        <span className="invisible block sm:hidden">-</span>
      </td>
      {colunas.map((titulo) => <td key={titulo} className={CELULA} />)}
      {acoes.length > 0 && (
        <td className={`${CELULA_ACOES} ${semRegistros ? 'max-sm:hidden' : ''}`}>
          <div className={`invisible ${ACOES}`}>
            {acoes.map((rotulo) => <span key={rotulo} className={BOTAO}>{rotulo}</span>)}
          </div>
        </td>
      )}
    </tr>
  );
}
