import { Campo, Selecao } from '../ui';
import type { Filtro } from './tipos';

interface Props {
  rotuloBusca: string;
  busca: string;
  buscar: (texto: string) => void;
  /** Presente só nas grades com situação. `feminino` ajusta os textos (turmas: Ativas, Inativas, Todas). */
  situacao?: { filtro: Filtro; filtrar: (filtro: Filtro) => void; feminino?: boolean };
}

export function FiltrosGrade({ rotuloBusca, busca, buscar, situacao }: Props) {
  const o = situacao?.feminino ? 'a' : 'o';
  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <Campo className="flex-1" rotulo={rotuloBusca} type="search" value={busca} onChange={(e) => buscar(e.target.value)} />
      {situacao && (
        <Selecao className="sm:w-40" rotulo="Situação" name="filtroSituacao" value={situacao.filtro}
          onChange={(e) => situacao.filtrar(e.target.value as Filtro)}>
          <option value="ativos">{`Ativ${o}s`}</option>
          <option value="inativos">{`Inativ${o}s`}</option>
          <option value="todos">{`Tod${o}s`}</option>
        </Selecao>
      )}
    </div>
  );
}
