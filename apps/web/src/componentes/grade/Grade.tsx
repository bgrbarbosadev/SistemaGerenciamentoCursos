import { useEffect, useState } from 'react';
import { useAcao } from '../../hooks/useAcao';
import { simplificar } from '../../utils/texto';
import { Aviso } from '../ui';
import { FiltrosGrade } from './FiltrosGrade';
import { LinhaGrade } from './LinhaGrade';
import { LinhaVazia } from './LinhaVazia';
import { Paginacao } from './Paginacao';
import type { Acao, Coluna, Filtro, Principal } from './tipos';
import { usePaginacao } from './usePaginacao';

interface Props<T> {
  /** Indefinido enquanto carrega. */
  itens: T[] | undefined;
  chave: (item: T) => string;
  rotuloBusca: string;
  textoBusca: (item: T) => string;
  /** Filtro por situação. `feminino` ajusta os textos (turmas: Ativas, Inativas, Todas). */
  situacao?: { ativo: (item: T) => boolean; feminino?: boolean };
  principal: Principal<T>;
  colunas: Coluna<T>[];
  acoes: Acao<T>[];
  erro?: string;
}

/** Grade das telas de cadastro: busca, linhas zebradas, ações e paginação, com altura estável. */
export function Grade<T>({ itens, chave, rotuloBusca, textoBusca, situacao, principal, colunas, acoes, erro = '' }: Props<T>) {
  const [busca, setBusca] = useState('');
  // A tela sempre abre nos ativos: a escolha não é guardada.
  const [filtro, setFiltro] = useState<Filtro>('ativos');
  const filtrados = itens?.filter(
    (i) => (!situacao || filtro === 'todos' || situacao.ativo(i) === (filtro === 'ativos')) && simplificar(textoBusca(i)).includes(simplificar(busca)),
  );
  const { visiveis, faltam, barra } = usePaginacao(filtrados ?? [], `${filtro}:${busca}`);
  const { falha, ocupado, executar } = useAcao();

  // A recusa aparece no topo: leva a tela até ela quando a linha clicada está lá embaixo.
  useEffect(() => {
    if (falha) window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [falha]);

  return (
    <>
      <FiltrosGrade rotuloBusca={rotuloBusca} busca={busca} buscar={setBusca}
        situacao={situacao && { filtro, filtrar: setFiltro, feminino: situacao.feminino }} />
      <Aviso erro={erro || falha} />
      {filtrados && (
        <>
          <div className="overflow-x-auto rounded-md border border-slate-200 bg-white">
            <table className="w-full text-left text-sm max-sm:block">
              <thead className="bg-slate-200 text-slate-700 max-sm:hidden">
                <tr>
                  <th className="px-2 py-2">{principal.titulo}</th>
                  {colunas.map((c) => <th key={c.titulo} className="hidden px-2 py-2 sm:table-cell">{c.titulo}</th>)}
                  {acoes.length > 0 && <th className="px-2 py-2">Ações</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 max-sm:block">
                {visiveis.map((item) => (
                  <LinhaGrade key={chave(item)} item={item} chave={chave(item)} principal={principal} colunas={colunas} acoes={acoes}
                    ocupado={ocupado} executar={(acao, alvo) => void executar(() => acao.executar!(alvo))} />
                ))}
                {Array.from({ length: faltam }, (_, i) => (
                  <LinhaVazia key={`vazia-${i}`} semRegistros={!filtrados.length && !i} oculta={!!(filtrados.length || i)}
                    colunas={colunas.map((c) => c.titulo)} acoes={acoes.map((a) => a.rotulo)} />
                ))}
              </tbody>
            </table>
          </div>
          <Paginacao {...barra} />
        </>
      )}
    </>
  );
}
