import { CampoData } from '../../componentes/data/CampoData';
import { Aviso, Botao } from '../../componentes/ui';
import { useEnvio } from '../../hooks/useEnvio';
import { api } from '../../servicos/api';
import { avisar } from '../../servicos/avisar';
import { confirmar } from '../../servicos/confirmar';
import type { ListaPresenca } from '../../tipos';
import { hoje } from '../../utils/datas';
import { GradeAptos } from './GradeAptos';

interface Props {
  turmaId: string;
  lista: ListaPresenca;
  encerrada: () => Promise<unknown>;
}

/** Turma aberta: quem atinge o mínimo e o encerramento. */
export function PreviaEncerramento({ turmaId, lista, encerrada }: Props) {
  const ativos = lista.alunos.filter((a) => a.situacao !== 'DESISTENTE');
  const aptos = ativos.filter((a) => a.atingiuMinimo);
  const { erro, enviando, enviar } = useEnvio(async (campos) => {
    if (!(await confirmar({ titulo: 'Encerrar turma', mensagem: 'A turma será encerrada e os certificados liberados para quem atingiu a frequência mínima.', acao: 'Encerrar turma' }))) return;
    await api(`/turmas/${turmaId}/encerrar`, { dataConclusao: campos.dataConclusao });
    avisar('Turma encerrada.');
    await encerrada();
  });

  return (
    <>
      <p className="text-slate-600">{lista.aulas.length} aula(s) registrada(s). {aptos.length} de {ativos.length} aluno(s) atingem o mínimo de {lista.frequenciaMinima}%.</p>
      <form onSubmit={enviar} className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <CampoData rotulo="Data de conclusão" name="dataConclusao" max={hoje()} defaultValue={hoje()} required />
        <Botao className="sm:w-auto" disabled={enviando || !lista.aulas.length}>Encerrar turma</Botao>
      </form>
      <Aviso erro={erro} />
      {!lista.aulas.length && <p className="text-sm text-slate-500">Registre a presença de ao menos uma aula.</p>}
      <GradeAptos alunos={ativos} aulas={lista.aulas.length} />
    </>
  );
}
