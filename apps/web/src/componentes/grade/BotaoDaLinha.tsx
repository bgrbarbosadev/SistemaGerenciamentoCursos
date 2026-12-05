import { Link } from 'react-router';
import { BOTAO, ESTILOS } from './estilos';
import type { Acao } from './tipos';

interface Props<T> {
  acao: Acao<T>;
  item: T;
  /** Identifica a linha: agrupa as opções dela. */
  chave: string;
  descricao: string;
  ocupado: boolean;
  executar: () => void;
}

/** Uma ação na coluna Ações: opção (rádio), ligação ou botão. */
export function BotaoDaLinha<T>({ acao: a, item, chave, descricao, ocupado, executar }: Props<T>) {
  if (a.opcao) {
    return (
      <label className={`${BOTAO} flex cursor-pointer items-center gap-1.5 bg-white ${ESTILOS[a.estilo]}`}>
        <input type="radio" className="size-4" name={`opcao-${chave}`} value={a.rotulo} aria-label={descricao}
          checked={a.opcao.marcada(item)} onChange={() => a.opcao!.escolher(item)} />
        {a.rotulo}
      </label>
    );
  }
  if (a.para) {
    return <Link className={`${BOTAO} bg-white ${ESTILOS[a.estilo]}`} to={a.para(item)} aria-label={descricao}>{a.rotulo}</Link>;
  }
  return (
    <button type="button" className={`${BOTAO} bg-white disabled:opacity-40 ${ESTILOS[a.estilo]}`}
      name={a.nome} aria-label={descricao} title={a.dica?.(item)} disabled={ocupado || a.desativada?.(item)}
      onClick={executar}>
      {a.rotulo}
    </button>
  );
}
