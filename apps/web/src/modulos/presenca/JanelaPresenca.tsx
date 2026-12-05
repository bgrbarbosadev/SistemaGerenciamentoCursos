import { useState } from 'react';
import { Janela } from '../../componentes/janela/Janela';
import { Aviso } from '../../componentes/ui';
import type { Turma } from '../../tipos';
import { dataBr, hoje } from '../../utils/datas';
import { ChamadaDoDia } from './ChamadaDoDia';
import { ListasLancadas } from './ListasLancadas';
import { useChamada } from './useChamada';

type Vista = 'listas' | 'nova' | 'aula';

/** Primeiro as listas já feitas; a chamada de um dia só aparece depois de pedida. */
export function JanelaPresenca({ turma, fechar }: { turma: Turma; fechar: () => void }) {
  const chamada = useChamada(turma.id);
  const [vista, setVista] = useState<Vista>('listas');
  const editavel = !!chamada.dados?.editavel;
  const conclusao = chamada.dados?.dataConclusao ?? null;
  const ultimoDia = conclusao ?? hoje();

  function abrir(nova: 'nova' | 'aula', dia: string) {
    chamada.escolherData(dia);
    setVista(nova);
  }

  function voltar() {
    chamada.escolherData(hoje()); // descarta o que não foi salvo
    setVista('listas');
  }

  const titulos = { listas: 'Lista de presença', nova: 'Nova lista de presença', aula: `Presença de ${dataBr(chamada.data)}` };

  return (
    <Janela titulo={titulos[vista]} vista={vista} fechar={fechar}>
      <Aviso erro={chamada.falha} />
      {editavel && conclusao && (
        <p className="rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          Turma encerrada em {dataBr(conclusao)}. Ao alterar uma lista, os aprovados e os certificados são recalculados.
        </p>
      )}
      {vista === 'listas' ? (
        <ListasLancadas chamada={chamada} editavel={editavel} inserir={() => abrir('nova', ultimoDia)} abrir={(dia) => abrir('aula', dia)} />
      ) : (
        <ChamadaDoDia chamada={chamada} editavel={editavel} nova={vista === 'nova'} ultimoDia={ultimoDia} voltar={voltar} />
      )}
    </Janela>
  );
}
