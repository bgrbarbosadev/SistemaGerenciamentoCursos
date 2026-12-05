import { CampoData } from '../../componentes/data/CampoData';
import { Aviso, Botao } from '../../componentes/ui';
import { hoje } from '../../utils/datas';
import { AulasRegistradas } from './AulasRegistradas';
import { ListaDeChamada } from './ListaDeChamada';
import { useChamada } from './useChamada';

/** Chamada por data na área do professor. */
export function Presenca({ turmaId }: { turmaId: string }) {
  const chamada = useChamada(turmaId);
  const { dados, erro, data, escolherData, aula, chamados, salvar, excluir, falha, ocupado } = chamada;

  if (!dados) return <Aviso erro={erro} />;

  return (
    <section className="flex flex-col gap-3">
      <p className="text-slate-600">{dados.aulas.length} aula(s) registrada(s) · mínimo do curso: {dados.frequenciaMinima}%</p>
      {dados.editavel && <CampoData rotulo="Data da aula" max={hoje()} value={data} aoMudar={escolherData} />}
      {dados.editavel && <p className="text-sm text-slate-500">{aula ? 'Chamada já registrada nesta data.' : 'Nova chamada: marque quem está presente.'}</p>}
      <ListaDeChamada alunos={chamados} aulas={dados.aulas.length} editavel={dados.editavel} marcados={chamada.marcados} marcar={chamada.marcar} />
      <Aviso erro={falha || erro} />
      {dados.editavel && chamados.length > 0 && <Botao onClick={salvar} disabled={ocupado || !data}>Salvar presença</Botao>}
      {dados.editavel && aula && <Botao variante="secundario" onClick={() => excluir()} disabled={ocupado}>Excluir esta aula</Botao>}
      {dados.aulas.length > 0 && <AulasRegistradas aulas={dados.aulas} editavel={dados.editavel} escolher={escolherData} />}
    </section>
  );
}
