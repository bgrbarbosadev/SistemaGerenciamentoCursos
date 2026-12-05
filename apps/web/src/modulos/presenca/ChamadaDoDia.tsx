import { CampoData } from '../../componentes/data/CampoData';
import { Botao } from '../../componentes/ui';
import { GradeChamada } from './GradeChamada';
import type { Chamada } from './useChamada';

interface Props {
  chamada: Chamada;
  editavel: boolean;
  /** Lista nova: a data pode ser escolhida. */
  nova: boolean;
  ultimoDia: string;
  voltar: () => void;
}

export function ChamadaDoDia({ chamada, editavel, nova, ultimoDia, voltar }: Props) {
  const { data, escolherData, aula, chamados, salvar, ocupado } = chamada;
  return (
    <>
      {nova && (
        <div>
          <div className="sm:w-72">
            <CampoData rotulo="Data da aula" max={ultimoDia} value={data} aoMudar={escolherData} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {aula ? 'Já existe uma lista nesta data: as marcações abaixo são as dela.' : 'Escolha Presente ou Ausente para cada aluno.'}
          </p>
        </div>
      )}
      <GradeChamada chamada={chamada} editavel={editavel} />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Botao variante="secundario" type="button" className="bg-white sm:w-auto" onClick={voltar}>{editavel ? 'Cancelar' : 'Voltar às listas'}</Botao>
        {editavel && (
          <Botao type="button" className="sm:w-auto" disabled={ocupado || !data || !chamados.length}
            onClick={async () => { if (await salvar()) voltar(); }}>
            Salvar presença
          </Botao>
        )}
      </div>
    </>
  );
}
