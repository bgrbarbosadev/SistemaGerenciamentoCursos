import { BotaoDaLinha } from './BotaoDaLinha';
import { ACOES, CELULA, CELULA_ACOES, CELULA_NOME, LINHA } from './estilos';
import type { Acao, Coluna, Principal } from './tipos';

interface Props<T> {
  item: T;
  chave: string;
  principal: Principal<T>;
  colunas: Coluna<T>[];
  acoes: Acao<T>[];
  ocupado: boolean;
  executar: (acao: Acao<T>, item: T) => void;
}

export function LinhaGrade<T>({ item, chave, principal, colunas, acoes, ocupado, executar }: Props<T>) {
  return (
    <tr className={`${LINHA} odd:bg-white even:bg-slate-100 hover:bg-blue-50`}>
      <td className={CELULA_NOME}>
        <span className="block font-medium">{principal.nome(item)}</span>
        <span className="block break-all text-xs text-slate-500">{principal.detalhe(item)}</span>
        <span className="block text-slate-500 sm:hidden">{colunas.map((c) => c.resumo(item)).join(' · ')}</span>
      </td>
      {colunas.map((c) => <td key={c.titulo} className={CELULA}>{c.celula(item)}</td>)}
      {acoes.length > 0 && (
        <td className={CELULA_ACOES}>
          <div className={ACOES}>
            {acoes.map((a) => (
              <BotaoDaLinha key={a.rotulo} acao={a} item={item} chave={chave} descricao={`${a.rotulo} ${principal.nome(item)}`}
                ocupado={ocupado} executar={() => executar(a, item)} />
            ))}
          </div>
        </td>
      )}
    </tr>
  );
}
